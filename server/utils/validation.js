import { z } from 'zod';

// Auth Schemas
export const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters').regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/, 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    role: z.preprocess((val) => (typeof val === 'string' ? val.toUpperCase() : val), z.enum(['STUDENT', 'INSTRUCTOR', 'APPLICANT'])).optional().default('STUDENT'),
    phone: z.string().optional(),
    company: z.string().optional(),
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

// Contact Schema
export const contactMessageSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email address'),
    subject: z.string().min(3, 'Subject is required'),
    message: z.string().min(10, 'Message must be at least 10 characters'),
    phone: z.string().optional(),
    recaptchaToken: z.string().optional(),
});

// Job Application Schema
export const jobApplicationSchema = z.object({
    jobId: z.string().min(1, 'Job ID is required'),
    resumeUrl: z.string().url('Invalid resume URL'),
    coverLetter: z.string().min(20, 'Cover letter must be at least 20 characters'),
});

// Helper validation function
export const validate = (schema) => (req, res, next) => {
    try {
        req.body = schema.parse(req.body);
        next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: error.errors.map(e => ({ field: e.path[0], message: e.message }))
            });
        }
        next(error);
    }
};
