import express from 'express';
import { getUsers, getUser, updateUser, deleteUser } from '../controllers/userController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

// Admin only
router.get('/', authenticateUser, authorizeRole('ADMIN'), getUsers);

// Self or Admin (Controller handles checking if requesting user matches param ID or has admin role)
router.get('/:id', authenticateUser, getUser);
router.put('/:id', authenticateUser, updateUser);
router.delete('/:id', authenticateUser, deleteUser);

export default router;
