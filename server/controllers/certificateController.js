import prisma from '../config/prisma.js';
import { sendCertificateEmail } from '../services/emailService.js';
import { createAdminNotification } from './notificationController.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';

// Helper for standardizing API responses
const apiResponse = (res, success, message, data = null, status = 200) => {
    return res.status(status).json({ success, message, data });
};

/**
 * Create a certificate.
 * 
 * Supports TWO upload modes to work on BOTH localhost and Vercel production:
 * 
 * 1. **Cloudinary Upload (Production-safe)**: Client sends the PDF file via multipart/form-data.
 *    Server uploads it to Cloudinary, stores the permanent URL.
 *    → Works on Vercel because multipart files are streamed, not buffered as JSON body.
 * 
 * 2. **Base64 Fallback (Localhost)**: Client sends base64 `fileUrl` in JSON body.
 *    Works on localhost where there's no body size limit.
 *    On Vercel, this fails for files > ~3MB due to 4.5MB body limit.
 */
export const createCertificate = async (req, res) => {
    try {
        const { studentId, courseId, customCourseName } = req.body;
        let fileUrl = req.body.fileUrl; // May come from JSON body (base64 fallback)

        // If a file was uploaded via multipart/form-data, upload it to Cloudinary
        if (req.file) {
            try {
                const result = await uploadToCloudinary(req.file.buffer, 'certificates');
                fileUrl = result.secure_url;
            } catch (uploadError) {
                console.error('Cloudinary upload failed:', uploadError);
                return apiResponse(res, false, 'Failed to upload certificate file. Check Cloudinary configuration.', null, 500);
            }
        }

        if (!studentId || !courseId || !fileUrl) {
            return apiResponse(res, false, 'Missing required fields (studentId, courseId, and file)', null, 400);
        }

        // Verify student exists
        const student = await prisma.user.findUnique({ where: { id: studentId } });
        if (!student) {
            return apiResponse(res, false, 'Student not found', null, 404);
        }

        let finalCourseId = courseId;
        let finalCourseTitle = '';

        if (courseId === 'OTHER') {
            if (!customCourseName) return apiResponse(res, false, 'Custom course name is required', null, 400);

            let customCourse = await prisma.course.findFirst({ where: { title: customCourseName } });
            if (!customCourse) {
                customCourse = await prisma.course.create({
                    data: {
                        title: customCourseName,
                        description: 'Custom certificate course',
                        shortDescription: customCourseName,
                        price: 0,
                        duration: 'N/A',
                        level: 'BEGINNER',
                        category: 'Certificate',
                        isPublished: false
                    }
                });
            }
            finalCourseId = customCourse.id;
            finalCourseTitle = customCourse.title;
        } else {
            const course = await prisma.course.findUnique({ where: { id: courseId } });
            if (!course) {
                return apiResponse(res, false, 'Course not found', null, 404);
            }
            finalCourseTitle = course.title;
        }

        const adminId = req.user.userId || 'Admin';

        // Save to DB
        const certificate = await prisma.certificate.create({
            data: {
                studentId,
                courseId: finalCourseId,
                fileUrl,
                issuedBy: adminId
            }
        });

        // Send email asynchronously
        sendCertificateEmail(student.email, student.name, finalCourseTitle).catch(err => console.error("Email error:", err));

        // Create user notification (in-app)
        await prisma.notification.create({
            data: {
                userId: student.id,
                title: 'Certificate Issued',
                message: `Your certificate for ${finalCourseTitle} is now available for download.`,
                type: 'SUCCESS',
                actionUrl: '/dashboard'
            }
        });

        apiResponse(res, true, 'Certificate created and email sent successfully', certificate, 201);
    } catch (error) {
        console.error('Error creating certificate:', error);
        const errMsg = process.env.NODE_ENV === 'production'
            ? 'Failed to issue certificate. Please try again.'
            : error.message || 'Internal server error';
        apiResponse(res, false, errMsg, null, 500);
    }
};

export const getStudentCertificates = async (req, res) => {
    try {
        const studentId = req.user.userId;

        const certificates = await prisma.certificate.findMany({
            where: { studentId },
            include: {
                course: {
                    select: { id: true, title: true }
                }
            },
            orderBy: { issuedAt: 'desc' }
        });

        apiResponse(res, true, 'Certificates fetched successfully', certificates);
    } catch (error) {
        console.error('Error fetching certificates:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
};

export const getAllCertificates = async (req, res) => {
    try {
        const certificates = await prisma.certificate.findMany({
            include: {
                student: { select: { id: true, name: true, email: true } },
                course: { select: { id: true, title: true } }
            },
            orderBy: { issuedAt: 'desc' }
        });
        apiResponse(res, true, 'All certificates fetched successfully', certificates);
    } catch (error) {
        console.error('Error fetching all certificates:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
};

export const deleteCertificate = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.certificate.delete({ where: { id } });
        apiResponse(res, true, 'Certificate deleted successfully', null);
    } catch (error) {
        console.error('Error deleting certificate:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
};
