import express from 'express';
import { createOrder, verifyPayment } from '../controllers/paymentController.js';
import authenticateUser from '../middleware/authenticateUser.js';

const router = express.Router();

router.post('/create-order', authenticateUser, createOrder);
router.post('/verify', authenticateUser, verifyPayment);

export default router;
