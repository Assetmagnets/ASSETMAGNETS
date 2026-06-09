import express from 'express';
import { getNotifications, markAsRead, markAllAsRead } from '../controllers/notificationController.js';
import authenticateUser from '../middleware/authenticateUser.js';

const router = express.Router();

// Apply authentication middleware to all notification routes
router.use(authenticateUser);

router.get('/', getNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);

export default router;
