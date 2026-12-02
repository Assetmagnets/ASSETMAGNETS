import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ErrorBoundary from '../../components/common/ErrorBoundary';

// Layout Components
import MainLayout from './MainLayout';
import AdminLayout from './AdminLayout';
import PageNavigation from './PageNavigation';
import PageHero from './PageHero';

import HomePage from '../../pages/HomePage';

const AboutPage = lazy(() => import('../../pages/AboutPage'));
const ServicesPage = lazy(() => import('../../pages/ServicesPage'));
const ProductsPage = lazy(() => import('../../pages/ProductsPage'));
const CoursesPage = lazy(() => import('../../pages/CoursesPage'));
const CareerPage = lazy(() => import('../../pages/CareerPage'));
const ContactPage = lazy(() => import('../../pages/ContactPage'));
const BlogPage = lazy(() => import('../../pages/BlogPage'));
const BlogDetailPage = lazy(() => import('../../pages/BlogDetailPage'));
const LoginPage = lazy(() => import('../../pages/LoginPage'));
const RegisterPage = lazy(() => import('../../pages/RegisterPage'));
const TermsPage = lazy(() => import('../../pages/TermsPage'));
const PrivacyPage = lazy(() => import('../../pages/PrivacyPage'));
const StudentDashboard = lazy(() => import('../../pages/StudentDashboard'));
const ProfilePage = lazy(() => import('../../pages/ProfilePage'));
const ApplyJob = lazy(() => import('../../pages/ApplyJob'));

const AdminDashboard = lazy(() => import('../../pages/admin/AdminDashboard'));
const AdminCourses = lazy(() => import('../../pages/admin/AdminCourses'));
const AdminJobs = lazy(() => import('../../pages/admin/AdminJobs'));
const AdminJobApplications = lazy(() => import('../../pages/admin/AdminJobApplications'));
const AdminServices = lazy(() => import('../../pages/admin/AdminServices'));
const AdminContact = lazy(() => import('../../pages/admin/AdminContact'));
const AdminBlog = lazy(() => import('../../pages/admin/AdminBlog'));
const AdminUsers = lazy(() => import('../../pages/admin/AdminUsers'));
const AdminAnalytics = lazy(() => import('../../pages/admin/AdminAnalytics'));
const AdminSettings = lazy(() => import('../../pages/admin/AdminSettings'));
const AdminProducts = lazy(() => import('../../pages/admin/AdminProducts'));
const AdminTestimonials = lazy(() => import('../../pages/admin/AdminTestimonials'));
const AdminCertificates = lazy(() => import('../../pages/admin/AdminCertificates'));
const AdminLearningPaths = lazy(() => import('../../pages/admin/AdminLearningPaths'));

// --- PROTECTED ROUTE (Unchanged) ---
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string[];
}

function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user && !requiredRole.includes(user.role)) {
    return <Navigate to="/" replace />; // Redirect unauthorized roles to Home
  }

  return <>{children}</>;
}

// --- DASHBOARD INDEX ROUTE ---
function DashboardIndex() {
  const { user } = useAuth();
  if (user?.role === 'APPLICANT') {
    return <Navigate to="/dashboard/profile" replace />;
  }
  return <StudentDashboard />;
}

// --- PUBLIC ROUTE (FIXED LOGIC) ---
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    // 1. FIX: Redirect based on Role
    switch (user.role) {
      case 'ADMIN':
        return <Navigate to="/admin" replace />;

      case 'APPLICANT':
        // Applicants go to Career page to find jobs
        return <Navigate to="/career" replace />;

      case 'STUDENT':
        // 2. FIX: Students go to Dashboard (not /courses)
        return <Navigate to="/dashboard" replace />;

      default:
        return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <>
      <PageNavigation />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="services" element={
            <ErrorBoundary>
              <ServicesPage />
            </ErrorBoundary>
          } />
          <Route path="products" element={<ProductsPage />} />
          <Route path="courses" element={<CoursesPage />} />
          {/* <Route path="courses/:id" element={<CourseDetailPage />} /> */}
          <Route path="career" element={<CareerPage />} />
          {/* <Route path="career/:id" element={<JobDetailPage />} /> */}
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:slug" element={<BlogDetailPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="privacy" element={<PrivacyPage />} />

          {/* Job Application - Protected for Applicants & Students */}
          <Route
            path="apply/:jobId"
            element={
              <ProtectedRoute requiredRole={['APPLICANT', 'STUDENT']}>
                <ApplyJob />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Auth Routes */}
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

        {/* 3. FIX: Student/User Dashboard 
           Restricted to Students and Applicants (if they share profile page)
        */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole={['STUDENT', 'APPLICANT']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard Index handles role specific components */}
          <Route index element={<DashboardIndex />} />

          {/* Both can see Profile */}
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole={['ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="certificates" element={<AdminCertificates />} />
          <Route path="learning-paths" element={<AdminLearningPaths />} />
          <Route path="jobs" element={<AdminJobs />} />
          <Route path="applications" element={<AdminJobApplications />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="blog" element={<AdminBlog />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="contact" element={<AdminContact />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="testimonials" element={<AdminTestimonials />} />
        </Route>

        {/* 404 Route */}
        <Route
          path="*"
          element={
            <main>
              <PageHero
                label="404"
                title="This page couldn’t be found."
                description="The link may have changed or the page may have moved."
                scene="studio"
                size="compact"
                actions={<Link to="/" className="btn-primary">Back to home</Link>}
              />
            </main>
          }
        />
      </Routes>
    </>
  );
}

export default function AppRouter() {
  return (
    <Router>
      <ErrorBoundary>
        <Suspense fallback={<p className="site-page-loading" role="status">Loading page…</p>}>
          <AppRoutes />
        </Suspense>
      </ErrorBoundary>
    </Router>
  );
}
