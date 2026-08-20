# ASSETMAGNETS - Project Overview

## 1. Executive Summary
**ASSETMAGNETS** is a comprehensive, full-stack web platform built to handle various business operations, including a robust Course Management System (LMS), a Job Application Portal, AI-powered Chat Sessions, Service & Product Showcases, and a fully functional Admin Dashboard. The project utilizes a modern technology stack with a clear separation of concerns between the frontend (React/Vite) and backend (Node.js/Express).

## 2. Technology Stack
### Frontend (`client/`)
- **Framework:** React 19 with Vite for ultra-fast development and building.
- **Styling:** Tailwind CSS with utility classes for rapid UI development.
- **Animations:** Framer Motion and GSAP for complex, engaging UI animations.
- **Routing:** React Router DOM for client-side navigation with Role-Based Access Control (RBAC).
- **Forms & State:** Custom state management (with `react-hook-form` and `zod` available for complex validation).
- **Security:** DOMPurify for sanitizing HTML output, preventing XSS attacks.

### Backend (`server/`)
- **Runtime:** Node.js
- **Framework:** Express.js for REST API routing and middleware.
- **Database ORM:** Prisma Client (v5.22.0)
- **Database:** PostgreSQL (hosted on Neon Database).
- **Authentication:** JWT (JSON Web Tokens) stored securely in HttpOnly cookies, utilizing `bcryptjs` for password hashing.
- **AI Integration:** LangChain, LangGraph, and Groq SDKs for implementing advanced, stateful AI workflows and chatbots.
- **File Uploads:** Multer and Cloudinary for handling file uploads (resumes, certificates, avatars).
- **Security:** Helmet for HTTP headers, express-rate-limit for DDoS prevention, and strictly configured CORS.

---

## 3. Architecture & Directory Structure
The project follows a monorepo-style structure, though it currently manages dependencies separately for the client and server.

```text
e:\ASSETMAGNETS\
├── client/                 # Frontend React Application
│   ├── src/
│   │   ├── components/     # Reusable UI components and layouts
│   │   ├── context/        # React Context (AuthContext, AppContext)
│   │   ├── pages/          # Page-level components (Home, Dashboard, Admin, etc.)
│   │   └── services/       # API integration layer (httpClient, etc.)
│   └── package.json        # Frontend dependencies
├── server/                 # Backend Node.js Application
│   ├── config/             # Configuration (Prisma client, DB connection)
│   ├── controllers/        # Business logic for endpoints (auth, blog, courses, etc.)
│   ├── prisma/             # Prisma schema and migrations
│   ├── routes/             # Express route definitions
│   ├── services/           # External services (Email sender, Cloudinary, etc.)
│   └── package.json        # Backend dependencies
├── package.json            # Root configuration for builds (Node scripts)
├── SECURITY_AUDIT_REPORT.md# Internal security findings and resolutions
└── vercel.json             # Deployment configuration for Vercel
```

---

## 4. Database Schema & Core Entities (Prisma)
The database is highly relational and structured around several core modules:

### User & Authentication
- **User:** Central entity with distinct roles (`ADMIN`, `EDITOR`, `INSTRUCTOR`, `STUDENT`, `APPLICANT`). Handles authentication and relations to enrollments, applications, and reviews.

### Learning Management System (LMS)
- **Course:** Defines the course details, pricing, instructor, and metadata.
- **CourseModule & Lesson:** Hierarchical structure for course content.
- **CourseEnrollment:** Tracks student progress and learning paths.
- **Certificate:** Stores issued certificates linked to a student and course.
- **CourseReview:** Handles student feedback and ratings.

### Career & Job Board
- **Job:** Job postings created by admins.
- **JobApplication:** Tracks applicant submissions (resume, cover letter, status).

### Content & Marketing
- **Service & Product:** Showcases the company's offerings.
- **BlogPost:** Handles the company blog and articles.
- **Testimonial & FAQ:** Manages social proof and customer support data.
- **ContactMessage & GlobalOffice:** Handles inbound lead generation and physical presence information.

### AI & Chat
- **ChatSession & ChatMessage:** Stores historical conversations and LLM interactions for both anonymous visitors and logged-in users.

---

## 5. Routing & Role-Based Access Control (RBAC)
The frontend utilizes a custom `<ProtectedRoute />` wrapper in `AppRouter.tsx` to enforce strict access control based on the user's role:

- **Public Routes:** Home, About, Services, Products, Courses, Career, Blog, Contact, Login, Register.
- **Student/Applicant Routes:** `/dashboard` (Dashboard Index, Profile, Course tracking), `/apply/:jobId`.
- **Admin Routes:** `/admin/*` (Comprehensive dashboard for managing Users, Courses, Jobs, Blogs, Services, Analytics, and System Settings).

---

## 6. Security Posture
The application has recently undergone a security audit resulting in several hard-line improvements:
- **Authentication:** JWTs are no longer stored in `localStorage`, but rather in secure, HttpOnly, SameSite cookies.
- **Access Control:** Critical endpoints (like `/api/enroll`) have server-side verification to prevent IDOR (Insecure Direct Object Reference) and authorization bypasses (e.g., verifying price before granting free enrollment).
- **Data Sanitization:** A defense-in-depth strategy is applied using regex on the backend and DOMPurify on the frontend to prevent XSS.

## 7. Next Steps for Project Evolution
1. **Workspace Migration:** Convert the project into a proper NPM or Yarn Workspace to simplify dependency management and cross-project scripting.
2. **Form Management:** Refactor heavy forms (like Contact and Login) to utilize `react-hook-form` and `zod` for strict client-side validation.
3. **Error Handling:** Implement a global error-handling middleware on the Express backend to DRY (Don't Repeat Yourself) the controller logic.
4. **Secrets Management:** Ensure all production secrets (like `JWT_SECRET`) are robustly generated and managed securely via environment variables on the hosting platform (Vercel/Render).
