# ASSETMAGNETS — System Architecture & Design Specification (v2.4)
> **Document Status:** Active / Production Baseline  
> **Author & Reviewer:** Senior Engineering Mentor & Principal Architect  
> **Target Audience:** Engineering Team, Tech Leads, Product Managers, Full-Stack Contributors  
> **Last Evaluated:** Current Engineering Sprint  

---

## 1. Mentor's Executive Overview & Scorecard

Welcome to the definitive system architecture and design document for **ASSETMAGNETS**. As your technical mentor, I have conducted an exhaustive inspection of the entire codebase across the React 19 frontend, the Node.js/Express serverless backend, the Prisma relational database, the LangGraph AI agent, and the Vercel edge deployment pipeline.

ASSETMAGNETS is an ambitious, multi-faceted platform combining an **AI Solutions & Consulting Showcase**, a full **Learning Management System (LMS)**, a **Recruitment & Job Board**, an **Agentic AI Chatbot**, and an **Enterprise Admin Control Suite**.

### 1.1 Architectural Maturity Scorecard

| Architectural Pillar | Grade | Status | Mentor Assessment |
| :--- | :---: | :---: | :--- |
| **Visual Design & Design System** | **A-** | Strong | Cohesive futuristic dark/amber branding, glassmorphism, responsive Tailwind layouts, and polished animations (Framer Motion + GSAP). |
| **Relational Data Modeling** | **A** | Excellent | Pristine Prisma schema with 18 entities, explicit cascades, UUID primary keys, and clear foreign key relationships. |
| **AI Agent Integration** | **A** | Advanced | Modern LangChain + LangGraph stateful agent supporting streaming SSE, vector store retrieval, and DB-persisted session memory. |
| **Security Posture** | **B+** | Good | Helmet CSP, Anti-CSRF Origin guard, granular rate limiting, HttpOnly SameSite JWT cookies, and Zod input validation. |
| **Backend Code Organization** | **C+** | Needs Work | `server.js` has grown into a 2,046-line monolithic file containing redundant routes and controllers alongside `routes/`. |
| **Frontend State & Data Fetching** | **B-** | Moderate | Fragmented HTTP clients (`apiClient.ts` vs legacy `httpClient.ts`); lack of a server-cache library (e.g., TanStack Query). |
| **Monorepo & Build Pipeline** | **B** | Functional | Operational build script (`scripts/build.cjs`), but lacks native npm/pnpm workspaces, resulting in duplicate dependencies. |

---

## 2. High-Level System Architecture & Topology

The application operates as a unified full-stack monorepo designed for serverless deployment on **Vercel** with a managed PostgreSQL database on **Neon**.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Browser & PWA)"]
        UI["React 19 + Vite 7 SPA"]
        CTX["Contexts: AuthContext & AppContext"]
        AXIOS["Axios apiClient (HttpOnly Cookie Auth)"]
        UI --> CTX --> AXIOS
    end

    subgraph EdgeRouting ["Vercel Edge & Serverless Gateway"]
        STATIC["Vercel Static Edge CDN (/dist)"]
        LAMBDA["Vercel Serverless Function (api/[...catchall].js)"]
    end

    subgraph ServerLayer ["Backend Express Gateway (Node.js)"]
        SEC["Security & Anti-CSRF Middleware"]
        CACHE["RAM Cache Engine (5-min TTL)"]
        ROUTERS["Modular Routers & API Controllers"]
        AGENT["LangGraph Stateful AI Agent"]
        
        SEC --> CACHE --> ROUTERS
        ROUTERS --> AGENT
    end

    subgraph ExternalServices ["External Infrastructure & Cloud Services"]
        NEON[("Neon Serverless PostgreSQL\n(Prisma ORM 5.22)")]
        GROQ["Groq / OpenAI LLM API"]
        CLOUDINARY["Cloudinary Media Storage"]
        RAZORPAY["Razorpay Payment Gateway"]
        NODEMAILER["SMTP / Nodemailer Service"]
    end

    UI -->|Static Asset Requests| STATIC
    AXIOS -->|API Requests /api/*| LAMBDA
    LAMBDA -->|Mount Express Instance| SEC
    ROUTERS -->|Relational Queries| NEON
    ROUTERS -->|File Uploads| CLOUDINARY
    ROUTERS -->|Checkout Sessions| RAZORPAY
    ROUTERS -->|Email Triggers| NODEMAILER
    AGENT -->|Chat Completions| GROQ
    AGENT -->|Session Persistence| NEON
```

### 2.1 Workspace Directory Structure & Domain Boundaries

```text
e:\ASSETMAGNETS\
├── api/                           # Vercel Serverless Function entry point
│   ├── [...catchall].js           # Dynamic catch-all router for Express app
│   ├── db-test.js                 # Serverless database connectivity probe
│   └── index.js                   # Minimal serverless export
├── client/                        # Frontend Single Page Application (SPA)
│   ├── public/                    # Favicons, manifests, static icons
│   ├── src/
│   │   ├── api/                   # Legacy API contracts
│   │   ├── assets/                # Local brand media (landing_video.mp4, badges)
│   │   ├── components/            # Reusable UI component library
│   │   │   ├── admin/             # Backoffice administrative widgets
│   │   │   ├── chatbot/           # LangGraph floating chat interface
│   │   │   ├── common/            # SEO (Helmet), ErrorBoundary
│   │   │   ├── courses/           # Course cards, brochure modal
│   │   │   ├── layout/            # AppRouter, Header, Footer, AdminLayout
│   │   │   └── ui/                # Atomic design primitives (Button, Card, Modal, etc.)
│   │   ├── context/               # Global state providers (AuthContext, AppContext)
│   │   ├── hooks/                 # Custom React hooks (useIntersectionObserver)
│   │   ├── pages/                 # Route-level views (Public, Dashboard, Admin)
│   │   ├── services/              # HTTP clients (apiClient.ts, authService.ts)
│   │   ├── styles/                # Chatbot & component-specific CSS
│   │   ├── types/                 # TypeScript interfaces and contracts
│   │   ├── App.tsx                # App root with provider nesting
│   │   ├── main.tsx               # DOM root mount
│   │   └── index.css              # Tailwind base, utilities & keyframe animations
│   ├── tailwind.config.js         # Tailwind typography, theme extensions
│   ├── tsconfig.json              # Client TypeScript compiler options
│   └── vite.config.ts             # Vite bundler config with localhost proxy
├── server/                        # Backend REST API & AI Service
│   ├── chatbot/                   # LangChain & LangGraph implementation
│   │   ├── middleware/            # Chat rate limiter & input sanitizer
│   │   ├── routes/                # langchain-chat.js (SSE & JSON endpoints)
│   │   └── services/              # vectorStore.js, embedding.js, agent.js
│   ├── config/                    # Prisma client singleton & env fallback
│   ├── controllers/               # Express route business logic
│   ├── middleware/                # authenticateUser.js, authorizeRole.js
│   ├── prisma/                    # schema.prisma (18 models) & migrations
│   ├── routes/                    # Domain Express routers (auth, courses, etc.)
│   ├── services/                  # emailService.js, etc.
│   ├── utils/                     # validation.js (Zod), cloudinary.js
│   └── server.js                  # Express setup, middleware, cache & core endpoints
├── scripts/                       # Build & deployment orchestration
│   └── build.cjs                  # Prisma generate, db push, client build, dist copy
├── PROJECT_OVERVIEW.md            # High-level feature summary
├── SECURITY.md                    # Vulnerability reporting protocol
├── SECURITY_AUDIT_REPORT.md       # Audit history & resolution logs
├── vercel.json                    # Vercel deployment rewrites and function configs
└── package.json                   # Root orchestration scripts and top-level deps
```

---

## 3. Frontend Design Architecture (`client/`)

### 3.1 Technology Stack & Decisions

- **Framework:** React 19.2 (`client/package.json`) paired with Vite 7.2.
- **Language:** TypeScript 5.9 for static type safety across components and contexts.
- **Styling Engine:** Tailwind CSS 3.4 with custom `@layer utilities` and class-based dark mode (`darkMode: 'class'`).
- **Motion & Dynamics:** Framer Motion 12.24 for gesture physics and scroll reveals, supplemented with GSAP 3.14 for complex timelines.
- **Icons:** Lucide React (`lucide-react`) for uniform SVG iconography.
- **Document Head & SEO:** `react-helmet-async` managing dynamic OpenGraph and JSON-LD schemas.

### 3.2 Design System & Design Tokens

The visual identity of ASSETMAGNETS communicates technological precision, trust, and high-velocity digital transformation.

#### Color Palette & Semantic Tokens

```text
Brand Accents:
  Primary High:   #f97316 (Tailwind Orange-500)
  Primary Deep:   #c2410c (Tailwind Orange-700)
  Secondary Gold: #f59e0b (Tailwind Amber-500)
  Secondary Pine: #10b981 (Tailwind Emerald-500)

Surface & Backgrounds:
  Light Canvas:   #f9fafb (Tailwind Gray-50)
  Light Surface:  #ffffff (White with Gray-200 border)
  Dark Canvas:    #030712 (Tailwind Gray-950)
  Dark Surface:   #111827 (Tailwind Gray-900 with Gray-800 border)
  Dark Overlay:   #1e293b (Slate-800 for floating cards and dropdowns)

Typography Hierarchy:
  Font Family:    'Inter', system-ui, -apple-system, sans-serif
  Feature Flags:  'cv02', 'cv03', 'cv04', 'cv11' (OpenType geometric legibility)
```

#### Elevation & Glassmorphism

The UI heavily leverages layered glassmorphism to highlight AI-driven modernity:
- **Default Card:** `bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm rounded-xl`
- **Glass Card:** `bg-white/10 dark:bg-black/10 backdrop-blur-md border-white/20 dark:border-white/10 shadow-lg rounded-xl`
- **Hero Video Scrim:** `bg-gradient-to-br from-black/60 via-transparent to-orange-900/20 mix-blend-overlay`

#### Micro-Interactions & Animation Keyframes (`index.css`)

```css
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 20px rgba(251, 146, 60, 0.3); }
  50% { box-shadow: 0 0 30px rgba(251, 146, 60, 0.6); }
}

@keyframes infiniteScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
```

### 3.3 Atomic UI Component Library (`client/src/components/ui/`)

The application enforces consistency through a set of foundational UI primitives:

1. **`Button` (`Button.tsx`):**
   - **Variants:** `primary` (orange-to-amber gradient with hover scale), `secondary` (emerald), `outline` (orange border with fill on hover), `ghost` (transparent).
   - **Sizes:** `sm` (px-3 py-1.5), `md` (px-6 py-3), `lg` (px-8 py-4).
   - **States:** Built-in animated SVG spinner for `loading={true}` and automatic `disabled` cursor suppression.

2. **`Card` (`Card.tsx`):**
   - Supports `hover` micro-elevation (`hover:scale-105 hover:shadow-xl cursor-pointer`).
   - Supports `glass` backdrop blur mode.

3. **`Input` & `Textarea` (`Input.tsx`, `Textarea.tsx`):**
   - Styled form controls with accessible focus rings (`focus:ring-2 focus:ring-orange-500`) and integrated error message labels.

4. **`Modal` (`Modal.tsx`):**
   - Accessible dialog backdrop with ESC key detection, portal rendering, and animated entry.

5. **`Skeleton` (`Skeleton.tsx`):**
   - Content placeholders (`SkeletonCard`, `SkeletonList`) with pulse animations for graceful loading states.

6. **`ThemeToggle` (`ThemeToggle.tsx`):**
   - Smooth light/dark switch storing user preference in `localStorage` with fallback to `prefers-color-scheme`.

---

## 4. Information Architecture & Navigation

The frontend employs a structured routing hierarchy split across public discovery, authenticated user spaces, and privileged administrative consoles.

```mermaid
graph TD
    Root["AppRouter (BrowserRouter)"]
    
    subgraph PublicRoutes ["Public Portal (MainLayout)"]
        Home["/ (HomePage)"]
        About["/about (AboutPage)"]
        Services["/services (ServicesPage)"]
        Products["/products (ProductsPage)"]
        Courses["/courses (CoursesPage)"]
        Career["/career (CareerPage)"]
        Blog["/blog & /blog/:slug (BlogPage)"]
        Contact["/contact (ContactPage)"]
        Legal["/terms & /privacy"]
    end

    subgraph AuthRoutes ["Authentication (PublicRoute Guard)"]
        Login["/login (LoginPage)"]
        Register["/register (RegisterPage)"]
    end

    subgraph ProtectedUser ["Student & Applicant Portal (ProtectedRoute)"]
        Apply["/apply/:jobId (ApplyJob)"]
        DashIndex["/dashboard (DashboardIndex Router)"]
        StudentDash["/dashboard (StudentDashboard)"]
        Profile["/dashboard/profile (ProfilePage)"]
    end

    subgraph ProtectedAdmin ["Enterprise Backoffice (AdminLayout)"]
        AdminHome["/admin (AdminDashboard)"]
        AdminCourses["/admin/courses (Course Management)"]
        AdminJobs["/admin/jobs & /admin/applications"]
        AdminContent["/admin/services, /products, /blog"]
        AdminOps["/admin/users, /settings, /analytics"]
        AdminCerts["/admin/certificates, /learning-paths"]
    end

    Root --> PublicRoutes
    Root --> AuthRoutes
    Root --> ProtectedUser
    Root --> ProtectedAdmin

    DashIndex -->|Role == 'STUDENT'| StudentDash
    DashIndex -->|Role == 'APPLICANT'| Profile
```

### 4.1 Role-Based Access Control (RBAC) Specification

The routing engine implements declarative permission boundaries via `ProtectedRoute` and `PublicRoute`:

| User Role | Default Landing Route | Accessible Route Domains | Restricted Routes |
| :--- | :--- | :--- | :--- |
| **Anonymous Visitor** | `/` (HomePage) | Public Portal, `/login`, `/register`, Floating Chatbot | `/dashboard/*`, `/admin/*`, `/apply/*` |
| **APPLICANT** | `/career` | Public Portal, `/apply/:jobId`, `/dashboard/profile` | `/admin/*`, `/dashboard` (LMS view) |
| **STUDENT** | `/dashboard` | Public Portal, `/dashboard` (Course Progress), `/dashboard/profile` | `/admin/*` |
| **ADMIN** | `/admin` | Unrestricted access across all public, student, and admin routes | None |

---

## 5. State Management & Data Architecture

The application adopts a hybrid client-state model separating authentication credentials from domain entity cache:

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser
    participant AC as AuthContext / apiClient
    participant API as Express API (/api)
    participant DB as Neon PostgreSQL (Prisma)

    Note over User, DB: Application Mount & Session Hydration
    User->>AC: Mount App (initAuth)
    AC->>API: GET /api/auth/me (withCredentials: true)
    alt Valid HttpOnly Cookie Session
        API->>DB: prisma.user.findUnique({ id })
        DB-->>API: User Record
        API-->>AC: 200 OK + { success: true, data: user }
        AC->>User: Set isAuthenticated = true, role = 'STUDENT'
    else Expired or Missing Cookie
        API-->>AC: 401 Unauthorized
        AC->>User: Set isAuthenticated = false, clear local cache
    end
```

### 5.1 Context State Providers

1. **`AuthContext.tsx` (`client/src/context/AuthContext.tsx`):**
   - Manages `{ user, isAuthenticated, isLoading }`.
   - On initial mount, automatically dispatches `GET /api/auth/me` with `withCredentials: true` to authenticate using the browser's HttpOnly session cookie.
   - Provides methods: `login()`, `register()`, `logout()`, `updateUser()`.
   - Enforces clean logout by calling `/api/auth/logout` on the server and wiping `localStorage.removeItem('user_data')`.

2. **`AppContext.tsx` (`client/src/context/AppContext.tsx`):**
   - Governed by a pure reducer function `appReducer(state, action)`.
   - Stores: `{ user, courses, jobs, notifications, theme, loading, error }`.
   - Handles theme synchronization between HTML root classes (`document.documentElement.classList`) and local storage.

### 5.2 Network Client Architecture & Interceptors

The primary API client is configured in `client/src/services/apiClient.ts`:
- **Axios Instance Configuration:**
  - `baseURL: '/api'` (mapped via Vite proxy during development and Vercel rewrites in production).
  - `timeout: 10000` (10-second safeguard).
  - `withCredentials: true` (ensures cross-site cookies are transmitted).
- **Response Interceptor Logic:**
  - Automatically captures `401 Unauthorized` responses and cleans session cache.
  - Safely extracts validation errors from Zod arrays (`resData.errors[0].message`).
  - Standardizes error messages for UI presentation.

---

## 6. Backend System Architecture & API Gateway (`server/`)

The backend is built with **Express 4.19** running within a serverless Node.js execution environment.

### 6.1 Serverless Lifecycle & Entry Points

1. **Local Development:** `server/server.js` listens on `PORT 5000` directly.
2. **Vercel Serverless Production:**
   - Client requests hitting `/api/*` are captured by `vercel.json` rewrites and routed to `api/[...catchall].js`.
   - `[...catchall].js` disables Vercel's default body parser so Express handles JSON/multipart streaming directly, prepends the `/api` prefix, dynamically imports `server/index.js`, and invokes the Express application instance as a serverless function.

### 6.2 High-Performance RAM Caching Engine

Because free-tier PostgreSQL databases on Neon experience cold starts (latency spikes of 1.5–3 seconds when resuming from idle), the backend implements an in-memory caching engine:

```javascript
// Whitelist of strictly public, idempotent GET endpoints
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
```

- **Mechanism:** Intercepts `res.json` for whitelisted routes and stores responses in `cacheStore = new Map()` with a 300-second (5-minute) TTL.
- **Cache Invalidation:** Any mutation request (`POST`, `PUT`, `DELETE`, `PATCH`) automatically triggers `cacheStore.clear()`, guaranteeing that updates made by admins or students reflect immediately.

### 6.3 Security Architecture & Hardened Middlewares

```mermaid
flowchart LR
    REQ["Incoming HTTP Request"]
    
    H["1. Helmet Security Headers (CSP, FrameAncestors)"]
    P["2. Permissions Policy (Geolocation, Mic)"]
    C["3. Anti-CSRF Origin Guard"]
    R["4. Granular Rate Limiters"]
    AUTH["5. JWT Cookie Authenticator"]
    ROLE["6. Role Authorization Guard"]
    CTRL["7. Controller Handler"]

    REQ --> H --> P --> C --> R --> AUTH --> ROLE --> CTRL
```

1. **Helmet Content Security Policy (`helmet`):**
   - Strictly forbids `unsafe-inline` styles.
   - Whitelists Razorpay scripts (`https://checkout.razorpay.com`) and image CDNs.
   - Prevents clickjacking attacks via `frameAncestors: ["'none'"]`.
2. **Anti-CSRF Origin & Referer Verification:**
   - Validates that non-GET mutation requests originate strictly from `assetmagnets.com`, approved subdomains, or configured localhost ports.
3. **Granular Rate Limiting (`express-rate-limit`):**
   - **Global API Limiter:** 100 requests / hour / IP.
   - **Contact Messages Limiter:** 5 submissions / hour / IP (thwarts spam bots).
   - **Job Applications Limiter:** 5 submissions / hour / IP.
   - **Chatbot Limiter:** 20 messages / 5 minutes / IP.
4. **Session Storage:**
   - JWT tokens are signed using `HS256` and stored in an `HttpOnly`, `SameSite=lax` (or `None` with `Secure` in production) cookie.

---

## 7. Intelligent Agent & Chatbot Architecture (`server/chatbot/`)

The platform includes a context-aware conversational agent built using **LangChain** and **LangGraph**.

```mermaid
sequenceDiagram
    autonumber
    actor User as Web Visitor / Student
    participant CW as ChatWidget.tsx
    participant RT as langchain-chat.js (/chat/stream)
    participant AG as LangGraph Agent (Groq / OpenAI)
    participant VS as VectorStore (Embeddings)
    participant DB as Neon DB (Prisma)

    User->>CW: Types "What AI services do you offer?"
    CW->>RT: POST /api/chat/stream { message, sessionId }
    RT->>DB: Upsert ChatSession (Visitor / User ID)
    RT->>VS: Search Similarity Chunks (Vector Store)
    VS-->>AG: Relevant Context Documents
    AG->>AG: Process Graph State & Tool Invocations
    loop SSE Token Stream
        AG-->>CW: data: {"token": "..."}
        CW->>User: Displays Real-time Typing Bubble
    end
    AG->>DB: Persist Assistant ChatMessage
    AG-->>CW: data: [DONE]
```

### 7.1 Key Chatbot Capabilities

- **Streaming & Non-Streaming Interfaces:** Provides both Server-Sent Events (`POST /api/chat/stream`) and standard JSON responses (`POST /api/chat`).
- **Persistent Conversation Memory:** Utilizes `prisma.chatSession.upsert` to link chat logs to anonymous browser session tokens or authenticated user accounts.
- **RAG Knowledge Base:** Searches against pre-computed embeddings stored in `server/data/vector_store.json`, providing instant answers regarding courses, curriculum, pricing, and company services.

---

## 8. Relational Data Model (Prisma ORM)

The database schema (`server/prisma/schema.prisma`) comprises **18 relational models** deployed on Neon PostgreSQL.

```mermaid
erDiagram
    User ||--o{ CourseEnrollment : "enrolls in"
    User ||--o{ Course : "instructs"
    User ||--o{ JobApplication : "submits"
    User ||--o{ Certificate : "receives"
    User ||--o{ CourseReview : "writes"
    User ||--o{ Notification : "receives"
    User ||--o{ ChatSession : "owns"

    Course ||--o{ CourseModule : "contains"
    CourseModule ||--o{ Lesson : "contains"
    Course ||--o{ CourseEnrollment : "has students"
    Course ||--o{ CourseReview : "receives"
    Course ||--o{ Certificate : "awards"
    Course ||--o{ BrochureLead : "captures"

    Job ||--o{ JobApplication : "receives"
    ChatSession ||--o{ ChatMessage : "contains"

    User {
        String id PK
        String email UK
        String name
        UserRole role
        String passwordHash
        String avatar
        Boolean isApproved
        DateTime createdAt
    }

    Course {
        String id PK
        String title
        String shortDescription
        Float price
        Float discountPrice
        CourseLevel level
        Boolean isPublished
        String brochureUrl
    }

    CourseEnrollment {
        String id PK
        String courseId FK
        String studentId FK
        Float progress
        String learningPath
        DateTime enrolledAt
    }

    Job {
        String id PK
        String title
        JobType type
        String location
        String experience
        Boolean isActive
    }

    JobApplication {
        String id PK
        String jobId FK
        String applicantId FK
        String resumeUrl
        ApplicationStatus status
    }

    BlogPost {
        String id PK
        String title
        String slug UK
        String content
        String author
        Boolean isPublished
    }

    Product {
        String id PK
        String name
        String tagline
        ProductStatus status
        Float price
    }

    Service {
        String id PK
        String title
        String shortDescription
        ServiceStatus status
    }

    ChatSession {
        String id PK
        String visitorId
        String userId FK
        DateTime createdAt
    }

    ChatMessage {
        String id PK
        String sessionId FK
        String role
        String content
        Json metadata
    }
```

---

## 9. Mentor's Technical Debt & Critical Finding Analysis

Every robust engineering project must confront its technical debt. Here are the **5 most critical architectural vulnerabilities** identified in the current codebase, along with exact diagnoses and remediation steps.

### Finding 1: Monolithic Bloat in `server/server.js` (2,046 Lines)
- **Problem:** `server/server.js` contains more than 2,000 lines of code. Although independent router files exist in `server/routes/`, dozens of raw endpoint handlers (e.g., courses, blogs, job applications, testimonials, admin operations) are implemented directly inside `server.js`.
- **Architectural Risk:** Violates the Single Responsibility Principle, impairs readability, complicates unit testing, and makes merge conflicts inevitable when multiple developers work on backend features.
- **Mentor Recommendation:** Extract all inline endpoints into their corresponding controller files under `server/controllers/` and mount them cleanly via `server/routes/`. `server.js` should only contain middleware configuration, plugin registration, and server initialization.

### Finding 2: Service Layer & HTTP Client Fragmentation
- **Problem:** There are multiple conflicting API integration files on the frontend:
  - `client/src/services/apiClient.ts` (Axios with `withCredentials: true`).
  - `client/src/services/httpClient.ts` (Fetch wrapper checking `localStorage.getItem('auth_token')`).
  - Redundant database files: `database.ts`, `databaseService.ts`, `databaseServicePrisma.ts`, `prismaService.ts`.
- **Architectural Risk:** Creates cognitive load for contributors, risks regression bugs when auth cookies are updated, and leads to inconsistent error handling.
- **Mentor Recommendation:** Deprecate `httpClient.ts` and consolidate all data operations into typed feature service modules powered exclusively by `apiClient.ts`.

### Finding 3: In-Memory Cache in a Serverless Environment
- **Problem:** In `server/server.js`, `cacheStore = new Map()` is held in process RAM. In a serverless architecture (like Vercel functions), each HTTP invocation may launch a fresh lambda container with an empty `Map()`. Furthermore, cache invalidation in one lambda instance does not invalidate the cache in sibling instances.
- **Architectural Risk:** Inconsistent cache states and diminished cache hit rates under varying load.
- **Mentor Recommendation:** Replace the in-process `Map()` with a serverless Redis store (such as **Upstash Redis** via HTTP REST) to achieve true distributed caching and cache-busting across all lambda instances.

### Finding 4: Client-Side Server State & Caching Absence
- **Problem:** Components fetch data directly inside `useEffect` hooks and manage manual loading/error states in local component variables (e.g., `HomePage.tsx` fetching testimonials, `Header.tsx` fetching navigation products).
- **Architectural Risk:** Causes unnecessary network re-fetches during route transitions, lacks automated revalidation on window focus, and requires boilerplate state management.
- **Mentor Recommendation:** Integrate **TanStack Query (React Query)** to handle automatic background refetching, client-side caching, and optimistic UI mutations.

### Finding 5: Monorepo Dependency Decoupling
- **Problem:** `package.json` exists at the root, in `client/`, and in `server/` without native workspace orchestration (`workspaces` array). Dependencies like `@prisma/client`, `zod`, and `uuid` are duplicated across directories.
- **Architectural Risk:** Mismatched dependency versions and complex build-time synchronization scripts.
- **Mentor Recommendation:** Upgrade the root `package.json` to configure **npm workspaces** (`workspaces: ["client", "server"]`), enabling unified dependency locking, shared TypeScript definitions, and simplified root commands.

---

## 10. Engineering Evolution Roadmap (Phased Plan)

```mermaid
gantt
    title ASSETMAGNETS Engineering Modernization Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Core Hardening
    Decompose server.js into controllers       :p1_1, 2026-12-01, 7d
    Consolidate apiClient & deprecate httpClient:p1_2, after p1_1, 5d
    Standardize Zod validation schemas         :p1_3, after p1_2, 4d
    section Phase 2: Performance & Caching
    Migrate RAM cache to Upstash Redis         :p2_1, 2026-12-18, 6d
    Adopt TanStack React Query on Frontend     :p2_2, after p2_1, 8d
    Add Course Video CDN Streaming pipeline    :p2_3, after p2_2, 6d
    section Phase 3: Monorepo & Enterprise Scale
    Configure NPM Workspaces & Shared Types    :p3_1, 2027-01-10, 6d
    Implement Automated CI/CD & Vitest Suite   :p3_2, after p3_1, 7d
```

### Sprint Action Checklist for Contributors

#### Phase 1: Architecture Hardening (Immediate Priority)
- [ ] Refactor `server/server.js` by extracting embedded routes into `server/routes/*.js`.
- [ ] Remove unused `client/src/services/httpClient.ts` and ensure all frontend calls pass through `apiClient.ts`.
- [ ] Unify error handling across Express controllers with a centralized error-handling middleware.

#### Phase 2: Serverless Optimization & UX Resilience (Medium Priority)
- [ ] Connect Upstash Redis to replace `cacheStore = new Map()` for robust edge caching.
- [ ] Install `@tanstack/react-query` in `client/` and migrate `CoursesPage`, `HomePage`, and `ProductsPage` fetching logic.
- [ ] Add toast notification system (e.g., `sonner` or `react-hot-toast`) for interactive feedback on form submissions.

#### Phase 3: Monorepo Unification & Testing (Long-Term Priority)
- [ ] Add `"workspaces": ["client", "server"]` to root `package.json`.
- [ ] Create a `shared/` package containing shared Zod schemas and TypeScript interfaces.
- [ ] Set up unit testing with Vitest for frontend components and Supertest for backend Express routes.

---

*This document serves as the architectural truth for ASSETMAGNETS. All upcoming feature additions and refactoring PRs must adhere to the design patterns and specifications defined herein.*
