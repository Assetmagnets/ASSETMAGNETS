import express from 'express';
import { 
    createCertificate, 
    getStudentCertificates, 
    getAllCertificates, 
    deleteCertificate 
} from '../controllers/certificateController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

// Student routes
router.get('/my-certificates', authenticateUser, getStudentCertificates);

// Admin routes
router.post('/', authenticateUser, authorizeRole('ADMIN'), createCertificate);
router.get('/all', authenticateUser, authorizeRole('ADMIN'), getAllCertificates);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteCertificate);

export default router;
