import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { verifyCardanoTransaction } from '../cardano.js';

export const createDonation = async (req: AuthRequest, res: Response) => {
  try {
    const {
      campaignId,
      txHash,
      donorName,
      donorEmail,
      anonymous,
      message,
    } = req.body;

    const parsedCampaignId = Number(campaignId);

    if (!Number.isInteger(parsedCampaignId) || parsedCampaignId <= 0) {
      return res.status(400).json({
        message: 'Invalid campaign ID',
      });
    }

    if (typeof txHash !== 'string' || !/^[a-fA-F0-9]{64}$/.test(txHash)) {
      return res.status(400).json({
        message: 'A valid Cardano transaction hash is required',
      });
    }

    if (
      typeof donorEmail !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)
    ) {
      return res.status(400).json({
        message: 'A valid donor email is required',
      });
    }

    const isAnonymous = anonymous === true || anonymous === 'true';

    if (!isAnonymous && (!donorName || typeof donorName !== 'string')) {
      return res.status(400).json({
        message: 'Donor name is required',
      });
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: parsedCampaignId },
    });

    if (!campaign) {
      return res.status(404).json({
        message: 'Campaign not found',
      });
    }

    const existingDonation = await prisma.donation.findFirst({
  where: { txHash },
});

    if (existingDonation) {
      return res.status(409).json({
        message: 'This Cardano transaction has already been used',
      });
    }

    // Verify the transaction on Cardano Preprod.
    const verification = await verifyCardanoTransaction(txHash);

    if (!verification.verified) {
      return res.status(400).json({
        verified: false,
        message: verification.message,
      });
    }

    const referenceId = `TF-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    // Use the verified on-chain amount, not the amount submitted by the frontend.
    const donation = await prisma.donation.create({
      data: {
        id: referenceId,
        campaignId: parsedCampaignId,
        donorId: req.user?.id || null,
        amount: verification.receivedADA,
        currency: 'tADA',
        donorName: isAnonymous ? 'Anonymous' : donorName,
        donorEmail,
        anonymous: isAnonymous,
        message: typeof message === 'string' ? message : '',
        status: 'SUCCESS',
        txHash,
      },
    });

    return res.status(201).json({
      message: 'Cardano Preprod donation verified and recorded successfully',
      verified: true,
      donation,
    });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return res.status(409).json({
        message: 'This Cardano transaction has already been recorded',
      });
    }

    console.error('Create donation error:', error);

    return res.status(500).json({
      message: 'Failed to verify or record donation',
    });
  }
};

export const getMyDonations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required',
      });
    }

    const donations = await prisma.donation.findMany({
      where: { donorId: req.user.id },
      include: {
        campaign: {
          select: {
            title: true,
            image: true,
            category: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ donations });
  } catch (error) {
    console.error('Get my donations error:', error);

    return res.status(500).json({
      message: 'Failed to fetch donations',
    });
  }
};

export const getDonationByReference = async (
  req: Request,
  res: Response
) => {
  try {
    const { reference } = req.params;

    const donation = await prisma.donation.findUnique({
      where: { id: reference },
      include: {
        campaign: {
          select: {
            title: true,
            category: true,
          },
        },
      },
    });

    if (!donation) {
      return res.status(404).json({
        message: 'Donation record not found',
      });
    }

    return res.json({ donation });
  } catch (error) {
    console.error('Verify donation error:', error);

    return res.status(500).json({
      message: 'Failed to lookup donation record',
    });
  }
};