import express from 'express';
import { getBlogs, getBlog, createBlog, updateBlog, deleteBlog } from '../controllers/blogController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

router.get('/', getBlogs);
router.get('/:id', getBlog);

// Admin only operations
router.post('/', authenticateUser, authorizeRole('ADMIN'), createBlog);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), updateBlog);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteBlog);

export default router;
