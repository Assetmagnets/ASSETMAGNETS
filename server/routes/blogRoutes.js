import express from 'express';
import { getBlogs, getBlog, createBlog, updateBlog, deleteBlog } from '../controllers/blogController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';
import multer from 'multer';
import path from 'path';

// File filter for image uploads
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

router.get('/', getBlogs);
router.get('/:idOrSlug', getBlog);

// Admin only operations (with image upload support)
router.post('/', authenticateUser, authorizeRole('ADMIN'), uploadMemory.single('image'), createBlog);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), uploadMemory.single('image'), updateBlog);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteBlog);

export default router;
