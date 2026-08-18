import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ErrorBoundary from '../../components/common/ErrorBoundary';

// Layout Components
import MainLayout from './MainLayout';
import AdminLayout from './AdminLayout';

// Public Pages
import HomePage from '../../pages/HomePage';
import AboutPage from '../../pages/AboutPage';
import ServicesPage from '../../pages/ServicesPage';
import ProductsPage from '../../pages/ProductsPage';
import CoursesPage from '../../pages/CoursesPage';
// import CourseDetailPage from '../../pages/CourseDetailPage';
import CareerPage from '../../pages/CareerPage';
// import JobDetailPage from '../../pages/JobDetailPage';
import ContactPage from '../../pages/ContactPage';
import BlogPage from '../../pages/BlogPage';
import BlogDetailPage from '../../pages/BlogDetailPage';
import LoginPage from '../../pages/LoginPage';
import RegisterPage from '../../pages/RegisterPage';
import TermsPage from '../../pages/TermsPage';
import PrivacyPage from '../../pages/PrivacyPage';

// Protected Pages
import StudentDashboard from '../../pages/StudentDashboard';
import ProfilePage from '../../pages/ProfilePage';

// Admin Pages
import AdminDashboard from '../../pages/admin/AdminDashboard';
import AdminCourses from '../../pages/admin/AdminCourses';
import AdminJobs from '../../pages/admin/AdminJobs';
import AdminJobApplications from '../../pages/admin/AdminJobApplications';
import AdminServices from '../../pages/admin/AdminServices';
import AdminContact from '../../pages/admin/AdminContact';
import AdminBlog from '../../pages/admin/AdminBlog';
import AdminUsers from '../../pages/admin/AdminUsers';
import AdminAnalytics from '../../pages/admin/AdminAnalytics';
import AdminSettings from '../../pages/admin/AdminSettings';
import AdminProducts from '../../pages/admin/AdminProducts';
import AdminTestimonials from '../../pages/admin/AdminTestimonials';
import AdminCertificates from '../../pages/admin/AdminCertificates';
import AdminLearningPaths from '../../pages/admin/AdminLearningPaths';
import ApplyJob from '../../pages/ApplyJob';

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

export default function AppRouter() {
  return (
    <Router>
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
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-6xl font-bold text-primary-600 mb-4">404</h1>
                <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">Page not found</p>
                <a href="/" className="px-4 py-2 bg-primary-600 text-white rounded">Go Home</a>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}
