import 'dotenv/config';
import './config/env-fallback.js';
import express from 'express';
import cors from 'cors';
import prisma from './config/prisma.js';
import helmet from 'helmet';
import multer from 'multer';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import rateLimit from 'express-rate-limit';
import authenticateUser from './middleware/authenticateUser.js';
import authorizeRole from './middleware/authorizeRole.js';
import { validate, registerSchema, loginSchema, contactMessageSchema, jobApplicationSchema } from './utils/validation.js';
import authRoutes from './routes/authRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import userRoutes from './routes/userRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

// Chatbot imports
import chatRoutes from './chatbot/routes/chat.js';
import { initModel } from './chatbot/services/embedding.js';
import { loadVectorStore } from './chatbot/services/vectorStore.js';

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
            styleSrc: ["'self'", "'unsafe-inline'"], // unsafe-inline needed for some styled-components/dynamic styles
            scriptSrc: ["'self'", "https://checkout.razorpay.com"],
            imgSrc: ["'self'", "data:", "https:", "blob:"],
            connectSrc: ["'self'", "https://assetmagnets.com", "https://www.assetmagnets.com", "http://localhost:5173", "http://localhost:5000", "https://api.razorpay.com", "https://lumberjack.razorpay.com"],
            frameSrc: ["'self'", "https://api.razorpay.com", "https://checkout.razorpay.com"],
        },
    },
}));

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
        // Previously used endsWith('assetmagnets.com') which allowed malicious-assetmagnets.com
        try {
            const url = new URL(origin);
            if (url.hostname === 'assetmagnets.com' || url.hostname.endsWith('.assetmagnets.com') || url.hostname.endsWith('.vercel.app')) {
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

// 🚦 Rate Limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: { success: false, message: 'Too many login attempts, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false } // Disable strict validation for Vercel proxies
});

const apiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { success: false, message: 'Too many requests, please try again later' }
});

app.use('/api/', apiLimiter); // Apply global limit

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.use('/api/payments', paymentRoutes);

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
    if (req.method !== 'GET') return next();

    // Only cache routes that are explicitly whitelisted as public
    const isCacheable = CACHEABLE_ROUTES.some(route => req.path === route || req.path.startsWith(route + '/'));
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

app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working' });
});

app.get('/api/db-test', async (req, res) => {
    try {
        await prisma.$connect();
        const coursesCount = await prisma.course.count();
        res.status(200).json({ 
            success: true, 
            message: "Database connected perfectly!", 
            coursesCount,
            envStatus: {
                DATABASE_URL_SET: !!process.env.DATABASE_URL,
                DIRECT_URL_SET: !!process.env.DIRECT_URL,
                JWT_SECRET_SET: !!process.env.JWT_SECRET,
                POSTGRES_PRISMA_URL_SET: !!process.env.POSTGRES_PRISMA_URL,
                POSTGRES_URL_SET: !!process.env.POSTGRES_URL,
                POSTGRES_URL_NON_POOLING_SET: !!process.env.POSTGRES_URL_NON_POOLING
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: "Database connection failed", 
            errorName: error.name,
            errorMessage: error.message,
            stack: error.stack,
            envStatus: {
                DATABASE_URL_SET: !!process.env.DATABASE_URL,
                DIRECT_URL_SET: !!process.env.DIRECT_URL,
                JWT_SECRET_SET: !!process.env.JWT_SECRET,
                POSTGRES_PRISMA_URL_SET: !!process.env.POSTGRES_PRISMA_URL,
                POSTGRES_URL_SET: !!process.env.POSTGRES_URL,
                POSTGRES_URL_NON_POOLING_SET: !!process.env.POSTGRES_URL_NON_POOLING
            }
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

app.post('/api/auth/register', authLimiter, validate(registerSchema), async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return apiResponse(res, false, 'Name, email, and password are required', null, 400);
        }

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return apiResponse(res, false, 'User already exists', null, 400);
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const userRole = (role || 'STUDENT').toUpperCase();

        const user = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                role: userRole,
            },
            select: { id: true, name: true, email: true, role: true, createdAt: true }
        });

        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        apiResponse(res, true, 'Registration successful', { user, token }, 201);
    } catch (error) {
        console.error('Registration error:', error);
        apiResponse(res, false, 'Internal server error: ' + error.message, null, 500);
    }
});

app.post('/api/auth/login', authLimiter, validate(loginSchema), async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return apiResponse(res, false, 'Invalid credentials', null, 400);
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);
        if (!isValidPassword) {
            return apiResponse(res, false, 'Invalid credentials', null, 400);
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role, isApproved: user.isApproved },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const { passwordHash, ...userWithoutPassword } = user;
        apiResponse(res, true, 'Login successful', { user: userWithoutPassword, token });

    } catch (error) {
        console.error('Login error:', error);
        apiResponse(res, false, 'Internal server error: ' + error.message, null, 500);
    }

});

app.get('/api/auth/me', authenticateUser, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: {
                id: true, name: true, email: true, role: true, phone: true,
                company: true, isApproved: true, avatar: true, createdAt: true, updatedAt: true
            }
        });

        if (!user) {
            return apiResponse(res, false, 'User not found', null, 404);
        }

        const responseData = { ...user, is_approved: user.isApproved };
        apiResponse(res, true, 'User details fetched', responseData);
    } catch (error) {
        console.error('Get current user error:', error);
        apiResponse(res, false, 'Internal server error', null, 500);
    }
});

app.put('/api/auth/profile', authenticateUser, uploadMemory.single('avatar'), async (req, res) => {
    try {
        const { name, phone, company } = req.body;
        let avatar = req.body.avatar;

        if (req.file) {
            const b64 = req.file.buffer.toString('base64');
            avatar = `data:${req.file.mimetype};base64,${b64}`;
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.user.userId },
            data: {
                name: name || undefined,
                phone: phone || undefined,
                company: company || undefined,
                ...(avatar && { avatar })
            }
        });

        const { passwordHash, ...userWithoutPassword } = updatedUser;
        apiResponse(res, true, 'Profile updated successfully', userWithoutPassword);
    } catch (error) {
        console.error('Error updating profile:', error);
        apiResponse(res, false, 'Failed to update profile', null, 500);
    }
});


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

        let completedAt = null;
        if (progress === 100) {
            completedAt = new Date();
        }

        const enrollment = await prisma.courseEnrollment.update({
            where: { id: req.params.id },
            data: {
                progress: parseFloat(progress),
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

app.post('/api/job-applications', authenticateUser, uploadDocumentMemory.single('resume'), async (req, res) => {
    try {
        const { jobId, coverLetter } = req.body;

        if (!jobId || !coverLetter) {
            return apiResponse(res, false, 'Missing required fields: jobId and coverLetter are required', null, 400);
        }

        let resumeUrl = null;

        if (req.file) {
            // Convert buffer to Base64 data URI for DB storage (Serverless compatible)
            const b64 = req.file.buffer.toString('base64');
            resumeUrl = `data:${req.file.mimetype};base64,${b64}`;
        } else {
            return apiResponse(res, false, 'Resume file is required', null, 400);
        }

        const app = await prisma.jobApplication.create({
            data: {
                jobId,
                applicantId: req.user.userId,
                resumeUrl,
                coverLetter
            }
        });
        apiResponse(res, true, 'Application submitted successfully', app, 201);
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
        apiResponse(res, false, 'Failed to fetch services', error.message, 500);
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

app.post('/api/contact-messages', validate(contactMessageSchema), async (req, res) => {
    try {
        const message = await prisma.contactMessage.create({
            data: req.body
        });
        res.status(201).json(message);
    } catch (error) {
        console.error('Error creating contact message:', error);
        res.status(500).json({ error: 'Failed to create contact message' });
    }
});

app.put('/api/contact-messages/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const message = await prisma.contactMessage.update({
            where: { id: req.params.id },
            data: req.body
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
        const contactInfo = await prisma.contactInfo.create({
            data: req.body
        });
        res.status(201).json(contactInfo);
    } catch (error) {
        console.error('Error creating contact info:', error);
        res.status(500).json({ error: 'Failed to create contact info' });
    }
});

app.put('/api/contact-info/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const contactInfo = await prisma.contactInfo.update({
            where: { id: req.params.id },
            data: req.body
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
        const office = await prisma.globalOffice.create({
            data: req.body
        });
        res.status(201).json(office);
    } catch (error) {
        console.error('Error creating global office:', error);
        res.status(500).json({ error: 'Failed to create global office' });
    }
});

app.put('/api/global-offices/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const office = await prisma.globalOffice.update({
            where: { id: req.params.id },
            data: req.body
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
        const faq = await prisma.fAQ.create({
            data: req.body
        });
        res.status(201).json(faq);
    } catch (error) {
        console.error('Error creating FAQ:', error);
        res.status(500).json({ error: 'Failed to create FAQ' });
    }
});

app.put('/api/faqs/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const faq = await prisma.fAQ.update({
            where: { id: req.params.id },
            data: req.body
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
    // ... (previous code)

    // ==========================================
    // FAQ ROUTES
    // ==========================================
    // ... (FAQ routes)
});

// ==========================================
// BLOG ROUTES
// ==========================================
// ...


// GET All Blog Posts
app.get('/api/blogs', async (req, res) => {
    try {
        const blogs = await prisma.blogPost.findMany({
            orderBy: { createdAt: 'desc' }
        });
        apiResponse(res, true, 'Blogs fetched successfully', blogs);
    } catch (error) {
        console.error('Error fetching blogs:', error);
        apiResponse(res, false, 'Failed to fetch blogs', error.message, 500);
    }
});

// GET Single Blog Post (by ID or Slug)
app.get('/api/blogs/:idOrSlug', async (req, res) => {
    try {
        const { idOrSlug } = req.params;

        const blog = await prisma.blogPost.findFirst({
            where: {
                OR: [
                    { id: idOrSlug },
                    { slug: idOrSlug }
                ]
            }
        });

        if (!blog) {
            return apiResponse(res, false, 'Blog post not found', null, 404);
        }

        apiResponse(res, true, 'Blog fetched successfully', blog);
    } catch (error) {
        console.error('Error fetching blog post:', error);
        apiResponse(res, false, 'Failed to fetch blog post', error.message, 500);
    }
});

// CREATE Blog Post (Protected)
app.post('/api/blogs', authenticateUser, authorizeRole('ADMIN'), uploadMemory.single('image'), async (req, res) => {
    try {
        console.log('📝 Creating blog post...');
        console.log('📄 Request body:', req.body);

        const { title, content, excerpt, author, category, readTime } = req.body;
        let image = req.body.image || null; // Fallback

        if (req.file) {
            console.log('📁 Processing uploaded file in memory...');
            // Convert buffer to Base64
            const b64 = req.file.buffer.toString('base64');
            image = `data:${req.file.mimetype};base64,${b64}`;
            console.log('✅ Image converted to Base64');
        }

        // Validate required fields
        if (!title || !content || !excerpt || !author || !category || !readTime) {
            console.error('❌ Missing required fields');
            return apiResponse(res, false, 'Missing required fields: title, content, excerpt, author, category, readTime are required', null, 400);
        }

        // Generate slug from title
        const slug = title
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');

        const newBlog = await prisma.blogPost.create({
            data: {
                title,
                slug: `${slug}-${Date.now().toString().slice(-4)}`,
                content,
                excerpt,
                author,
                category,
                image,
                readTime,
                isPublished: true
            }
        });

        console.log('✅ Blog post created:', newBlog.id);
        apiResponse(res, true, 'Blog post created successfully', newBlog, 201);
    } catch (error) {
        console.error('❌ Error creating blog post:', error);
        console.error('❌ Error stack:', error.stack);
        apiResponse(res, false, 'Failed to create blog post', error.message, 500);
    }
});

// UPDATE Blog Post (Protected)
app.put('/api/blogs/:id', authenticateUser, authorizeRole('ADMIN'), uploadMemory.single('image'), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, excerpt, author, category, readTime, isPublished } = req.body;
        let image = req.body.image;

        if (req.file) {
            // Convert buffer to Base64
            const b64 = req.file.buffer.toString('base64');
            image = `data:${req.file.mimetype};base64,${b64}`;
        }

        const updatedBlog = await prisma.blogPost.update({
            where: { id },
            data: {
                title,
                content,
                excerpt,
                author,
                category,
                image,
                readTime,
                isPublished: isPublished === 'true' || isPublished === true
            }
        });

        apiResponse(res, true, 'Blog post updated successfully', updatedBlog);
    } catch (error) {
        console.error('Error updating blog post:', error);
        apiResponse(res, false, 'Failed to update blog post', error.message, 500);
    }
});

// DELETE Blog Post (Protected)
app.delete('/api/blogs/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.blogPost.delete({
            where: { id }
        });

        apiResponse(res, true, 'Blog post deleted successfully');
    } catch (error) {
        console.error('Error deleting blog post:', error);
        apiResponse(res, false, 'Failed to delete blog post', error.message, 500);
    }
});

// Users API
app.get('/api/users', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            orderBy: { createdAt: 'desc' }
        });
        apiResponse(res, true, 'Users fetched successfully', users);
    } catch (error) {
        console.error('Error fetching users:', error);
        apiResponse(res, false, 'Failed to fetch users', error.message, 500);
    }
});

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
        apiResponse(res, false, 'Failed to fetch courses', error.message, 500);
    }
});

app.post('/api/enroll', authenticateUser, async (req, res) => {
    try {
        const { courseId, name, phone, company } = req.body;
        const studentId = req.user.userId;

        if (!courseId) {
            return apiResponse(res, false, 'Course ID is required', null, 400);
        }

        // Update User profile with enrollment details
        await prisma.user.update({
            where: { id: studentId },
            data: {
                name: name || undefined,
                phone: phone || undefined,
                company: company || undefined
            }
        });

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
        apiResponse(res, false, 'Failed to enroll in course', error.message, 500);
    }
});

app.post('/api/courses', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const {
            title, description, shortDescription, price,
            duration, level, category, thumbnail, discountPrice,
            enrollment_count, rating, review_count, paymentUrl
        } = req.body;

        if (!title || !description || !price || !category) {
            return apiResponse(res, false, 'Missing required fields', null, 400);
        }

        const course = await prisma.course.create({
            data: {
                title,
                description,
                shortDescription: shortDescription || '',
                price: parseFloat(price),
                duration: duration || '0 hours',
                level: level || 'BEGINNER',
                category,
                thumbnail,
                discountPrice: discountPrice ? parseFloat(discountPrice) : null,
                instructorId: req.user.userId, // Admin as instructor by default
                enrollmentCount: enrollment_count ? parseInt(enrollment_count) : 0,
                rating: rating ? parseFloat(rating) : 0,
                reviewCount: review_count ? parseInt(review_count) : 0,
                isPublished: true,
                paymentUrl: paymentUrl || null
            }
        });
        apiResponse(res, true, 'Course created successfully', course, 201);
    } catch (error) {
        console.error('Error creating course:', error);
        apiResponse(res, false, 'Failed to create course', error.message, 500);
    }
});

app.put('/api/courses/:id', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const {
            title, description, price, duration, level, category, is_published,
            discount_price, enrollment_count, rating, review_count, paymentUrl
        } = req.body;

        const course = await prisma.course.update({
            where: { id },
            data: {
                title,
                description,
                price: parseFloat(price),
                duration,
                level,
                category,
                isPublished: is_published,
                discountPrice: discount_price ? parseFloat(discount_price) : null,
                enrollmentCount: enrollment_count !== undefined ? parseInt(enrollment_count) : undefined,
                rating: rating !== undefined ? parseFloat(rating) : undefined,
                reviewCount: review_count !== undefined ? parseInt(review_count) : undefined,
                paymentUrl: paymentUrl !== undefined ? paymentUrl : undefined
            }
        });

        apiResponse(res, true, 'Course updated successfully', course);
    } catch (error) {
        console.error('Error updating course:', error);
        apiResponse(res, false, 'Failed to update course', error.message, 500);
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
        apiResponse(res, false, 'Failed to delete course', error.message, 500);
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
            completedAt: e.completedAt,
            hasReviewed: e.course.reviews.length > 0
        }));

        apiResponse(res, true, 'My courses fetched', formatted);
    } catch (error) {
        console.error('Error fetching my courses:', error);
        apiResponse(res, false, 'Failed to fetch your courses', error.message, 500);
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
        apiResponse(res, false, 'Failed to mark course as completed', error.message, 500);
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
        apiResponse(res, false, 'Failed to start course', error.message, 500);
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
        apiResponse(res, false, 'Failed to submit review', error.message, 500);
    }
});

// Jobs API
app.get('/api/jobs', async (req, res) => {
    try {
        const jobs = await prisma.job.findMany({
            include: {
                _count: {
                    select: { applications: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // Format response to include application count
        const formattedJobs = jobs.map(job => ({
            ...job,
            applications: job._count.applications
        }));

        apiResponse(res, true, 'Jobs fetched successfully', formattedJobs);
    } catch (error) {
        console.error('Error fetching jobs:', error);
        apiResponse(res, false, 'Failed to fetch jobs', error.message, 500);
    }
});

app.post('/api/jobs', authenticateUser, authorizeRole('ADMIN'), async (req, res) => {
    try {
        const {
            title, description, location, type, category,
            salaryMin, salaryMax, requirements, responsibilities,
            department, experience
        } = req.body;

        if (!title || !description || !location || !category) {
            return apiResponse(res, false, 'Missing required fields', null, 400);
        }

        const job = await prisma.job.create({
            data: {
                title,
                description,
                location,
                type: type || 'FULL_TIME',
                category,
                salaryMin: salaryMin ? parseInt(salaryMin) : null,
                salaryMax: salaryMax ? parseInt(salaryMax) : null,
                requirements: requirements || [],
                responsibilities: responsibilities || [],
                department: department || 'General',
                experience: experience || 'Entry Level',
                isActive: true
            }
        });
        apiResponse(res, true, 'Job created successfully', job, 201);
    } catch (error) {
        console.error('Error creating job:', error);
        apiResponse(res, false, 'Failed to create job', error.message, 500);
    }
});

// Initialize default data
app.post('/api/initialize-data', async (req, res) => {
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
        apiResponse(res, false, 'Failed to fetch products', error.message, 500);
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
        apiResponse(res, false, 'Failed to fetch products', error.message, 500);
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
        apiResponse(res, false, 'Failed to create product', error.message, 500);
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
        apiResponse(res, false, 'Failed to update product', error.message, 500);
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
        apiResponse(res, false, 'Failed to delete product', error.message, 500);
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

// Chatbot API
app.use('/api', chatRoutes);

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        chatbot: { chunks: require ? 'loaded' : 'n/a' }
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
