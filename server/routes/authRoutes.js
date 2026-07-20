import express from 'express';
import { login, register, me, updateProfile, logout, forgotPassword, resetPassword } from '../controllers/authController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import { validate, registerSchema, loginSchema } from '../utils/validation.js';
import rateLimit from 'express-rate-limit';
import multer from 'multer';

// 🚦 Rate Limiting for Auth
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: { success: false, message: 'Too many login attempts, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false }
});

const storageMemory = multer.memoryStorage();
const uploadMemory = multer({
    storage: storageMemory,
    limits: { fileSize: 2 * 1024 * 1024 }
});

const router = express.Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.get('/me', authenticateUser, me);
router.put('/profile', authenticateUser, uploadMemory.single('avatar'), updateProfile);
router.post('/logout', logout);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);

export default router;
