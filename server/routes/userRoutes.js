import express from 'express';
import { getUsers, getUser, updateUser, deleteUser } from '../controllers/userController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

// Admin only
router.get('/', authenticateUser, authorizeRole('ADMIN'), getUsers);
router.get('/:id', authenticateUser, authorizeRole('ADMIN'), getUser);

// Self or Admin
router.put('/:id', authenticateUser, updateUser);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteUser);

export default router;
