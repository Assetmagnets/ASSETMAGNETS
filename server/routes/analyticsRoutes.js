import express from 'express';
import { getDashboardAnalytics } from '../controllers/analyticsController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

router.get('/dashboard', authenticateUser, authorizeRole('ADMIN'), getDashboardAnalytics);

export default router;
