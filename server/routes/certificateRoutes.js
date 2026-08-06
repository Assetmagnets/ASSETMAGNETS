import express from 'express';
import multer from 'multer';
import { 
    createCertificate, 
    getStudentCertificates, 
    getAllCertificates, 
    deleteCertificate 
} from '../controllers/certificateController.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizeRole from '../middleware/authorizeRole.js';

const router = express.Router();

// Multer config for certificate PDF uploads (memory storage for Cloudinary)
const certificateUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed for certificates'), false);
        }
    }
});

// Student routes
router.get('/my-certificates', authenticateUser, getStudentCertificates);

// Admin routes — accepts BOTH multipart/form-data (file upload) and JSON body (base64 fallback)
router.post('/', authenticateUser, authorizeRole('ADMIN'), certificateUpload.single('certificateFile'), createCertificate);
router.get('/all', authenticateUser, authorizeRole('ADMIN'), getAllCertificates);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteCertificate);

export default router;
