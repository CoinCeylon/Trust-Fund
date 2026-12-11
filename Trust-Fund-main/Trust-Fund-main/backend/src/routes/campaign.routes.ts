import { Router } from 'express';
import { getCampaigns, getCampaignById, createCampaign } from '../controllers/campaign.controller.js';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getCampaigns);
router.get('/:id', getCampaignById);
router.post('/', authenticateToken, requireRole(['ADMIN', 'FUNDRAISER']), createCampaign);

export default router;
