import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

export const getCampaigns = async (req: Request, res: Response) => {
  try {
    const { category, search } = req.query;

    const where: any = {
      status: 'ACTIVE',
    };

    if (category && typeof category === 'string' && category !== 'All') {
      where.category = { equals: category, mode: 'insensitive' };
    }

    if (search && typeof search === 'string') {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const campaigns = await prisma.campaign.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ campaigns });
  } catch (error) {
    console.error('Get campaigns error:', error);
    return res.status(500).json({ message: 'Failed to fetch campaigns' });
  }
};

export const getCampaignById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid campaign ID' });
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        donations: {
          select: {
            id: true,
            donorName: true,
            amount: true,
            anonymous: true,
            message: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    return res.json({ campaign });
  } catch (error) {
    console.error('Get campaign by id error:', error);
    return res.status(500).json({ message: 'Failed to fetch campaign' });
  }
};

export const createCampaign = async (req: Request, res: Response) => {
  try {
    const { title, description, story, category, target, organizer, location, image } = req.body;

    if (!title || !target || !category) {
      return res.status(400).json({ message: 'Missing required campaign details' });
    }

    const campaign = await prisma.campaign.create({
      data: {
        title,
        description,
        story,
        category,
        target: parseFloat(target),
        organizer,
        location,
        image,
        status: 'ACTIVE',
      },
    });

    return res.status(201).json({ campaign });
  } catch (error) {
    console.error('Create campaign error:', error);
    return res.status(500).json({ message: 'Failed to create campaign' });
  }
};
