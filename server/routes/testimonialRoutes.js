import express from 'express';
import { getTestimonials, getTestimonial, createTestimonial, updateTestimonial, deleteTestimonial } from '../controllers/testimonialController.js';
import authorizeRole from '../middleware/authorizeRole.js';
import authenticateUser from '../middleware/authenticateUser.js';

const router = express.Router();

// Public routes
router.get('/', getTestimonials);
router.get('/:id', getTestimonial);

// Admin only routes
router.post('/', authenticateUser, authorizeRole('ADMIN'), createTestimonial);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), updateTestimonial);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteTestimonial);

export default router;
