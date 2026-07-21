import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserCheck,
  GraduationCap,
  Shield,
  ArrowRight,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import { Button, Card, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: searchParams.get('role') || 'student' // Get role from URL params
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const roleOptions = [
    {
      value: 'student',
      label: 'Student/Learner',
      description: 'Access courses and learning materials',
      icon: GraduationCap,
      color: 'from-blue-500 to-blue-600'
    },
    {
      value: 'applicant',
      label: 'Job Candidate',
      description: 'Apply for positions and track applications',
      icon: UserCheck,
      color: 'from-green-500 to-green-600'
    },
    {
      value: 'admin',
      label: 'Administrator',
      description: 'Manage platform and users',
      icon: Shield,
      color: 'from-orange-500 to-orange-600'
    }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleRoleSelect = (role: string) => {
    setFormData({ ...formData, role });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { user } = await login(formData.email, formData.password);

      // Redirect based on actual user role from authentication
      // Redirect based on specific role
      switch (user.role) {
        case 'ADMIN':
          navigate('/admin');
          break;
        case 'APPLICANT':
          navigate('/career');
          break;
        case 'STUDENT':
          navigate('/courses');
          break;
        default:
          navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
      {/* Left Side - Visuals & Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-orange-600 to-orange-900 overflow-hidden">
         {/* Background graphics */}
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550439062-609e1531270e?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80')] opacity-20 bg-cover bg-center mix-blend-overlay"></div>
         
         <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-orange-600/80 to-amber-900/90 z-10"></div>
         
         {/* Floating Elements */}
         <div className="absolute top-20 left-10 w-32 h-32 bg-white rounded-full opacity-10 animate-float z-20 blur-xl"></div>
         <div className="absolute bottom-40 right-20 w-48 h-48 bg-amber-300 rounded-full opacity-10 animate-float animation-delay-200 z-20 blur-xl"></div>
         <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-yellow-200 rounded-full opacity-20 animate-float animation-delay-400 z-20 blur-xl"></div>

         <div className="relative z-30 flex flex-col justify-between h-full p-16 text-white w-full">
            <div>
              <Link to="/" className="flex items-center space-x-3 group">
                <img src="/Assetmagnet_logo.png" className="w-12 h-12 object-contain bg-white rounded-xl p-1 shadow-lg group-hover:scale-105 transition-transform" alt="Logo" />
                <span className="text-2xl font-bold tracking-tight">ASSETMAGNETS</span>
              </Link>
            </div>
            
            <div className="max-w-md">
              <h1 className="text-4xl font-extrabold mb-6 leading-tight">
                Unlock Your Potential with Premium Learning
              </h1>
              <p className="text-lg text-orange-100 mb-8 leading-relaxed">
                Join thousands of students and professionals advancing their careers through our industry-leading courses and resources.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-orange-50">
                  <div className="p-2 bg-white/10 rounded-lg"><GraduationCap size={20} /></div>
                  <span>Access world-class curriculum</span>
                </div>
                <div className="flex items-center space-x-3 text-orange-50">
                  <div className="p-2 bg-white/10 rounded-lg"><UserCheck size={20} /></div>
                  <span>Connect with top recruiters</span>
                </div>
                <div className="flex items-center space-x-3 text-orange-50">
                  <div className="p-2 bg-white/10 rounded-lg"><Shield size={20} /></div>
                  <span>Secure & verifiable certificates</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-orange-200">
               <span>© {new Date().getFullYear()} ASSETMAGNETS</span>
               <span>•</span>
               <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
               <span>•</span>
               <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            </div>
         </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 relative overflow-y-auto">
         {/* Back to Home & Mobile Logo */}
         <div className="absolute top-8 left-8 flex flex-col space-y-4 z-10">
            <Link to="/" className="flex items-center text-sm font-medium text-gray-500 hover:text-orange-600 transition-colors group">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to Home
            </Link>
            <div className="lg:hidden">
              <Link to="/" className="flex items-center space-x-2">
                <img src="/Assetmagnet_logo.png" className="w-10 h-10 object-contain" alt="Logo" />
                <span className="text-xl font-bold text-gray-900 dark:text-white">ASSETMAGNETS</span>
              </Link>
            </div>
         </div>

         <div className="w-full max-w-md space-y-8 mt-12 lg:mt-0">
            <div className="text-left animate-fade-in-up">
              <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-2">
                Welcome back
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                Please enter your details to sign in.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in-up animation-delay-200">
              {error && (
                <div className="flex items-center space-x-3 p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-r-lg animate-fade-in">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span className="text-red-700 dark:text-red-400 text-sm font-medium">{error}</span>
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-11 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded cursor-pointer transition-colors"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                    Remember for 30 days
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => alert('Forgot password feature coming soon!')}
                  className="text-sm font-medium text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 transition-colors focus:outline-none"
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-lg shadow-orange-600/30 hover:shadow-orange-600/40 transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center text-sm font-bold tracking-wide"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Signing in...
                  </>
                ) : (
                  'Sign In to Dashboard'
                )}
              </Button>
            </form>

            {formData.role !== 'admin' && (
              <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800 animate-fade-in-up animation-delay-400">
                 <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                   Don't have an account?{' '}
                   <Link
                     to={`/register?role=${formData.role}`}
                     className="font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 transition-colors"
                   >
                     Create an account
                   </Link>
                 </p>
                 
                 {/* Quick Role Options */}
                 <div className="mt-8 grid grid-cols-2 gap-3">
                    <Link
                      to="/register?role=student"
                      className="flex items-center justify-center space-x-2 py-3 px-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                    >
                      <GraduationCap className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Join as Student</span>
                    </Link>
                    <Link
                      to="/register?role=applicant"
                      className="flex items-center justify-center space-x-2 py-3 px-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                    >
                      <UserCheck className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Join as Job Seeker</span>
                    </Link>
                 </div>
              </div>
            )}
         </div>
      </div>
    </div>
  );
}
