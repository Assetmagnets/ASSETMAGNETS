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
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  Phone,
  Building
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
        company: formData.company || undefined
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

         <div className="w-full max-w-xl space-y-8 mt-12 lg:mt-0">
            <div className="text-left animate-fade-in-up">
              <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-2">
                Join ASSETMAGNETS
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                Create your account and start your AI journey.
              </p>
            </div>

            {/* Role Selection */}
            <div className="animate-fade-in-up animation-delay-200">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                I want to join as a...
              </label>
              <div className="grid grid-cols-2 gap-3">
                {roleOptions.map((option) => {
                  const IconComponent = option.icon;
                  return (
                    <button
                      type="button"
                      key={option.value}
                      onClick={() => handleRoleSelect(option.value)}
                      className={`p-4 rounded-xl border transition-all duration-300 text-left flex flex-col items-center justify-center space-y-2 ${formData.role === option.value
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20 shadow-sm'
                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                    >
                      <IconComponent className={`w-6 h-6 ${formData.role === option.value ? 'text-orange-600' : 'text-gray-400'}`} />
                      <span className={`text-sm font-medium ${formData.role === option.value ? 'text-orange-700 dark:text-orange-400' : 'text-gray-600 dark:text-gray-300'}`}>
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in-up animation-delay-400">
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

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none"
                      placeholder="Your full name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Email Address *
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
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
              </div>

              {formData.role === 'applicant' && (
                <div className="grid md:grid-cols-2 gap-5 animate-fade-in-up">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Phone Number
                    </label>
                    <div className="relative group">
                      <Phone className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Company / Organization
                    </label>
                    <div className="relative group">
                      <Building className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                      <input
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleInputChange}
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none"
                        placeholder="Your company name"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Password *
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
                      placeholder="Create a password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {formData.password && (
                    <div className="mt-2 animate-fade-in">
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                        <span>Password strength</span>
                        <span className={`font-medium ${passwordStrength <= 2 ? 'text-red-500' : passwordStrength <= 3 ? 'text-yellow-500' : 'text-green-500'}`}>
                          {getPasswordStrengthText()}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-500 ${getPasswordStrengthColor()}`}
                          style={{ width: `${(passwordStrength / 5) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Confirm Password *
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-11 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 dark:text-white transition-all duration-300 shadow-sm outline-none"
                      placeholder="Confirm password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors focus:outline-none"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {formData.confirmPassword && (
                    <div className="mt-2 flex items-center text-xs animate-fade-in">
                      {formData.password === formData.confirmPassword ? (
                        <div className="flex items-center text-green-500 font-medium">
                          <CheckCircle className="w-3.5 h-3.5 mr-1" />
                          Passwords match
                        </div>
                      ) : (
                        <div className="flex items-center text-red-500 font-medium">
                          <AlertCircle className="w-3.5 h-3.5 mr-1" />
                          Passwords don't match
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>



              <div className="flex items-start space-x-3 pt-2">
                <input
                  id="agreeToTerms"
                  name="agreeToTerms"
                  type="checkbox"
                  checked={formData.agreeToTerms}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded mt-0.5 cursor-pointer transition-colors"
                />
                <label htmlFor="agreeToTerms" className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                  I agree to the{' '}
                  <Link to="/terms" className="font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 transition-colors">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 transition-colors">
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <Button
                type="submit"
                disabled={isLoading || !formData.agreeToTerms}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-lg shadow-orange-600/30 hover:shadow-orange-600/40 transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center text-sm font-bold tracking-wide mt-4"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <UserPlus className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800 animate-fade-in-up animation-delay-600">
               <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                 Already have an account?{' '}
                 <Link
                   to={`/login?role=${formData.role}`}
                   className="font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 transition-colors"
                 >
                   Sign in here
                 </Link>
               </p>
            </div>
         </div>
      </div>

      {/* Right Side - Visuals & Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-orange-600 to-orange-900 overflow-hidden">
         {/* Background graphics */}
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80')] opacity-20 bg-cover bg-center mix-blend-overlay"></div>
         
         <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-orange-600/80 to-amber-900/90 z-10"></div>
         
         {/* Floating Elements */}
         <div className="absolute top-20 right-10 w-32 h-32 bg-white rounded-full opacity-10 animate-float z-20 blur-xl"></div>
         <div className="absolute bottom-40 left-20 w-48 h-48 bg-amber-300 rounded-full opacity-10 animate-float animation-delay-200 z-20 blur-xl"></div>
         <div className="absolute top-1/2 right-1/3 w-24 h-24 bg-yellow-200 rounded-full opacity-20 animate-float animation-delay-400 z-20 blur-xl"></div>

         <div className="relative z-30 flex flex-col justify-between h-full p-16 text-white w-full items-end text-right">
            <div>
              <Link to="/" className="flex items-center space-x-3 group justify-end">
                <span className="text-2xl font-bold tracking-tight">ASSETMAGNETS</span>
                <img src="/Assetmagnet_logo.png" className="w-12 h-12 object-contain bg-white rounded-xl p-1 shadow-lg group-hover:scale-105 transition-transform" alt="Logo" />
              </Link>
            </div>
            
            <div className="max-w-md ml-auto">
              <h1 className="text-4xl font-extrabold mb-6 leading-tight">
                Empower Your <span className="text-amber-300">Future</span> Today
              </h1>
              <p className="text-lg text-orange-100 mb-8 leading-relaxed">
                Whether you're looking to master AI through our expert-led courses or seeking your next career opportunity, you're in the right place.
              </p>
              
              <div className="space-y-6">
                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 hover:bg-white/20 transition-colors">
                  <div className="flex items-center justify-end space-x-3 text-orange-50 mb-2">
                    <h3 className="font-semibold text-lg text-white">Expert Learning</h3>
                    <div className="p-2 bg-white/20 rounded-lg text-white"><GraduationCap size={20} /></div>
                  </div>
                  <p className="text-sm text-orange-100">Learn from industry experts with hands-on, practical projects.</p>
                </div>

                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 hover:bg-white/20 transition-colors">
                  <div className="flex items-center justify-end space-x-3 text-orange-50 mb-2">
                    <h3 className="font-semibold text-lg text-white">Career Growth</h3>
                    <div className="p-2 bg-white/20 rounded-lg text-white"><UserCheck size={20} /></div>
                  </div>
                  <p className="text-sm text-orange-100">Access exclusive job opportunities and professional guidance.</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-end space-x-4 text-sm text-orange-200">
               <Link to="/contact" className="hover:text-white transition-colors">Contact Support</Link>
               <span>•</span>
               <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
            </div>
         </div>
      </div>

    </div>
  );
}
