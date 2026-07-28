import express from 'express';
import { login, register, me, updateProfile, logout, forgotPassword, resetPassword } from '../controllers/authController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import { validate, registerSchema, loginSchema } from '../utils/validation.js';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import multer from 'multer';

import path from 'path';

// 🚦 Rate Limiting for Auth
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: { success: false, message: 'Too many login attempts, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false }
});

// 🛡️ SECURITY FIX: Added fileFilter to prevent arbitrary file uploads as avatars
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Only image files (jpg, png, webp, gif) are allowed!'), false);
    }
};

const storageMemory = multer.memoryStorage();
const uploadMemory = multer({
    storage: storageMemory,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 }
});

const router = express.Router();

// 🛡️ SECURITY FIX H-4: Validate password complexity on reset (matches registration policy)
const resetPasswordSchema = z.object({
    email: z.string().email('Invalid email address'),
    token: z.string().min(1, 'Token is required'),
    newPassword: z.string().min(8, 'Password must be at least 8 characters').regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
});

const forgotPasswordSchema = z.object({
    email: z.string().email('Invalid email address'),
});

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.get('/me', authenticateUser, me);
router.put('/profile', authenticateUser, uploadMemory.single('avatar'), updateProfile);
router.post('/logout', logout);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPassword);

export default router;
