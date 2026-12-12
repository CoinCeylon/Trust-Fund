import { Router } from 'express';
import { createDonation, getMyDonations, getDonationByReference } from '../controllers/donation.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', authenticateToken, createDonation);
router.get('/my-donations', authenticateToken, getMyDonations);
router.get('/:reference', getDonationByReference);

export default router;
