import { Router } from 'express';
import { submitApplication, getApplications, reviewApplication } from '../controllers/application.controller.js';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', submitApplication);
router.get('/', authenticateToken, requireRole(['ADMIN']), getApplications);
router.patch('/:id/review', authenticateToken, requireRole(['ADMIN']), reviewApplication);

export default router;
