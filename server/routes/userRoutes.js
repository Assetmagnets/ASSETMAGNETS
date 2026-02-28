const express = require('express');
const { getUsers, updateUserRole } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

// Admin only
router.get('/', protect, authorize('ADMIN'), getUsers);
router.put('/:id/role', protect, authorize('ADMIN'), updateUserRole);

module.exports = router;
