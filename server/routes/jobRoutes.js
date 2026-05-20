import express from 'express';
import { getJobs, getJob, createJob, updateJob, deleteJob, applyJob } from '../controllers/jobController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

router.get('/', getJobs);
router.get('/:id', getJob);

// Public applications
router.post('/apply/:id', authenticateUser, applyJob);

// Admin only operations
router.post('/', authenticateUser, authorizeRole('ADMIN'), createJob);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), updateJob);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteJob);

export default router;
