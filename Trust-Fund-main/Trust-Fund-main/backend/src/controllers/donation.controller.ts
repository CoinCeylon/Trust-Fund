import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export const createDonation = async (req: AuthRequest, res: Response) => {
  try {
    const { campaignId, amount, donorName, donorEmail, anonymous, message } = req.body;

    const parsedCampaignId = parseInt(campaignId, 10);
    const parsedAmount = parseFloat(amount);

    if (isNaN(parsedCampaignId) || isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: 'Invalid campaign or amount' });
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: parsedCampaignId },
    });

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    const referenceId = `TF-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const donation = await prisma.$transaction(async (tx) => {
      const newDonation = await tx.donation.create({
        data: {
          id: referenceId,
          campaignId: parsedCampaignId,
          donorId: req.user?.id || null,
          amount: parsedAmount,
          donorName: anonymous ? 'Anonymous' : donorName,
          donorEmail,
          anonymous: Boolean(anonymous),
          message: message || '',
          status: 'SUCCESS',
        },
      });

      await tx.campaign.update({
        where: { id: parsedCampaignId },
        data: {
          raised: { increment: parsedAmount },
          supportersCount: { increment: 1 },
        },
      });

      return newDonation;
    });

    return res.status(201).json({
      message: 'Donation processed successfully',
      donation,
    });
  } catch (error) {
    console.error('Create donation error:', error);
    return res.status(500).json({ message: 'Failed to process donation' });
  }
};

export const getMyDonations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const donations = await prisma.donation.findMany({
      where: { donorId: req.user.id },
      include: {
        campaign: {
          select: { title: true, image: true, category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ donations });
  } catch (error) {
    console.error('Get my donations error:', error);
    return res.status(500).json({ message: 'Failed to fetch donations' });
  }
};

export const getDonationByReference = async (req: Request, res: Response) => {
  try {
    const { reference } = req.params;

    const donation = await prisma.donation.findUnique({
      where: { id: reference },
      include: {
        campaign: {
          select: { title: true, category: true },
        },
      },
    });

    if (!donation) {
      return res.status(404).json({ message: 'Donation record not found' });
    }

    return res.json({ donation });
  } catch (error) {
    console.error('Verify donation error:', error);
    return res.status(500).json({ message: 'Failed to lookup donation record' });
  }
};
