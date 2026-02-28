const express = require('express');
const { getCourses, getCourse, createCourse, updateCourse, deleteCourse } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

// Public: Get all courses
router.get('/', getCourses);
router.get('/:id', getCourse);

// Admin only: Create, Update, Delete
router.post('/', protect, authorize('ADMIN'), createCourse);
router.put('/:id', protect, authorize('ADMIN'), updateCourse);
router.delete('/:id', protect, authorize('ADMIN'), deleteCourse);

module.exports = router;
