import prisma from '../config/prisma.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendWelcomeEmail, sendPasswordResetEmail } from '../services/emailService.js';
import { createAdminNotification } from './notificationController.js';

// Helper for consistent API responses
const apiResponse = (res, success, message, data = null, status = 200) => {
    const response = { success, message };
    if (data !== null) response.data = data;
    return res.status(status).json(response);
};

const register = async (req, res) => {
    try {
        const { email, password, name, role, phone, company, location } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return apiResponse(res, false, 'User already exists', null, 400);
        }

        let userRole = (role || 'STUDENT').toUpperCase();
        if (userRole === 'ADMIN') {
            return apiResponse(res, false, 'Registration as ADMIN is not permitted', null, 400);
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                passwordHash: hashedPassword,
                name,
                role: userRole,
                phone: phone || undefined,
                company: company || undefined,
                location: location || undefined,
            },
            select: { id: true, name: true, email: true, role: true, createdAt: true }
        });

        // Send Welcome Email asynchronously
        sendWelcomeEmail(user.email, user.name).catch(err => console.error('Error sending welcome email:', err));

        // Notify Admins
        createAdminNotification('New User Registration', `User ${user.name} (${user.email}) has registered.`, 'SUCCESS', '/admin/users').catch(err => console.error('Admin DB notification error:', err));

        // Generate Token
        const token = jwt.sign(
            { userId: user.id, name: user.name, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Set Token in HttpOnly Cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        apiResponse(res, true, 'Registration successful', { user }, 201);
    } catch (error) {
        console.error(error);
        apiResponse(res, false, 'Server error during registration', null, 500);
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return apiResponse(res, false, 'Invalid credentials', null, 400);
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return apiResponse(res, false, 'Invalid credentials', null, 400);
        }

        // Generate Token
        const token = jwt.sign(
            { userId: user.id, name: user.name, email: user.email, role: user.role, isApproved: user.isApproved },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const { passwordHash, ...userWithoutPassword } = user;

        // Set Token in HttpOnly Cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        apiResponse(res, true, 'Login successful', { user: userWithoutPassword });
    } catch (error) {
        console.error(error);
        apiResponse(res, false, 'Server error during login', null, 500);
    }
};

const me = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: {
                id: true, name: true, email: true, role: true, phone: true,
                company: true, isApproved: true, avatar: true, createdAt: true, updatedAt: true
            }
        });

        if (!user) {
            return apiResponse(res, false, 'User not found', null, 404);
        }

        const responseData = { ...user, is_approved: user.isApproved };
        apiResponse(res, true, 'User details fetched', responseData);
    } catch (error) {
        console.error('Get current user error:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, phone, company } = req.body;
        let avatar = req.body.avatar;

        if (req.file) {
            const b64 = req.file.buffer.toString('base64');
            avatar = `data:${req.file.mimetype};base64,${b64}`;
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.user.userId },
            data: {
                name: name || undefined,
                phone: phone || undefined,
                company: company || undefined,
                ...(avatar && { avatar })
            }
        });

        const { passwordHash, ...userWithoutPassword } = updatedUser;
        apiResponse(res, true, 'Profile updated successfully', userWithoutPassword);
    } catch (error) {
        console.error('Error updating profile:', error);
        apiResponse(res, false, 'Failed to update profile', null, 500);
    }
};

const logout = async (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax'
        });
        apiResponse(res, true, 'Logged out successfully');
    } catch (error) {
        console.error('Logout error:', error);
        apiResponse(res, false, 'Failed to log out', null, 500);
    }
};

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            // Still return success to prevent email enumeration
            return apiResponse(res, true, 'If that email is registered, a password reset link has been sent.');
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

        await prisma.user.update({
            where: { email },
            data: {
                resetPasswordToken: tokenHash,
                resetPasswordExpires: new Date(Date.now() + 3600000) // 1 hour
            }
        });

        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        const resetUrl = `${clientUrl}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;

        await sendPasswordResetEmail(user.email, user.name, resetUrl);

        apiResponse(res, true, 'If that email is registered, a password reset link has been sent.');
    } catch (error) {
        console.error('Forgot password error:', error);
        apiResponse(res, false, 'Error processing forgot password request', null, 500);
    }
};

const resetPassword = async (req, res) => {
    try {
        const { email, token, newPassword } = req.body;

        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

        const user = await prisma.user.findFirst({
            where: {
                email,
                resetPasswordToken: tokenHash,
                resetPasswordExpires: { gt: new Date() }
            }
        });

        if (!user) {
            return apiResponse(res, false, 'Invalid or expired password reset token', null, 400);
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: user.id },
            data: {
                passwordHash: hashedPassword,
                resetPasswordToken: null,
                resetPasswordExpires: null
            }
        });

        apiResponse(res, true, 'Password has been reset successfully');
    } catch (error) {
        console.error('Reset password error:', error);
        apiResponse(res, false, 'Error resetting password', null, 500);
    }
};

export { register, login, me, updateProfile, logout, forgotPassword, resetPassword };
