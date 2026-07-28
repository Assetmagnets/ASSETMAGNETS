import express from 'express';
import { getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } from '../controllers/testimonialController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

router.get('/', getTestimonials);

// Admin only operations
router.post('/', authenticateUser, authorizeRole('ADMIN'), createTestimonial);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), updateTestimonial);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteTestimonial);

export default router;
