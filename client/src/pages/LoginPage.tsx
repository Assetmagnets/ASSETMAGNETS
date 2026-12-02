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
    <div className="account-screen min-h-screen flex">
      {/* Left Side - Visuals & Branding (White-Primary Aesthetic) */}
      <div className="scene-panel hidden lg:flex lg:w-1/2 relative bg-warm-sand/40 text-charcoal overflow-hidden flex-col justify-between p-16 border-r border-warm-border">
         <div className="relative z-10 flex flex-col justify-between h-full w-full">
            <div>
              <Link to="/" className="inline-flex items-center space-x-3 group">
                <div className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-sm border border-warm-border flex items-center justify-center group-hover:scale-105 transition-transform">
                  <img src="/Assetmagnet_logo.png" className="w-full h-full object-contain" alt="Logo" />
                </div>
                <div className="flex flex-col">
                  <span className="font-heading font-extrabold text-xl tracking-tight text-charcoal leading-none">ASSETMAGNETS</span>
                  <span className="text-[10px] tracking-widest uppercase text-brand font-semibold mt-0.5">Design • Develop • Grow</span>
                </div>
              </Link>
            </div>
            
            <div className="max-w-md my-auto py-12">
              <h2 className="text-3xl lg:text-4xl font-heading font-extrabold text-charcoal mb-5 leading-tight tracking-tight">Your AssetMagnets account</h2>
              <p className="text-sm text-slateText mb-8 leading-relaxed font-sans">
                Manage your courses, view certificates, or return to the careers portal.
              </p>
              
            </div>
            
            <div className="flex items-center space-x-4 text-xs text-slateText">
               <span>© {new Date().getFullYear()} ASSETMAGNETS PVT LTD</span>
               <span>•</span>
               <Link to="/terms" className="hover:text-brand transition-colors">Terms</Link>
               <span>•</span>
               <Link to="/privacy" className="hover:text-brand transition-colors">Privacy</Link>
            </div>
         </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-16 relative overflow-y-auto">
         {/* Back to Home & Mobile Logo */}
         <div className="absolute top-6 left-6 sm:top-8 sm:left-8 flex flex-col space-y-3 z-10">
            <Link to="/" className="inline-flex items-center text-xs font-bold text-slateText hover:text-brand transition-colors group uppercase tracking-wider">
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5 group-hover:-translate-x-1 transition-transform" />
              Back to Home
            </Link>
            <div className="lg:hidden">
              <Link to="/" className="flex items-center space-x-2">
                <img src="/Assetmagnet_logo.png" className="w-8 h-8 object-contain" alt="Logo" />
                <span className="text-base font-heading font-extrabold text-charcoal">ASSETMAGNETS</span>
              </Link>
            </div>
         </div>

         <div className="account-panel w-full max-w-md space-y-7 mt-20 lg:mt-0 bg-white p-8 sm:p-10 rounded-2xl border border-warm-border shadow-sm">
            <div className="text-left">
              <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-charcoal tracking-tight mb-2">Sign in</h1>
              <p className="text-xs sm:text-sm text-slateText">
                Enter your registered credentials to sign in.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center space-x-3 p-3.5 bg-functional-error/10 border-l-4 border-functional-error rounded-r-lg text-functional-error text-xs font-medium">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1.5 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slateText group-focus-within:text-brand transition-colors" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-warm-bg border border-warm-border rounded-xl focus:bg-white focus:ring-2 focus:ring-brand/20 focus:border-brand text-charcoal transition-all text-sm outline-none"
                      placeholder="name@assetmagnets.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1.5 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slateText group-focus-within:text-brand transition-colors" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-10 pr-11 py-2.5 bg-warm-bg border border-warm-border rounded-xl focus:bg-white focus:ring-2 focus:ring-brand/20 focus:border-brand text-charcoal transition-all text-sm outline-none"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-slateText hover:text-charcoal transition-colors focus:outline-none"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-brand focus:ring-brand border-warm-border rounded cursor-pointer"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-slateText cursor-pointer">
                    Remember me
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => alert('Please contact info@assetmagnets.com to reset your credentials.')}
                  className="font-semibold text-brand hover:text-brand-600 transition-colors focus:outline-none"
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-brand hover:bg-brand-600 text-white rounded-xl shadow-sm transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center text-xs font-bold uppercase tracking-wider"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            {formData.role !== 'admin' && (
              <div className="pt-6 border-t border-warm-border">
                 <p className="text-center text-xs text-slateText">
                   Don't have an account yet?{' '}
                   <Link
                     to={`/register?role=${formData.role}`}
                     className="font-bold text-brand hover:text-brand-600 transition-colors"
                   >
                     Create Account
                   </Link>
                 </p>
                 
                 {/* Quick Role Options */}
                 <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link
                      to="/register?role=student"
                      className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl border border-warm-border hover:bg-warm-bg transition-colors group text-center"
                    >
                      <GraduationCap className="w-4 h-4 text-brand" />
                      <span className="text-xs font-medium text-charcoal">Join as Student</span>
                    </Link>
                    <Link
                      to="/register?role=applicant"
                      className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl border border-warm-border hover:bg-warm-bg transition-colors group text-center"
                    >
                      <UserCheck className="w-4 h-4 text-brand" />
                      <span className="text-xs font-medium text-charcoal">Job Seeker</span>
                    </Link>
                 </div>
              </div>
            )}
         </div>
      </div>
    </div>
  );
}
