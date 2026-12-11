import { Response } from 'express';
import { prisma } from '../config/prisma.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export const submitApplication = async (req: AuthRequest, res: Response) => {
  try {
    const {
      type,
      applicantData,
      beneficiaryData,
      causeData,
      financialData,
      supportingFiles,
    } = req.body;

    if (!type || !applicantData || !causeData || !financialData) {
      return res.status(400).json({ message: 'Missing required application fields' });
    }

    const reference = `APP-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    const application = await prisma.application.create({
      data: {
        reference,
        applicantId: req.user?.id || null,
        type,
        applicantData,
        beneficiaryData: beneficiaryData || null,
        causeData,
        financialData,
        supportingFiles: supportingFiles || [],
        status: 'PENDING',
      },
    });

    return res.status(201).json({
      message: 'Application submitted successfully',
      reference,
      application,
    });
  } catch (error) {
    console.error('Submit application error:', error);
    return res.status(500).json({ message: 'Failed to submit application' });
  }
};

export const getApplications = async (req: AuthRequest, res: Response) => {
  try {
    const { status, type } = req.query;

    const where: any = {};
    if (status && typeof status === 'string') {
      where.status = status.toUpperCase();
    }
    if (type && typeof type === 'string') {
      where.type = type.toUpperCase();
    }

    const applications = await prisma.application.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ applications });
  } catch (error) {
    console.error('Get applications error:', error);
    return res.status(500).json({ message: 'Failed to fetch applications' });
  }
};

export const reviewApplication = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ message: 'Status must be APPROVED or REJECTED' });
    }

    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id },
        data: {
          status,
          reviewNotes: reviewNotes || '',
          reviewedAt: new Date(),
        },
      });

      // If approved, automatically create an active campaign
      if (status === 'APPROVED') {
        const cause = app.causeData as any;
        const fin = app.financialData as any;
        const applicant = app.applicantData as any;

        await tx.campaign.create({
          data: {
            title: cause.title || 'Fundraiser Campaign',
            description: cause.story?.substring(0, 150) || 'Help support this campaign',
            story: cause.story || '',
            category: cause.category || 'Community',
            target: parseFloat(fin.requestedAmount || '100000'),
            organizer: applicant.fullName || 'TrustFund Organizer',
            location: applicant.country || 'Sri Lanka',
            image: cause.image || 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900',
            status: 'ACTIVE',
          },
        });
      }

      return app;
    });

    return res.json({
      message: `Application ${status.toLowerCase()} successfully`,
      application: updated,
    });
  } catch (error) {
    console.error('Review application error:', error);
    return res.status(500).json({ message: 'Failed to update application status' });
  }
};
