import express from 'express';
import { getCourses, getCourse, createCourse, updateCourse, deleteCourse, enrollCourse } from '../controllers/courseController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

router.get('/', getCourses);
router.get('/:id', getCourse);

// Student/Authenticated operations
router.post('/enroll/:id', authenticateUser, enrollCourse);

// Admin only operations
router.post('/', authenticateUser, authorizeRole('ADMIN'), createCourse);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), updateCourse);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteCourse);

export default router;
