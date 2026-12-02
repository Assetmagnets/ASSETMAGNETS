import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  UserPlus,
  GraduationCap,
  Shield,
  UserCheck,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  Phone,
  Building,
  MapPin,
  ChevronRight,
  Headset
} from 'lucide-react';
import { Button, Card } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import type { User as UserType } from '../types';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    company: '',
    location: '',
    role: searchParams.get('role') === 'admin' ? 'student' : (searchParams.get('role') || 'student'),
    agreeToTerms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const roleOptions = [
    {
      value: 'student',
      label: 'Student/Learner',
      description: 'Access courses and learning materials',
      icon: GraduationCap,
      color: 'from-blue-500 to-blue-600',
      features: ['Access to all courses', 'Progress tracking', 'Certificates', 'Community access']
    },
    {
      value: 'applicant',
      label: 'Job Candidate',
      description: 'Apply for positions and track applications',
      icon: UserCheck,
      color: 'from-green-500 to-green-600',
      features: ['Job applications', 'Resume builder', 'Interview prep', 'Career guidance']
    }
  ];


  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });

    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }

    setError('');
  };

  const handleRoleSelect = (role: string) => {
    setFormData({ ...formData, role });
    setError('');
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    if (!formData.agreeToTerms) {
      setError('Please agree to the terms and conditions');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      console.log('Starting registration...');

      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role as UserType['role'],
        phone: formData.phone || undefined,
        company: formData.company || undefined,
        location: formData.location || undefined
      });

      console.log('Registration successful, navigating to login...');

      // Clear form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        company: '',
        location: '',
        role: 'student',
        agreeToTerms: false
      });

      // Navigate to login page after successful registration
      navigate('/login');

    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return 'bg-red-500';
    if (passwordStrength <= 3) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 2) return 'Weak';
    if (passwordStrength <= 3) return 'Medium';
    return 'Strong';
  };

  return (
    <div className="account-screen min-h-screen flex">
      
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 lg:p-12 relative overflow-y-auto overflow-x-hidden scrollbar-hide">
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

          <div className="account-panel w-full max-w-xl space-y-6 mt-20 lg:mt-0 bg-white p-6 sm:p-8 rounded-2xl border border-warm-border shadow-sm">
            <div className="text-left mb-4">
              <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-charcoal tracking-tight mb-1.5">
                Create Your Account
              </h1>
              <p className="text-xs sm:text-sm text-slateText">
                Join ASSETMAGNETS to accelerate your engineering career and technical mastery.
              </p>
            </div>

            {/* Role Selection */}
            <div className="mb-4">
              <label className="block text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
                Select Your Account Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRoleSelect('student')}
                  className={`flex items-center justify-center space-x-2.5 p-3 rounded-xl transition-all duration-300 border ${formData.role === 'student' ? 'border-brand text-brand bg-brand-50/60 shadow-sm font-bold' : 'border-warm-border text-slateText hover:border-brand-200 hover:text-charcoal bg-warm-bg/50'}`}
                >
                  <GraduationCap className="w-4 h-4 text-brand" />
                  <span className="text-xs">Student / Learner</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSelect('applicant')}
                  className={`flex items-center justify-center space-x-2.5 p-3 rounded-xl transition-all duration-300 border ${formData.role === 'applicant' ? 'border-brand text-brand bg-brand-50/60 shadow-sm font-bold' : 'border-warm-border text-slateText hover:border-brand-200 hover:text-charcoal bg-warm-bg/50'}`}
                >
                  <Building className="w-4 h-4 text-brand" />
                  <span className="text-xs">Job Candidate</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in-up animation-delay-400">
              {error && (
                <div className="flex items-center space-x-3 p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-r-lg animate-fade-in">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span className="text-red-700 dark:text-red-400 text-sm font-medium">{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-center space-x-3 p-4 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 rounded-r-lg animate-fade-in">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-green-700 dark:text-green-400 text-sm font-medium">
                    Registration successful! Redirecting to login page...
                  </span>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none text-sm"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none text-sm"
                      placeholder="yourname@email.com"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 animate-fade-in-up">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Contact Number
                  </label>
                  <div className="relative group">
                    <Phone className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none text-sm"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Location
                  </label>
                  <div className="relative group">
                    <MapPin className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none text-sm"
                      placeholder="City, Country"
                    />
                  </div>
                </div>
              </div>

              {formData.role === 'applicant' && (
                <div className="animate-fade-in-up mt-4">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Previous Company / Organization <span className="text-gray-500 font-normal ml-1">(If none, enter N/A)</span>
                  </label>
                  <div className="relative group">
                    <Building className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none text-sm"
                      placeholder="E.g., Tech Corp or N/A"
                    />
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none text-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {formData.password && (
                    <div className="mt-2 flex items-center justify-between animate-fade-in">
                      <div className="w-3/4 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-500 ${getPasswordStrengthColor()}`}
                          style={{ width: `${(passwordStrength / 5) * 100}%` }}
                        ></div>
                      </div>
                      <span className={`text-xs font-bold ml-2 ${passwordStrength <= 2 ? 'text-red-500' : passwordStrength <= 3 ? 'text-yellow-500' : 'text-green-500'}`}>
                        {getPasswordStrengthText()}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none text-sm"
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  id="agreeToTerms"
                  name="agreeToTerms"
                  type="checkbox"
                  checked={formData.agreeToTerms}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500 cursor-pointer"
                />
                <label htmlFor="agreeToTerms" className="text-xs font-medium text-gray-600 dark:text-gray-400 cursor-pointer">
                  I agree to the <Link to="/terms" className="text-orange-500 hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-orange-500 hover:underline">Privacy Policy</Link>
                </label>
              </div>

              <Button
                type="submit"
                disabled={isLoading || !formData.agreeToTerms}
                className="w-full py-3 bg-brand hover:bg-brand-600 text-white rounded-xl shadow-sm transition-all flex items-center justify-center text-xs font-bold uppercase tracking-wider mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <UserPlus className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-4 text-center">
               <p className="text-xs text-slateText">
                 Already have an account?{' '}
                 <Link
                   to={`/login?role=${formData.role}`}
                   className="font-bold text-brand hover:text-brand-600 transition-colors"
                 >
                   Sign In
                 </Link>
               </p>
            </div>
         </div>
      </div>

      {/* Right Side - Visuals & Branding (White-Primary Aesthetic) */}
      <div className="scene-panel hidden lg:flex lg:w-1/2 relative flex-col overflow-hidden bg-warm-sand/40 text-charcoal border-l border-warm-border">
         <div className="relative z-10 flex-1 flex flex-col justify-between p-16 w-full">
            {/* Branding */}
            <div className="flex justify-end w-full">
              <Link to="/" className="inline-flex items-center space-x-3 group">
                <div className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-sm border border-warm-border flex items-center justify-center group-hover:scale-105 transition-transform">
                  <img src="/Assetmagnet_logo.png" className="w-full h-full object-contain" alt="Logo" />
                </div>
                <span className="font-heading font-extrabold text-lg tracking-tight text-charcoal">ASSETMAGNETS</span>
              </Link>
            </div>

            {/* Content */}
            <div className="max-w-md ml-auto my-auto py-10">
              <h2 className="font-heading text-4xl font-extrabold tracking-tight">Learn or apply with one account.</h2>
              <p className="text-sm text-slateText mt-4 mb-8 leading-relaxed">
                Choose a student account to enroll in courses, or an applicant account to apply for an open role.
              </p>
            </div>

            {/* Bottom Bar */}
            <div className="pt-6 border-t border-warm-border flex items-center justify-between text-xs text-slateText">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-brand" />
                <span>Verified Certificate System</span>
              </div>
              <div className="flex items-center space-x-2">
                <Lock className="w-4 h-4 text-brand" />
                <span>Enterprise Data Privacy</span>
              </div>
            </div>
         </div>
      </div>

    </div>
  );
}
