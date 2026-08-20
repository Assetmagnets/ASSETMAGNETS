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
import registerBg from '../assets/register-bg.jpg.png';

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
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
      
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 lg:p-12 relative overflow-y-auto overflow-x-hidden scrollbar-hide">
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

          <div className="w-full max-w-xl space-y-6 mt-10 lg:mt-0">
            <div className="text-center animate-fade-in-up mb-5">
              <h2 className="text-2xl lg:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-1">
                Join <span className="text-orange-500">ASSETMAGNETS</span>
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Create your account and start your AI journey.
              </p>
            </div>

            {/* Role Selection */}
            <div className="animate-fade-in-up animation-delay-200 mb-5">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRoleSelect('student')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300 border-2 ${formData.role === 'student' ? 'border-orange-500 text-orange-500 bg-white shadow-sm' : 'border-gray-100 text-gray-400 hover:border-gray-200 hover:text-gray-500 bg-white dark:bg-gray-800'}`}
                >
                  <GraduationCap className="w-5 h-5 mb-1.5" />
                  <span className="text-xs font-semibold">Student/Learner</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSelect('applicant')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300 border-2 ${formData.role === 'applicant' ? 'border-orange-500 text-orange-500 bg-white shadow-sm' : 'border-gray-100 text-gray-400 hover:border-gray-200 hover:text-gray-500 bg-white dark:bg-gray-800'}`}
                >
                  <Building className="w-5 h-5 mb-1.5" />
                  <span className="text-xs font-semibold">Job Candidate</span>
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
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-400 hover:from-orange-600 hover:to-orange-500 text-white rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center text-sm font-bold mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-3"></div>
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

            <div className="mt-4 text-center animate-fade-in-up">
               <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                 Already have an account?{' '}
                 <Link
                   to={`/login?role=${formData.role}`}
                   className="font-bold text-orange-500 hover:text-orange-600 transition-colors"
                 >
                   Sign in here
                 </Link>
               </p>
            </div>
         </div>
      </div>

      {/* Right Side - Visuals & Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col overflow-hidden bg-gray-950">
         {/* Background graphics with Instant Loading */}
         <img 
           src={registerBg} 
           alt="Students studying" 
           fetchPriority="high"
           className="absolute inset-0 w-full h-full object-cover"
         />
         
         <div className="absolute inset-0 bg-gradient-to-r from-orange-500/50 via-gray-900/80 to-gray-950 z-10 mix-blend-multiply"></div>
         <div className="absolute inset-0 bg-gradient-to-r from-orange-600/30 via-transparent to-gray-950/90 z-10"></div>
         
         <div className="relative z-20 flex-1 flex flex-col pt-12 pb-8 px-12 md:px-20 w-full">
            {/* Branding */}
            <div className="flex justify-end w-full mb-20">
              <Link to="/" className="flex items-center space-x-3 group">
                <span className="text-xl font-bold text-white tracking-wider">ASSETMAGNETS</span>
                <div className="bg-white p-1 rounded-lg">
                  <img src="/Assetmagnet_logo.png" className="w-6 h-6 object-contain" alt="Logo" />
                </div>
              </Link>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col justify-center items-end text-right w-full">
              <h1 className="text-4xl lg:text-5xl font-extrabold mb-4 text-white leading-tight tracking-tight">
                Empower Your <span className="text-orange-500">Future</span> Today
              </h1>
              <p className="text-sm text-gray-300 mb-10 leading-relaxed max-w-sm text-right">
                Whether you're looking to master AI through our expert-led courses or seeking your next career opportunity, you're in the right place.
              </p>
              
              <div className="space-y-4 w-full max-w-md ml-auto">
                {/* Card 1 */}
                <div className="bg-gray-800/60 backdrop-blur-md p-5 rounded-xl border border-gray-700/50 flex items-center justify-between hover:bg-gray-800/80 transition-all cursor-pointer">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-orange-700/80 rounded-full text-white">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-white text-base">Expert Learning</h3>
                      <p className="text-xs text-gray-400 mt-0.5">Learn from industry experts with hands-on,<br/>practical projects.</p>
                    </div>
                  </div>
                  <ChevronRight className="text-gray-500 w-5 h-5" />
                </div>

                {/* Card 2 */}
                <div className="bg-gray-800/60 backdrop-blur-md p-5 rounded-xl border border-gray-700/50 flex items-center justify-between hover:bg-gray-800/80 transition-all cursor-pointer">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-orange-700/80 rounded-full text-white">
                      <Building className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-white text-base">Career Growth</h3>
                      <p className="text-xs text-gray-400 mt-0.5">Access exclusive job opportunities and<br/>career guidance.</p>
                    </div>
                  </div>
                  <ChevronRight className="text-gray-500 w-5 h-5" />
                </div>
              </div>
            </div>
         </div>
         
         {/* Bottom Bar */}
         <div className="relative z-20 w-full bg-gray-950 py-5 px-8 flex items-center justify-center space-x-8 text-xs text-gray-400 font-medium border-t border-gray-800/50">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-gray-500" />
              <span>Trusted by thousands of learners</span>
            </div>
            <div className="w-px h-3 bg-gray-700"></div>
            <div className="flex items-center space-x-2">
              <Lock className="w-4 h-4 text-gray-500" />
              <span>Secure & Private</span>
            </div>
            <div className="w-px h-3 bg-gray-700"></div>
            <div className="flex items-center space-x-2">
              <Headset className="w-4 h-4 text-gray-500" />
              <span>24/7 Support</span>
            </div>
         </div>
      </div>

    </div>
  );
}
