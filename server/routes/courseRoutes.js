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
router.post('/admin/update-progress', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { studentId, courseId, progress, completedAt, learningPath } = req.body;
        const prisma = (await import('../config/prisma.js')).default;
        
        let enrollment = await prisma.courseEnrollment.findUnique({
            where: { courseId_studentId: { courseId, studentId } }
        });
        
        if (!enrollment) {
            enrollment = await prisma.courseEnrollment.create({
                data: {
                    courseId,
                    studentId,
                    progress: parseFloat(progress) || 0,
                    completedAt: completedAt ? new Date(completedAt) : null,
                    learningPath: learningPath || null
                }
            });
        } else {
            enrollment = await prisma.courseEnrollment.update({
                where: { courseId_studentId: { courseId, studentId } },
                data: {
                    progress: parseFloat(progress) || 0,
                    completedAt: completedAt ? new Date(completedAt) : null,
                    learningPath: learningPath !== undefined ? learningPath : enrollment.learningPath
                }
            });
        }
        res.json({ success: true, message: 'Progress updated successfully', enrollment });
    } catch (error) {
        console.error('Error updating progress:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

router.post('/', authenticateUser, authorizeRole('ADMIN'), createCourse);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), updateCourse);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteCourse);

export default router;
