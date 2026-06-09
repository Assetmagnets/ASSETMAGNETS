import express from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

// Admin only operations
router.get('/', authenticateUser, authorizeRole('ADMIN'), getSettings);
router.put('/', authenticateUser, authorizeRole('ADMIN'), updateSettings);

export default router;
