import 'dotenv/config';
import './config/env-fallback.js';
import express from 'express';
import cors from 'cors';
import prisma from './config/prisma.js';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import rateLimit from 'express-rate-limit';
import authenticateUser from './middleware/authenticateUser.js';
import authorizeRole from './middleware/authorizeRole.js';
import { validate, contactMessageSchema, jobApplicationSchema } from './utils/validation.js';
import authRoutes from './routes/authRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import userRoutes from './routes/userRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import certificateRoutes from './routes/certificateRoutes.js';

// Chatbot imports — LangGraph Agent
import chatRoutes from './chatbot/routes/langchain-chat.js';
import { initModel } from './chatbot/services/embedding.js';
import { loadVectorStore } from './chatbot/services/vectorStore.js';
import { sendContactAutoReplyEmail, sendAdminContactNotificationEmail, sendAdminReplyEmail, sendLearningPathEmail, sendJobApplicationConfirmationEmail, sendAdminJobApplicationEmail } from './services/emailService.js';
import { createAdminNotification } from './controllers/notificationController.js';
import { uploadToCloudinary } from './utils/cloudinary.js';

const app = express();
const PORT = process.env.PORT || 5000;

//  ट्रस्ट प्रॉक्सी (Trust Proxy) - Required for Vercel/Heroku/AWS
// This allows express-rate-limit to correctly identify users behind a proxy
app.set('trust proxy', 1);

// 🛡️ Security Headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'"], // Removed 'unsafe-inline' for better security
            scriptSrc: ["'self'", "https://checkout.razorpay.com"],
            imgSrc: ["'self'", "data:", "https:", "blob:"],
            connectSrc: ["'self'", "https://assetmagnets.com", "https://www.assetmagnets.com", "http://localhost:5173", "http://localhost:5000", "https://api.razorpay.com", "https://lumberjack.razorpay.com"],
            frameSrc: ["'self'", "https://api.razorpay.com", "https://checkout.razorpay.com"],
            frameAncestors: ["'none'"], // Prevent clickjacking
        },
    },
}));

// Add Permissions-Policy
app.use((req, res, next) => {
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=()'); // Allowed camera for AI Invoice Scanner
    next();
});

// Cookie Parser
app.use(cookieParser());

// 🌐 CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : ['http://localhost:5173', 'https://assetmagnets.com', 'https://www.assetmagnets.com'];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        // Allow localhost & keys in allowedOrigins (strict equality)
        if (allowedOrigins.indexOf(origin) !== -1) {
            return callback(null, true);
        }

        // 🛡️ SECURITY FIX: Strict subdomain matching to prevent domain spoofing
        // Only allow exact subdomains of assetmagnets.com (e.g. app.assetmagnets.com)
        try {
            const url = new URL(origin);
            if (url.hostname === 'assetmagnets.com' || url.hostname.endsWith('.assetmagnets.com')) {
                return callback(null, true);
            }
        } catch (e) {
            // Invalid origin URL, reject
        }

        var msg = 'The CORS policy for this site does not allow access from the specified Origin.';
        return callback(new Error(msg), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with']
}));

// 🛡️ Anti-CSRF Origin Validation
app.use((req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }
    const origin = req.headers.origin || req.headers.referer;
    if (!origin) {
        return res.status(403).json({ success: false, message: 'CSRF Protection: Missing Origin' });
    }
    
    try {
        const originUrl = new URL(origin);
        const hostname = originUrl.hostname;
        const isAllowed = allowedOrigins.includes(originUrl.origin) || 
                          hostname === 'assetmagnets.com' || 
                          hostname.endsWith('.assetmagnets.com');
        
        if (!isAllowed) {
            return res.status(403).json({ success: false, message: 'CSRF Protection: Invalid Origin' });
        }
    } catch (err) {
        return res.status(403).json({ success: false, message: 'CSRF Protection: Malformed Origin' });
    }
    next();
});

// 🚦 Rate Limiting
// Note: authLimiter is defined in routes/authRoutes.js (not duplicated here)

const apiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { success: false, message: 'Too many requests, please try again later' }
});

const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // Limit each IP to 5 contact messages per hour
    message: { success: false, message: 'Too many contact messages sent, please try again later' }
});

const jobApplicationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // Limit each IP to 5 applications per hour
    message: { success: false, message: 'Too many job applications submitted, please try again later' }
});

app.use('/api/', apiLimiter); // Apply global limit

// Body limit: On localhost Express handles this directly (10MB works fine).
// On Vercel, the platform enforces 4.5MB before Express sees it, but certificate
// uploads now use Cloudinary (multipart/form-data → Cloudinary → URL), bypassing this.
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/users', userRoutes);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Multer for local storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 2 * 1024 * 1024, files: 1 }
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storageMemory = multer.memoryStorage();
const uploadMemory = multer({
    storage: storageMemory,
    fileFilter: fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 }
});

const documentFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and Word documents are allowed!'), false);
    }
};

const uploadDocumentMemory = multer({
    storage: storageMemory,
    fileFilter: documentFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

// ==========================================
// 🚀 IN-MEMORY CACHE FOR HIGH PERFORMANCE
// ==========================================
// Resolves slow load times from free-tier Database Cold Starts
const cacheStore = new Map();

// Helper: Standardize API Response & auto-invalidate cache on data changes
const apiResponse = (res, success, message, data = null, status = 200) => {
    try {
        // If successful mutation, clear the public API cache so new data shows immediately
        if (success && res.req && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(res.req.method)) {
            console.log(`🧹 [CACHE CLEAR] Mutation detected via ${res.req.method} ${res.req.originalUrl}`);
            cacheStore.clear();
        }
        
        // Prevent data leakage on 500 Server Errors in Production
        const isProduction = process.env.NODE_ENV === 'production';
        let responseData = data;
        if (!success && status === 500 && isProduction) {
            responseData = null; // Hide raw database/stack errors from the client
        }
        
        return res.status(status).json({ success, message, data: responseData });
    } catch (err) {
        console.error('CRITICAL: Error in apiResponse utility:', err);
        return res.status(status).json({ success, message, data: null });
    }
};

// 🛡️ SECURITY FIX: Whitelist-only Caching Middleware for Public GET routes
// Previously used an exclude-list which leaked authenticated data to public cache.
// Now only explicitly safe, public routes are cached.
const CACHEABLE_ROUTES = [
    '/api/services',
    '/api/courses',
    '/api/blogs',
    '/api/faqs',
    '/api/global-offices',
    '/api/contact-info',
    '/api/products',
    '/api/testimonials'
];

app.use((req, res, next) => {
    if (req.method !== 'GET') {
        if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
            console.log(`🧹 [GLOBAL CACHE CLEAR] Mutation detected via ${req.method} ${req.originalUrl}`);
            cacheStore.clear();
        }
        return next();
    }

    // Only cache routes that are explicitly whitelisted as public
    const isCacheable = CACHEABLE_ROUTES.some(route => {
        if (req.path === route) return true;
        // Check for parameterized public routes like /api/courses/:id
        if (req.path.startsWith(route + '/')) {
            const subPath = req.path.substring(route.length + 1);
            // Prevent caching authenticated routes!
            if (subPath.startsWith('my-') || subPath.startsWith('admin')) {
                return false;
            }
            return true;
        }
        return false;
    });

    if (!isCacheable) {
        return next();
    }

    const durationInSeconds = 300; // Cache data for 5 minutes
    const key = req.originalUrl || req.url;
    const cachedItem = cacheStore.get(key);

    // Cache Hit! Return instantly from RAM
    if (cachedItem && cachedItem.expiry > Date.now()) {
        console.log(`⚡ [CACHE HIT] Returning instantly for: ${key}`);
        return res.status(200).json(cachedItem.data);
    }

    // Cache Miss! Fetch from Database and intercept the json response to save it
    console.log(`🐌 [CACHE MISS] Querying Database for:  ${key}`);
    const originalJson = res.json;
    res.json = function (data) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
            cacheStore.set(key, { data, expiry: Date.now() + (durationInSeconds * 1000) });
        }
        return originalJson.call(this, data);
    };

    next();
});


app.get('/api/db-test', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        await prisma.$connect();
        const coursesCount = await prisma.course.count();
        res.status(200).json({ 
            success: true, 
            message: "Database connected perfectly!", 
            coursesCount
        });
    } catch (error) {
        console.error("Database connection failed:", error);
        res.status(500).json({ 
            success: false, 
            message: "Database connection failed. Check server logs."
        });
    }
});

app.get('/api/sitemap.xml', async (req, res) => {
    try {
        const baseUrl = 'https://assetmagnets.com'; // Or from ENV
        const staticPages = [
            '',
            '/about',
            '/services',
            '/products',
            '/career',
            '/courses',
            '/blog',
            '/contact'
        ];

        const blogs = await prisma.blogPost.findMany({
            where: { isPublished: true },
            select: { slug: true, id: true, updatedAt: true }
        });

        // Start XML
        let xml = '<?xml version="1.0" encoding="UTF-8"?>';
        xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

        // Add Static Pages
        staticPages.forEach(page => {
            xml += `
    <url>
        <loc>${baseUrl}${page}</loc>
        <changefreq>weekly</changefreq>
        <priority>${page === '' ? '1.0' : '0.8'}</priority>
    </url>`;
        });

        // Add Blog Posts
        blogs.forEach(blog => {
            const slug = blog.slug || blog.id; // Fallback to ID if no slug
            xml += `
    <url>
        <loc>${baseUrl}/blog/${slug}</loc>
        <lastmod>${new Date(blog.updatedAt).toISOString()}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>`;
        });

        xml += '</urlset>';

        res.header('Content-Type', 'application/xml');
        res.send(xml);
    } catch (error) {
        console.error('Error generating sitemap:', error);
        res.status(500).end();
    }
});

/* ==========================
   AUTH ROUTES
   ========================== */
// Moved to routes/authRoutes.js and controllers/authController.js for modular architecture.


/* ==========================
   ADMIN ROUTES
   ========================== */

app.get('/api/admin/users', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true, isApproved: true, createdAt: true, updatedAt: true },
            orderBy: { createdAt: 'desc' }
        });
        const mappedUsers = users.map(u => ({ ...u, is_approved: u.isApproved }));
        apiResponse(res, true, 'Users fetched', mappedUsers);
    } catch (error) {
        console.error('Get users error:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
});

app.get('/api/admin/enrollments', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const enrollments = await prisma.courseEnrollment.findMany({
            include: {
                student: {
                    select: { id: true, name: true, email: true, avatar: true }
                },
                course: {
                    select: { id: true, title: true, price: true }
                }
            },
            orderBy: { enrolledAt: 'desc' }
        });

        const formattedEnrollments = enrollments.map(enrollment => ({
            id: enrollment.id,
            studentName: enrollment.student.name,
            studentEmail: enrollment.student.email,
            studentAvatar: enrollment.student.avatar,
            courseTitle: enrollment.course.title,
            coursePrice: enrollment.course.price,
            enrolledAt: enrollment.enrolledAt,
            progress: enrollment.progress,
            completedAt: enrollment.completedAt
        }));

        apiResponse(res, true, 'Enrollments fetched', formattedEnrollments);
    } catch (error) {
        console.error('Get enrollments error:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
});

app.put('/api/admin/enrollments/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { progress } = req.body;

        const parsedProgress = parseFloat(progress);
        if (isNaN(parsedProgress) || parsedProgress < 0 || parsedProgress > 100) {
            return apiResponse(res, false, 'Invalid progress value. Must be between 0 and 100.', null, 400);
        }

        let completedAt = null;
        if (parsedProgress === 100) {
            completedAt = new Date();
        }

        const enrollment = await prisma.courseEnrollment.update({
            where: { id: req.params.id },
            data: {
                progress: parsedProgress,
                completedAt: completedAt
            }
        });

        apiResponse(res, true, 'Enrollment updated successfully', enrollment);
    } catch (error) {
        console.error('Update enrollment error:', error);
        apiResponse(res, false, 'Failed to update enrollment', null, 500);
    }
});

app.get('/api/admin/stats', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const [
            usersCount, coursesCount, jobsCount,
            revenueResult, newUsersCount, activeJobsCount,
            completedCoursesCount, pendingAppsCount,
            totalAppsCount, enrollmentSum
        ] = await Promise.all([
            prisma.user.count(),
            prisma.course.count(),
            prisma.job.count(),
            prisma.courseEnrollment.findMany({ include: { course: { select: { price: true } } } }),
            prisma.user.count({ where: { createdAt: { gte: new Date(new Date().setDate(1)) } } }),
            prisma.job.count({ where: { isActive: true } }),
            prisma.courseEnrollment.count({ where: { completedAt: { not: null } } }),
            prisma.jobApplication.count({ where: { status: 'PENDING' } }),
            prisma.jobApplication.count(),
            prisma.course.aggregate({ _sum: { enrollmentCount: true } })
        ]);

        const totalRevenue = revenueResult.reduce((acc, curr) => acc + (curr.course?.price || 0), 0);

        const stats = {
            totalUsers: usersCount, totalCourses: coursesCount, totalJobs: jobsCount,
            totalRevenue, newUsersThisMonth: newUsersCount, activeJobs: activeJobsCount,
            completedCourses: completedCoursesCount, pendingApplications: pendingAppsCount,
            totalApplications: totalAppsCount,
            totalEnrollments: enrollmentSum._sum.enrollmentCount || 0
        };
        apiResponse(res, true, 'Stats fetched', stats);
    } catch (error) {
        console.error('Stats error:', error);
        apiResponse(res, false, 'Failed to fetch stats', null, 500);
    }
});

app.get('/api/admin/recent-activity', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const applications = await prisma.jobApplication.findMany({
            take: 5,
            orderBy: { applied_at: 'desc' },
            include: {
                applicant: { select: { name: true } },
                job: { select: { title: true } }
            }
        });

        const formattedActivity = applications.map(app => {
            let uiStatus = 'pending';
            const statusLower = (app.status || '').toLowerCase();
            if (['accepted', 'hired'].includes(statusLower)) uiStatus = 'success';
            else if (['rejected', 'declined'].includes(statusLower)) uiStatus = 'error';

            return {
                id: app.id,
                type: 'application',
                action: `Applied for ${app.job.title}`,
                user: app.applicant.name,
                timestamp: app.applied_at,
                status: uiStatus,
                resumeUrl: app.resumeUrl,
                coverLetter: app.coverLetter
            };
        });

        apiResponse(res, true, 'Activity fetched', formattedActivity);
    } catch (error) {
        console.error('Error fetching recent activity:', error);
        apiResponse(res, false, 'Server error', null, 500);
    }
});

app.post('/api/job-applications', jobApplicationLimiter, authenticateUser, uploadDocumentMemory.single('resume'), async (req, res) => {
    try {
        const { jobId, coverLetter } = req.body;

        if (!jobId || !coverLetter) {
            return apiResponse(res, false, 'Missing required fields: jobId and coverLetter are required', null, 400);
        }

        let resumeUrl = null;

        if (req.file) {
            try {
                // Upload resume to Cloudinary instead of storing base64
                // This fixes the Vercel 4.5MB payload limit error that caused the server crash
                const result = await uploadToCloudinary(req.file.buffer, 'resumes');
                resumeUrl = result.secure_url;
            } catch (uploadError) {
                console.error('Cloudinary upload failed:', uploadError);
                return apiResponse(res, false, 'Failed to upload resume file to Cloudinary', null, 500);
            }
        } else {
            return apiResponse(res, false, 'Resume file is required', null, 400);
        }

        const application = await prisma.jobApplication.create({
            data: {
                jobId,
                applicantId: req.user.userId,
                resumeUrl,
                coverLetter
            }
        });

        // Fetch applicant and job details for email notifications
        try {
            const applicantUser = await prisma.user.findUnique({ where: { id: req.user.userId } });
            const job = await prisma.job.findUnique({ where: { id: jobId } });

            if (applicantUser && job) {
                // Parse contact details from the compiled coverLetter field
                const nameMatch = coverLetter.match(/Name:\s*(.+)/i);
                const emailMatch = coverLetter.match(/Email:\s*(.+)/i);
                const phoneMatch = coverLetter.match(/Contact Number:\s*(.+)/i);

                const applicantName = nameMatch ? nameMatch[1].trim() : applicantUser.name;
                const applicantEmail = emailMatch ? emailMatch[1].trim() : applicantUser.email;
                const applicantPhone = phoneMatch ? phoneMatch[1].trim() : applicantUser.phone;

                // 1. Send confirmation email to applicant (async, non-blocking)
                sendJobApplicationConfirmationEmail(applicantEmail, applicantName, job.title)
                    .catch(err => console.error('Job confirmation email error:', err));

                // 2. Send notification email to admin with resume attached (async, non-blocking)
                sendAdminJobApplicationEmail({
                    applicantName,
                    applicantEmail,
                    applicantPhone,
                    jobTitle: job.title,
                    coverLetter,
                    resumeUrl
                }).catch(err => console.error('Admin job notification email error:', err));

                // 3. Create in-app admin notification
                createAdminNotification(
                    'New Job Application',
                    `${applicantName} applied for ${job.title}`,
                    'INFO',
                    '/admin/careers'
                ).catch(err => console.error('Admin DB notification error:', err));
            }
        } catch (emailErr) {
            // Email errors should never block the API response
            console.error('Error sending job application notifications:', emailErr);
        }

        apiResponse(res, true, 'Application submitted successfully', application, 201);
    } catch (error) {
        console.error('Job application error:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
});

/* ==========================
   OTHER SERVICES
   ========================== */


// Helper functions
function convertServiceToResponse(service) {
    return {
        id: service.id,
        title: service.title,
        shortDescription: service.shortDescription,
        description: service.description,
        icon: service.icon || '🛠️',
        features: service.features,
        category: service.category,
        status: service.status.toLowerCase(),
        price: {
            basic: service.basicPrice || 0,
            premium: service.premiumPrice || 0,
            enterprise: service.enterprisePrice || 0
        },
        popularity: service.popularity || 0,
        clients: service.clients || 0,
        rating: service.rating || 0,
        createdAt: service.createdAt.toISOString(),
        updatedAt: service.updatedAt.toISOString()
    };
}

function convertRequestToDatabase(request) {
    return {
        title: request.title,
        shortDescription: request.shortDescription,
        description: request.description,
        icon: request.icon || '🛠️',
        features: request.features,
        category: request.category,
        status: request.status.toUpperCase(),
        basicPrice: request.price.basic,
        premiumPrice: request.price.premium,
        enterprisePrice: request.price.enterprise,
        popularity: request.popularity || 0,
        clients: request.clients || 0,
        rating: request.rating || 0
    };
}

// Services API routes
app.get('/api/services', async (req, res) => {
    try {
        const services = await prisma.service.findMany({
            orderBy: { createdAt: 'desc' }
        });
        apiResponse(res, true, 'Services fetched successfully', services.map(convertServiceToResponse));
    } catch (error) {
        console.error('Error fetching services:', error);
        apiResponse(res, false, 'Failed to fetch services', null, 500);
    }
});

app.get('/api/services/:id', async (req, res) => {
    try {
        const service = await prisma.service.findUnique({
            where: { id: req.params.id }
        });

        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }

        res.json(convertServiceToResponse(service));
    } catch (error) {
        console.error('Error fetching service:', error);
        res.status(500).json({ error: 'Failed to fetch service' });
    }
});

app.post('/api/services', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const dbData = convertRequestToDatabase(req.body);
        const service = await prisma.service.create({
            data: dbData
        });
        res.status(201).json(convertServiceToResponse(service));
    } catch (error) {
        console.error('Error creating service:', error);
        res.status(500).json({ error: 'Failed to create service' });
    }
});

app.put('/api/services/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const dbData = convertRequestToDatabase(req.body);
        const service = await prisma.service.update({
            where: { id: req.params.id },
            data: dbData
        });
        res.json(convertServiceToResponse(service));
    } catch (error) {
        console.error('Error updating service:', error);
        res.status(500).json({ error: 'Failed to update service' });
    }
});

app.delete('/api/services/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        await prisma.service.delete({
            where: { id: req.params.id }
        });
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting service:', error);
        res.status(500).json({ error: 'Failed to delete service' });
    }
});

// Contact Messages API
app.get('/api/contact-messages', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const messages = await prisma.contactMessage.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(messages);
    } catch (error) {
        console.error('Error fetching contact messages:', error);
        res.status(500).json({ error: 'Failed to fetch contact messages' });
    }
});

app.get('/api/contact-messages/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const message = await prisma.contactMessage.findUnique({
            where: { id: req.params.id }
        });

        if (!message) {
            return res.status(404).json({ error: 'Contact message not found' });
        }

        res.json(message);
    } catch (error) {
        console.error('Error fetching contact message:', error);
        res.status(500).json({ error: 'Failed to fetch contact message' });
    }
});

app.post('/api/contact-messages', contactLimiter, validate(contactMessageSchema), async (req, res) => {
    try {
        const { name, email, subject, message: msgText, phone, recaptchaToken } = req.body;

        // --- VERIFY RECAPTCHA ---
        if (!recaptchaToken) {
            return res.status(400).json({ error: 'Please complete the reCAPTCHA verification.' });
        }
        
        const verifyUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`;
        const recaptchaRes = await fetch(verifyUrl, { method: 'POST' });
        const recaptchaData = await recaptchaRes.json();
        
        if (!recaptchaData.success) {
            return res.status(400).json({ error: 'reCAPTCHA verification failed. Please try again.' });
        }
        // ------------------------

        const message = await prisma.contactMessage.create({
            data: { name, email, subject, message: msgText, phone }
        });

        // Send notifications asynchronously
        sendAdminContactNotificationEmail(message).catch(err => console.error("Admin notification error:", err));
        createAdminNotification('New Contact Message', `Message from ${message.name}: ${message.subject}`, 'INFO', '/admin/contact').catch(err => console.error("Admin DB notification error:", err));

        res.status(201).json(message);
    } catch (error) {
        console.error('Error creating contact message:', error);
        res.status(500).json({ error: 'Failed to create contact message' });
    }
});

app.post('/api/contact-messages/:id/reply', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { replyMessage } = req.body;
        
        if (!replyMessage) {
            return res.status(400).json({ error: 'Reply message is required' });
        }

        const message = await prisma.contactMessage.findUnique({
            where: { id: req.params.id }
        });

        if (!message) {
            return res.status(404).json({ error: 'Contact message not found' });
        }

        // Send email asynchronously
        sendAdminReplyEmail(message.email, message.name, message.message, replyMessage).catch(err => console.error("Admin reply email error:", err));

        // Update database to save the reply
        const updatedMessage = await prisma.contactMessage.update({
            where: { id: req.params.id },
            data: {
                status: 'REPLIED',
                replyText: replyMessage,
                repliedAt: new Date()
            }
        });

        res.json(updatedMessage);
    } catch (error) {
        console.error('Error sending reply:', error);
        res.status(500).json({ error: 'Failed to send reply' });
    }
});

app.put('/api/contact-messages/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { status, replyText, subject, message: textMessage } = req.body;
        const updateData = {};
        
        // Deeply audit and strictly map only fields that exist in the database model
        if (status) {
            updateData.status = status.toUpperCase();
        }
        if (replyText !== undefined) {
            updateData.replyText = replyText;
        }
        if (subject !== undefined) {
            updateData.subject = subject;
        }
        if (textMessage !== undefined) {
            updateData.message = textMessage;
        }

        const message = await prisma.contactMessage.update({
            where: { id: req.params.id },
            data: updateData
        });
        res.json(message);
    } catch (error) {
        console.error('Error updating contact message:', error);
        res.status(500).json({ error: 'Failed to update contact message' });
    }
});

app.delete('/api/contact-messages/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        await prisma.contactMessage.delete({
            where: { id: req.params.id }
        });
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting contact message:', error);
        res.status(500).json({ error: 'Failed to delete contact message' });
    }
});

// Contact Info API
app.get('/api/contact-info', async (req, res) => {
    try {
        const contactInfo = await prisma.contactInfo.findMany({
            orderBy: { order: 'asc' }
        });
        res.json(contactInfo);
    } catch (error) {
        console.error('Error fetching contact info:', error);
        res.status(500).json({ error: 'Failed to fetch contact info' });
    }
});

app.get('/api/contact-info/:id', async (req, res) => {
    try {
        const contactInfo = await prisma.contactInfo.findUnique({
            where: { id: req.params.id }
        });

        if (!contactInfo) {
            return res.status(404).json({ error: 'Contact info not found' });
        }

        res.json(contactInfo);
    } catch (error) {
        console.error('Error fetching contact info:', error);
        res.status(500).json({ error: 'Failed to fetch contact info' });
    }
});

app.post('/api/contact-info', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { type, title, value, icon, isActive, order } = req.body;
        const contactInfo = await prisma.contactInfo.create({
            data: { type, title, value, icon, isActive, order }
        });
        res.status(201).json(contactInfo);
    } catch (error) {
        console.error('Error creating contact info:', error);
        res.status(500).json({ error: 'Failed to create contact info' });
    }
});

app.put('/api/contact-info/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { type, title, value, icon, isActive, order } = req.body;
        const contactInfo = await prisma.contactInfo.update({
            where: { id: req.params.id },
            data: { type, title, value, icon, isActive, order }
        });
        res.json(contactInfo);
    } catch (error) {
        console.error('Error updating contact info:', error);
        res.status(500).json({ error: 'Failed to update contact info' });
    }
});

app.delete('/api/contact-info/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        await prisma.contactInfo.delete({
            where: { id: req.params.id }
        });
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting contact info:', error);
        res.status(500).json({ error: 'Failed to delete contact info' });
    }
});

// Global Offices API
app.get('/api/global-offices', async (req, res) => {
    try {
        const offices = await prisma.globalOffice.findMany({
            orderBy: { isHeadquarters: 'desc' }
        });
        res.json(offices);
    } catch (error) {
        console.error('Error fetching global offices:', error);
        res.status(500).json({ error: 'Failed to fetch global offices' });
    }
});

app.get('/api/global-offices/:id', async (req, res) => {
    try {
        const office = await prisma.globalOffice.findUnique({
            where: { id: req.params.id }
        });

        if (!office) {
            return res.status(404).json({ error: 'Global office not found' });
        }

        res.json(office);
    } catch (error) {
        console.error('Error fetching global office:', error);
        res.status(500).json({ error: 'Failed to fetch global office' });
    }
});

app.post('/api/global-offices', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { name, address, city, country, phone, email, timezone, isHeadquarters, isActive, latitude, longitude, workingHours } = req.body;
        const office = await prisma.globalOffice.create({
            data: { name, address, city, country, phone, email, timezone, isHeadquarters, isActive, latitude, longitude, workingHours }
        });
        res.status(201).json(office);
    } catch (error) {
        console.error('Error creating global office:', error);
        res.status(500).json({ error: 'Failed to create global office' });
    }
});

app.put('/api/global-offices/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { name, address, city, country, phone, email, timezone, isHeadquarters, isActive, latitude, longitude, workingHours } = req.body;
        const office = await prisma.globalOffice.update({
            where: { id: req.params.id },
            data: { name, address, city, country, phone, email, timezone, isHeadquarters, isActive, latitude, longitude, workingHours }
        });
        res.json(office);
    } catch (error) {
        console.error('Error updating global office:', error);
        res.status(500).json({ error: 'Failed to update global office' });
    }
});

app.delete('/api/global-offices/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        await prisma.globalOffice.delete({
            where: { id: req.params.id }
        });
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting global office:', error);
        res.status(500).json({ error: 'Failed to delete global office' });
    }
});

// FAQs API
app.get('/api/faqs', async (req, res) => {
    try {
        const faqs = await prisma.fAQ.findMany({
            orderBy: { order: 'asc' }
        });
        res.json(faqs);
    } catch (error) {
        console.error('Error fetching FAQs:', error);
        res.status(500).json({ error: 'Failed to fetch FAQs' });
    }
});

app.get('/api/faqs/:id', async (req, res) => {
    try {
        const faq = await prisma.fAQ.findUnique({
            where: { id: req.params.id }
        });

        if (!faq) {
            return res.status(404).json({ error: 'FAQ not found' });
        }

        res.json(faq);
    } catch (error) {
        console.error('Error fetching FAQ:', error);
        res.status(500).json({ error: 'Failed to fetch FAQ' });
    }
});

app.post('/api/faqs', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { question, answer, category, order, isActive, tags } = req.body;
        const faq = await prisma.fAQ.create({
            data: { question, answer, category, order, isActive, tags }
        });
        res.status(201).json(faq);
    } catch (error) {
        console.error('Error creating FAQ:', error);
        res.status(500).json({ error: 'Failed to create FAQ' });
    }
});

app.put('/api/faqs/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { question, answer, category, order, isActive, tags } = req.body;
        const faq = await prisma.fAQ.update({
            where: { id: req.params.id },
            data: { question, answer, category, order, isActive, tags }
        });
        res.json(faq);
    } catch (error) {
        console.error('Error updating FAQ:', error);
        res.status(500).json({ error: 'Failed to update FAQ' });
    }
});

app.delete('/api/faqs/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        await prisma.fAQ.delete({
            where: { id: req.params.id }
        });
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting FAQ:', error);
        res.status(500).json({ error: 'Failed to delete FAQ' });
    }
});

// ==========================================
// BLOG ROUTES (mounted from modular route file)
// ==========================================
app.use('/api/blogs', blogRoutes);

// Courses API
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await prisma.course.findMany({
            include: {
                instructor: true
            },
            orderBy: { createdAt: 'desc' }
        });
        apiResponse(res, true, 'Courses fetched successfully', courses);
    } catch (error) {
        console.error('Error fetching courses:', error);
        apiResponse(res, false, 'Failed to fetch courses', null, 500);
    }
});

app.post('/api/enroll', authenticateUser, async (req, res) => {
    try {
        const { courseId, name, phone, company } = req.body;
        const studentId = req.user.userId;

        if (!courseId) {
            return apiResponse(res, false, 'Course ID is required', null, 400);
        }

        const course = await prisma.course.findUnique({ where: { id: courseId } });
        if (!course) {
            return apiResponse(res, false, 'Course not found', null, 404);
        }
        
        const price = course.discountPrice !== null ? course.discountPrice : course.price;
        if (price > 0) {
            return apiResponse(res, false, 'This course requires payment. Please use the checkout process.', null, 403);
        }

        // 🛡️ SECURITY: Profile update removed from enrollment endpoint.
        // User profile should be updated via PUT /api/auth/profile only.

        // Check if already enrolled
        const existingEnrollment = await prisma.courseEnrollment.findUnique({
            where: {
                courseId_studentId: {
                    courseId,
                    studentId
                }
            }
        });

        if (existingEnrollment) {
            return apiResponse(res, false, 'You are already enrolled in this course', null, 400);
        }

        const enrollment = await prisma.courseEnrollment.create({
            data: {
                courseId,
                studentId
            }
        });

        // Also update enrollment count on course
        await prisma.course.update({
            where: { id: courseId },
            data: {
                enrollmentCount: {
                    increment: 1
                }
            }
        });

        apiResponse(res, true, 'Enrollment successful', enrollment, 201);
    } catch (error) {
        console.error('Enrollment error:', error);
        apiResponse(res, false, 'Failed to enroll in course', null, 500);
    }
});

const courseUpload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fieldSize: 25 * 1024 * 1024 } // 25MB for large base64 thumbnails
});
app.post('/api/courses', authenticateUser, authorizeRole('ADMIN'), courseUpload.single('brochurePdf'), async (req, res) => {
    try {
        const {
            title, description, short_description, price,
            duration, level, category, thumbnail, discount_price,
            enrollment_count, rating, review_count, paymentUrl, is_published
        } = req.body;

        if (!title || !description || !price || !category) {
            return apiResponse(res, false, 'Missing required fields', null, 400);
        }

        let brochureUrl = null;
        let brochureFilename = null;

        if (req.file) {
            const uploadResult = await uploadToCloudinary(req.file.buffer, 'course_brochures', 'raw');
            brochureUrl = uploadResult.secure_url;
            brochureFilename = req.file.originalname;
        }

        const course = await prisma.course.create({
            data: {
                title,
                description,
                shortDescription: short_description || '',
                price: parseFloat(price) || 0,
                duration: duration || '0 hours',
                level: level || 'BEGINNER',
                category,
                thumbnail,
                brochureUrl,
                brochureFilename,
                discountPrice: discount_price ? parseFloat(discount_price) : null,
                instructorId: req.user.userId,
                enrollmentCount: enrollment_count ? parseInt(enrollment_count) : 0,
                rating: rating ? parseFloat(rating) : 0,
                reviewCount: review_count ? parseInt(review_count) : 0,
                isPublished: is_published === 'true' || is_published === true,
                paymentUrl: paymentUrl || null
            }
        });
        apiResponse(res, true, 'Course created successfully', course, 201);
    } catch (error) {
        console.error('Error creating course:', error);
        apiResponse(res, false, 'Failed to create course', null, 500);
    }
});

app.put('/api/courses/:id', authenticateUser, authorizeRole('ADMIN'), courseUpload.single('brochurePdf'), async (req, res) => {
    try {
        const { id } = req.params;
        const {
            title, description, short_description, price, duration, level, category, is_published,
            discount_price, enrollment_count, rating, review_count, paymentUrl, thumbnail, brochureRemoved
        } = req.body;

        const updateData = {
            title,
            description,
            shortDescription: short_description,
            price: price !== undefined ? parseFloat(price) : undefined,
            duration,
            level,
            category,
            thumbnail,
            isPublished: is_published === 'true' || is_published === true,
            discountPrice: discount_price ? parseFloat(discount_price) : null,
            enrollmentCount: enrollment_count !== undefined ? parseInt(enrollment_count) : undefined,
            rating: rating !== undefined ? parseFloat(rating) : undefined,
            reviewCount: review_count !== undefined ? parseInt(review_count) : undefined,
            paymentUrl: paymentUrl !== undefined ? paymentUrl : undefined
        };

        if (req.file) {
            const uploadResult = await uploadToCloudinary(req.file.buffer, 'course_brochures', 'raw');
            updateData.brochureUrl = uploadResult.secure_url;
            updateData.brochureFilename = req.file.originalname;
        } else if (brochureRemoved === 'true') {
            updateData.brochureUrl = null;
            updateData.brochureFilename = null;
        }

        const course = await prisma.course.update({
            where: { id },
            data: updateData
        });

        apiResponse(res, true, 'Course updated successfully', course);
    } catch (error) {
        console.error('Error updating course:', error);
        apiResponse(res, false, 'Failed to update course', null, 500);
    }
});

app.delete('/api/courses/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.course.delete({
            where: { id }
        });
        apiResponse(res, true, 'Course deleted successfully');
    } catch (error) {
        console.error('Error deleting course:', error);
        // Check for specific Prisma error codes if needed (e.g., P2003 for foreign key constraint)
        if (error.code === 'P2003') {
            return apiResponse(res, false, 'Cannot delete course because it has enrollments.', null, 400);
        }
        apiResponse(res, false, 'Failed to delete course', null, 500);
    }
});

app.get('/api/courses/admin/learning-paths', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const enrollments = await prisma.courseEnrollment.findMany({
            where: { learningPath: { not: null } },
            include: {
                student: { select: { id: true, name: true, email: true } },
                course: { select: { id: true, title: true } }
            },
            orderBy: { enrolledAt: 'desc' }
        });
        apiResponse(res, true, 'Learning paths fetched', enrollments);
    } catch (error) {
        console.error('Error fetching learning paths:', error);
        apiResponse(res, false, 'Failed to fetch learning paths', null, 500);
    }
});

app.post('/api/courses/admin/update-progress', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { studentId, courseId, progress, completedAt, learningPath } = req.body;
        
        let enrollment = await prisma.courseEnrollment.findUnique({
            where: { courseId_studentId: { courseId, studentId } }
        });
        
        if (!enrollment) {
            enrollment = await prisma.courseEnrollment.create({
                data: {
                    courseId,
                    studentId,
                    progress: parseFloat(progress) || 0,
                    learningPath: learningPath || null,
                    completedAt: completedAt ? new Date(completedAt) : null
                }
            });
        } else {
            let finalLearningPath = learningPath !== undefined ? learningPath : enrollment.learningPath;
            let finalProgress = parseFloat(progress) || 0;
            let finalCompletedAt = completedAt ? new Date(completedAt) : null;

            if (learningPath && enrollment.learningPath) {
                try {
                    const existingSteps = JSON.parse(enrollment.learningPath);
                    const newSteps = JSON.parse(learningPath);
                    const combinedSteps = [...existingSteps, ...newSteps];
                    finalLearningPath = JSON.stringify(combinedSteps);
                    
                    const completedCount = combinedSteps.filter(s => s.completed).length;
                    finalProgress = Math.round((completedCount / combinedSteps.length) * 100);
                    
                    if (completedCount === combinedSteps.length) {
                        finalCompletedAt = enrollment.completedAt || new Date();
                    } else {
                        finalCompletedAt = null;
                    }
                } catch (e) {
                    console.error("Error parsing learning paths for merge:", e);
                }
            } else if (!learningPath && progress === undefined) {
                finalProgress = enrollment.progress;
                finalCompletedAt = enrollment.completedAt;
            } else if (learningPath && !enrollment.learningPath) {
                // Initial learning path assigned, recalculate progress just in case
                try {
                    const newSteps = JSON.parse(learningPath);
                    if (newSteps.length > 0) {
                        const completedCount = newSteps.filter(s => s.completed).length;
                        finalProgress = Math.round((completedCount / newSteps.length) * 100);
                    }
                } catch(e) {}
            }

            enrollment = await prisma.courseEnrollment.update({
                where: { courseId_studentId: { courseId, studentId } },
                data: {
                    progress: finalProgress,
                    learningPath: finalLearningPath,
                    completedAt: finalCompletedAt
                }
            });
        }

        // Send email and notification if learning path was updated
        if (learningPath) {
            try {
                const student = await prisma.user.findUnique({ where: { id: studentId } });
                const course = await prisma.course.findUnique({ where: { id: courseId } });
                
                if (student && course) {
                    // Send email asynchronously
                    sendLearningPathEmail(student.email, student.name, course.title).catch(err => console.error("Email error:", err));
                    
                    // Create in-app notification
                    await prisma.notification.create({
                        data: {
                            userId: student.id,
                            title: 'New Learning Path Assigned',
                            message: `A new learning path has been assigned to you for ${course.title}.`,
                            type: 'INFO',
                            actionUrl: '/dashboard'
                        }
                    });
                }
            } catch (err) {
                console.error("Error sending learning path notification:", err);
            }
        }

        apiResponse(res, true, 'Progress updated successfully', enrollment);
    } catch (error) {
        console.error('Error updating progress:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
});

app.get('/api/courses/my-courses', authenticateUser, async (req, res) => {
    try {
        const studentId = req.user.userId;
        const enrollments = await prisma.courseEnrollment.findMany({
            where: { studentId },
            include: {
                course: {
                    include: {
                        reviews: {
                            where: { studentId }
                        }
                    }
                }
            }
        });

        const formatted = enrollments.map(e => ({
            id: e.course.id,
            title: e.course.title,
            description: e.course.description,
            thumbnail: e.course.thumbnail,
            progress: e.progress,
            learningPath: e.learningPath,
            completedAt: e.completedAt,
            hasReviewed: e.course.reviews.length > 0
        }));

        apiResponse(res, true, 'My courses fetched', formatted);
    } catch (error) {
        console.error('Error fetching my courses:', error);
        apiResponse(res, false, 'Failed to fetch your courses', null, 500);
    }
});

app.post('/api/courses/:id/complete-step', authenticateUser, async (req, res) => {
    try {
        const { id: courseId } = req.params;
        const { stepIndex } = req.body;
        const studentId = req.user.userId;

        const enrollment = await prisma.courseEnrollment.findUnique({
            where: { courseId_studentId: { courseId, studentId } }
        });

        if (!enrollment) {
            return apiResponse(res, false, 'Enrollment not found', null, 404);
        }

        let steps = [];
        try {
            steps = JSON.parse(enrollment.learningPath || '[]');
        } catch {
            return apiResponse(res, false, 'Invalid learning path data', null, 400);
        }

        if (stepIndex < 0 || stepIndex >= steps.length) {
            return apiResponse(res, false, 'Invalid step index', null, 400);
        }

        // Mark the step as completed
        steps[stepIndex].completed = true;

        // Auto-calculate progress
        const completedCount = steps.filter(s => s.completed).length;
        const progress = Math.round((completedCount / steps.length) * 100);
        const allDone = completedCount === steps.length;

        const updated = await prisma.courseEnrollment.update({
            where: { courseId_studentId: { courseId, studentId } },
            data: {
                learningPath: JSON.stringify(steps),
                progress,
                completedAt: allDone ? new Date() : null
            }
        });

        apiResponse(res, true, allDone ? 'Congratulations! Course completed!' : 'Step completed!', {
            progress,
            learningPath: JSON.stringify(steps),
            completedAt: updated.completedAt
        });
    } catch (error) {
        console.error('Error completing step:', error);
        apiResponse(res, false, 'Failed to complete step', null, 500);
    }
});

app.post('/api/courses/:id/complete', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const studentId = req.user.userId;

        const enrollment = await prisma.courseEnrollment.update({
            where: {
                courseId_studentId: {
                    courseId: id,
                    studentId
                }
            },
            data: {
                progress: 100,
                completedAt: new Date()
            }
        });

        apiResponse(res, true, 'Course marked as completed', enrollment);
    } catch (error) {
        console.error('Error completing course:', error);
        apiResponse(res, false, 'Failed to mark course as completed', null, 500);
    }
});

app.post('/api/courses/:id/start', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const studentId = req.user.userId;

        const enrollment = await prisma.courseEnrollment.update({
            where: {
                courseId_studentId: {
                    courseId: id,
                    studentId
                }
            },
            data: {
                progress: 10
            }
        });

        apiResponse(res, true, 'Course started', enrollment);
    } catch (error) {
        console.error('Error starting course:', error);
        apiResponse(res, false, 'Failed to start course', null, 500);
    }
});

app.post('/api/courses/:id/review', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;
        const studentId = req.user.userId;

        if (!rating || rating < 1 || rating > 5) {
            return apiResponse(res, false, 'Valid rating (1-5) is required', null, 400);
        }

        // Check enrollment and completion
        const enrollment = await prisma.courseEnrollment.findUnique({
            where: { courseId_studentId: { courseId: id, studentId } }
        });

        if (!enrollment || !enrollment.completedAt) {
            return apiResponse(res, false, 'You must complete the course before leaving a review', null, 403);
        }

        // Check if already reviewed
        const existingReview = await prisma.courseReview.findUnique({
            where: { courseId_studentId: { courseId: id, studentId } }
        });

        if (existingReview) {
            return apiResponse(res, false, 'You have already reviewed this course', null, 400);
        }

        // Create review
        const review = await prisma.$transaction(async (tx) => {
            const newReview = await tx.courseReview.create({
                data: {
                    courseId: id,
                    studentId,
                    rating: parseFloat(rating),
                    comment
                }
            });

            // Update course stats
            const course = await tx.course.findUnique({ where: { id } });
            const oldRating = course.rating || 0;
            const oldCount = course.reviewCount || 0;

            const newCount = oldCount + 1;
            const newAvgRating = ((oldRating * oldCount) + parseFloat(rating)) / newCount;

            await tx.course.update({
                where: { id },
                data: {
                    reviewCount: newCount,
                    rating: newAvgRating
                }
            });

            return newReview;
        });

        apiResponse(res, true, 'Review submitted successfully', review, 201);
    } catch (error) {
        console.error('Error submitting review:', error);
        apiResponse(res, false, 'Failed to submit review', null, 500);
    }
});

// Jobs API
app.use('/api/jobs', jobRoutes);

// Initialize default data
app.post('/api/initialize-data', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        console.log('🚀 Initializing default data...');

        // Check if data already exists to avoid duplicates
        const servicesCount = await prisma.service.count();
        const contactInfoCount = await prisma.contactInfo.count();
        const globalOfficesCount = await prisma.globalOffice.count();
        const faqsCount = await prisma.fAQ.count();
        // const usersCount = await prisma.user.count();
        // const coursesCount = await prisma.course.count();
        // const jobsCount = await prisma.job.count();

        console.log('📊 Current data counts:', {
            services: servicesCount,
            contactInfo: contactInfoCount,
            globalOffices: globalOfficesCount,
            faqs: faqsCount,
        });

        // Only initialize if data is missing
        let initialized = [];

        if (servicesCount === 0) {
            console.log('📝 Creating default services...');
            // Services will be created by the existing initialization script logic if impemented
            initialized.push('services');
        }

        res.json({
            message: 'Default data initialization completed',
            initialized: initialized,
            existing: {
                services: servicesCount,
                contactInfo: contactInfoCount,
                globalOffices: globalOfficesCount,
                faqs: faqsCount,
            }
        });
    } catch (error) {
        console.error('❌ Error initializing data:', error);
        res.status(500).json({ error: 'Failed to initialize data', details: error.message });
    }
});

/* ==========================
   PRODUCTS API ROUTES
   ========================== */

// GET All Products (Public - no auth required)
app.get('/api/products', async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                status: {
                    in: ['ACTIVE', 'COMING_SOON']
                }
            },
            orderBy: { displayOrder: 'asc' }
        });
        apiResponse(res, true, 'Products fetched successfully', products);
    } catch (error) {
        console.error('Error fetching products:', error);
        apiResponse(res, false, 'Failed to fetch products', null, 500);
    }
});

// GET All Products for Admin (includes inactive/coming soon)
app.get('/api/admin/products', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            orderBy: { displayOrder: 'asc' }
        });
        apiResponse(res, true, 'All products fetched successfully', products);
    } catch (error) {
        console.error('Error fetching all products:', error);
        apiResponse(res, false, 'Failed to fetch products', null, 500);
    }
});

// GET Single Product (Public)
app.get('/api/products/:id', async (req, res) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: req.params.id }
        });

        if (!product) {
            return apiResponse(res, false, 'Product not found', null, 404);
        }

        apiResponse(res, true, 'Product fetched successfully', product);
    } catch (error) {
        console.error('Error fetching product:', error);
        apiResponse(res, false, 'Failed to fetch product', error.message, 500);
    }
});

// CREATE Product (Admin only)
app.post('/api/products', authenticateUser, authorizeRole('ADMIN'), uploadMemory.single('image'), async (req, res) => {
    try {
        const {
            name, tagline, description, icon, category, price, priceLabel, demoUrl, learnMoreUrl,
            status, displayOrder
        } = req.body;

        let image = req.body.image || null;
        if (req.file) {
            // Convert buffer to Base64 data URI for DB storage (Vercel compatible)
            const b64 = req.file.buffer.toString('base64');
            image = `data:${req.file.mimetype};base64,${b64}`;
        }
        // If image is still a relative path (from older uploads) or URL, keep it.

        // Parse features from JSON string if sent via FormData
        let features = [];
        if (req.body.features) {
            try {
                features = typeof req.body.features === 'string'
                    ? JSON.parse(req.body.features)
                    : req.body.features;
            } catch (e) {
                console.error('Error parsing features:', e);
                features = [];
            }
        }

        if (!name || !tagline || !description) {
            return apiResponse(res, false, 'Name, tagline, and description are required', null, 400);
        }

        const product = await prisma.product.create({
            data: {
                name,
                tagline,
                description,
                icon: icon || '📦',
                image,
                features,
                category,
                price: price ? parseFloat(price) : null,
                priceLabel,
                demoUrl,
                learnMoreUrl,
                status: status || 'ACTIVE',
                displayOrder: displayOrder ? parseInt(displayOrder) : 0
            }
        });

        apiResponse(res, true, 'Product created successfully', product, 201);
    } catch (error) {
        console.error('Error creating product:', error);
        apiResponse(res, false, 'Failed to create product', null, 500);
    }
});

// UPDATE Product (Admin only)
app.put('/api/products/:id', authenticateUser, authorizeRole('ADMIN'), uploadMemory.single('image'), async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name, tagline, description, icon, category, price, priceLabel, demoUrl, learnMoreUrl,
            status, displayOrder
        } = req.body;

        let image = req.body.image;
        if (req.file) {
            // Convert buffer to Base64 data URI for DB storage (Vercel compatible)
            const b64 = req.file.buffer.toString('base64');
            image = `data:${req.file.mimetype};base64,${b64}`;
        }

        // Parse features from JSON string
        let features = undefined;
        if (req.body.features) {
            try {
                features = typeof req.body.features === 'string'
                    ? JSON.parse(req.body.features)
                    : req.body.features;
            } catch (e) {
                console.error('Error parsing features:', e);
            }
        }

        const product = await prisma.product.update({
            where: { id },
            data: {
                name,
                tagline,
                description,
                icon,
                image,
                features,
                category,
                price: price !== undefined ? parseFloat(price) : undefined,
                priceLabel,
                demoUrl,
                learnMoreUrl,
                status,
                displayOrder: displayOrder ? parseInt(displayOrder) : undefined
            }
        });

        apiResponse(res, true, 'Product updated successfully', product);
    } catch (error) {
        console.error('Error updating product:', error);
        apiResponse(res, false, 'Failed to update product', null, 500);
    }
});

// DELETE Product (Admin only)
app.delete('/api/products/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        await prisma.product.delete({
            where: { id: req.params.id }
        });

        apiResponse(res, true, 'Product deleted successfully');
    } catch (error) {
        console.error('Error deleting product:', error);
        apiResponse(res, false, 'Failed to delete product', null, 500);
    }
});

// Testimonial logo upload — stores as Base64 in database (Vercel compatible, no external service needed)
app.post('/api/testimonials/upload-logo', authenticateUser, authorizeRole('ADMIN'), (req, res) => {
    uploadMemory.single('logo')(req, res, async (err) => {
        if (err) {
            console.error('Upload error:', err);
            return res.status(400).json({ success: false, message: err.message || 'File upload error' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded. Make sure the form field name is "logo".' });
        }

        try {
            // Convert buffer to Base64 data URI for direct DB storage
            const b64 = req.file.buffer.toString('base64');
            const logoUrl = `data:${req.file.mimetype};base64,${b64}`;

            console.log('✅ Logo converted to Base64 for DB storage');
            res.json({ success: true, logoUrl });
        } catch (error) {
            console.error('❌ Upload failure:', error);
            res.status(500).json({ success: false, message: 'Failed to process upload', error: error.message });
        }
    });
});

// Testimonials API
app.use('/api/testimonials', testimonialRoutes);

// Brochure APIs
app.post('/api/brochure-request', async (req, res) => {
    try {
        const { name, email, phone, comment, courseId, honeypot } = req.body;
        if (honeypot) return res.status(400).json({ error: 'Bot detected' });
        if (!name || !email || !phone || !courseId) return res.status(400).json({ error: 'Missing fields' });

        const course = await prisma.course.findUnique({ where: { id: courseId } });
        if (!course) return res.status(404).json({ error: 'Course not found' });
        if (!course.brochureUrl) return res.status(400).json({ error: 'No brochure available' });

        const lead = await prisma.brochureLead.create({
            data: { name, email, phone, comment: comment || '', courseId, emailStatus: 'PENDING' }
        });

        try {
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST || 'smtp.gmail.com',
                port: parseInt(process.env.SMTP_PORT) || 587,
                secure: process.env.SMTP_PORT === '465',
                auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            });
            await transporter.sendMail({
                from: process.env.SMTP_USER,
                to: email,
                subject: `Your Brochure for ${course.title}`,
                html: `<p>Hi ${name},</p><p>Here is the requested brochure for <b>${course.title}</b>. We hope it helps!</p>`,
                attachments: [{ filename: course.brochureFilename || 'brochure.pdf', path: course.brochureUrl }]
            });
            await prisma.brochureLead.update({ where: { id: lead.id }, data: { emailStatus: 'SENT' } });
        } catch (e) {
            console.error('Email error:', e);
            await prisma.brochureLead.update({ where: { id: lead.id }, data: { emailStatus: 'FAILED' } });
        }

        res.json({ success: true, message: 'Brochure requested successfully' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/brochure-leads', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { courseId } = req.query;
        const whereClause = courseId ? { courseId } : {};
        const leads = await prisma.brochureLead.findMany({
            where: whereClause,
            include: { course: { select: { title: true } } },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ success: true, data: leads });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Failed to fetch leads' });
    }
});

app.post('/api/brochure-leads/:id/resend', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const lead = await prisma.brochureLead.findUnique({
            where: { id: req.params.id },
            include: { course: true }
        });
        if (!lead || !lead.course || !lead.course.brochureUrl) {
            return res.status(400).json({ success: false, message: 'Invalid lead or no brochure' });
        }

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_PORT === '465',
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });
        await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: lead.email,
            subject: `Your Brochure for ${lead.course.title}`,
            html: `<p>Hi ${lead.name},</p><p>Here is the requested brochure for <b>${lead.course.title}</b>.</p>`,
            attachments: [{ filename: lead.course.brochureFilename || 'brochure.pdf', path: lead.course.brochureUrl }]
        });
        await prisma.brochureLead.update({ where: { id: lead.id }, data: { emailStatus: 'SENT' } });
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Resend failed' });
    }
});

// Chatbot API
app.use('/api', chatRoutes);

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        chatbot: { status: 'active' }
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('API Error:', error);

    // Handle Multer errors
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ success: false, message: 'File too large. Maximum size is 10MB.' });
        }
        return res.status(400).json({ success: false, message: `File upload error: ${error.message}` });
    }

    // Handle file type filter errors
    if (error.message === 'Only image files are allowed!') {
        return res.status(400).json({ success: false, message: error.message });
    }

    // Safe Error Response (Production vs Dev)
    const isProduction = process.env.NODE_ENV === 'production';
    const message = isProduction ? 'Internal server error' : error.message;
    const details = isProduction ? null : error.stack;

    res.status(500).json({ success: false, message, details });
});

if (process.env.NODE_ENV !== 'production' || process.argv[1] === fileURLToPath(import.meta.url)) {
    const server = app.listen(PORT, () => {
        console.log(`🚀 API server running on http://localhost:${PORT}`);
        console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    });

    server.on('error', (error) => {
        console.error('❌ Server failed to start:', error);
    });

    // ==========================================
    // 🔥 AUTO WAKE-UP & HEARTBEAT FOR FREE TIERS
    // ==========================================
    // This prevents Prisma and the free-tier DB from sleeping, 
    // eliminating the 5-second cold start for the very first visitor.

    // 1. Initial immediate DB connection to wake it up on boot
    setTimeout(async () => {
        try {
            console.log("🔋 Waking up database to prevent cold start on first request...");
            await prisma.user.findFirst();
            console.log("✅ Database is warm and ready!");
        } catch (e) { }
    }, 1000);

    // 2. Keep process and DB alive with a heartbeat every 4 minutes
    setInterval(async () => {
        try {
            await prisma.user.findFirst();
            // Optional: you can log this if you want, but it might clutter the console
            // console.log("💓 DB Heartbeat - keeping free tier awake");
        } catch (e) { }
    }, 4 * 60 * 1000);

    // 3. Initialize AI Chatbot Models
    setTimeout(async () => {
        try {
            console.log("🤖 Loading AI Chatbot models...");
            await initModel();
            loadVectorStore();
            console.log("✅ AI Chatbot is ready!");
        } catch (e) {
            console.error("❌ Chatbot init failed:", e.message);
        }
    }, 2000);

}

// Graceful shutdown


export default app;
