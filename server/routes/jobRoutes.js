import express from 'express';
import { getJobs, getJob, createJob, updateJob, deleteJob, applyJob, getJobApplications, updateJobApplicationStatus, getMyApplications } from '../controllers/jobController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

// Admin: Job Applications (Put these before /:id to avoid route collision)
router.get('/applications', authenticateUser, authorizeRole('ADMIN'), getJobApplications);
router.put('/applications/:id/status', authenticateUser, authorizeRole('ADMIN'), updateJobApplicationStatus);

router.get('/', getJobs);
router.get('/:id', getJob);

// Public applications
router.post('/apply/:id', authenticateUser, applyJob);
router.get('/my-applications', authenticateUser, getMyApplications);

// Admin only operations
router.post('/', authenticateUser, authorizeRole('ADMIN'), createJob);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), updateJob);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteJob);

export default router;
