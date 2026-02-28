const express = require('express');
const { getJobs, getJob, createJob, applyJob } = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', getJobs);
router.get('/:id', getJob);

// Admin only
router.post('/', protect, authorize('ADMIN'), createJob);

// Applicant/Student can apply
// Note: We might allow students to apply too, so restrict to APPLICANT or STUDENT
router.post('/apply', protect, applyJob);

module.exports = router;
