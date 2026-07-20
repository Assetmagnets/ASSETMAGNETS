import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Clock,
  Users,
  Star,
  TrendingUp,
  Brain,
  Code,
  Database,
  Eye,
  MessageSquare,
  ArrowRight,
  CheckCircle,
  X, // Added X icon for the close button
  ArrowDown
} from 'lucide-react';
import { Card, Button } from '../components/ui';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/common/SEO';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';

/* =====================
    Course Interface 
===================== */
interface Course {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  thumbnail: string;
  price: number;
  discountPrice: number;
  duration: string;
  level: string;
  category: string;
  rating: number;
  enrollmentCount: number;
  isPublished: boolean;
  paymentUrl?: string;
}

export default function CoursesPage() {
  // --- EXISTING STATE ---
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [hoveredCourse, setHoveredCourse] = useState<string | null>(null);
  const { isAuthenticated, user } = useAuth();

  // --- NEW: ENROLLMENT STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetCourse, setTargetCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', company: '' });
  const [status, setStatus] = useState({ loading: false, msg: '', type: '' });
  const navigate = useNavigate();
  /* =====================
       FETCH FROM DATABASE
  ===================== */
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/courses`);
        const json = await res.json();
        const rawData = Array.isArray(json.data) ? json.data : [];
        const publishedCourses = rawData.filter((c: any) => c.isPublished !== false);
        setCourses(publishedCourses);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourses();
  }, []);

  /* =====================
       NEW: HANDLERS
  ===================== */
  // 1. Open the Modal
  const handleEnrollClick = (course: Course) => {
    // 1. Check if user is logged in using the context
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // 3. If logged in, open the modal and prepopulate data
    setTargetCourse(course);
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      company: user?.company || ''
    });
    setStatus({ loading: false, msg: '', type: '' });
    setIsModalOpen(true);
  };

  // 2. Handle Input Typing
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 3. Submit to Backend (Save to DB)
  const submitEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCourse) return;

    setStatus({ loading: true, msg: '', type: '' });

    try {
      const token = localStorage.getItem('auth_token');
      const price = targetCourse.discountPrice ? targetCourse.discountPrice : targetCourse.price;

      if (!price || price === 0) {
        // --- FREE COURSE ENROLLMENT ---
        const res = await fetch(`${API_BASE_URL}/api/enroll`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            company: formData.company,
            courseId: targetCourse.id
          })
        });

        const data = await res.json();
        if (!res.ok && !data.success) throw new Error(data.error || data.message || 'Enrollment failed');

        setStatus({ loading: false, msg: 'Enrollment Successful!', type: 'success' });
        setTimeout(() => {
          setIsModalOpen(false);
          setFormData({ name: '', email: '', phone: '', company: '' });
        }, 2000);
        return;
      }

      // --- PAID COURSE ENROLLMENT (RAZORPAY SDK) ---
      
      // 1. Load Razorpay Script dynamically
      const loadRazorpay = () => new Promise((resolve) => {
         const script = document.createElement('script');
         script.src = 'https://checkout.razorpay.com/v1/checkout.js';
         script.onload = () => resolve(true);
         script.onerror = () => resolve(false);
         document.body.appendChild(script);
      });
      
      const isLoaded = await loadRazorpay();
      if (!isLoaded) throw new Error('Razorpay SDK failed to load. Check your connection.');

      // 2. Create Order via Backend
      const orderRes = await fetch(`${API_BASE_URL}/api/payments/create-order`, {
         method: 'POST',
         credentials: 'include',
         headers: {
             'Content-Type': 'application/json'
         },
         body: JSON.stringify({ courseId: targetCourse.id })
      });
      
      const orderData = await orderRes.json();
      if (!orderData.success) throw new Error(orderData.message || 'Failed to create payment order');

      // 3. Open Checkout Popup
      const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_change_me',
          amount: orderData.order.amount,
          currency: orderData.order.currency,
          name: "ASSETMAGNETS",
          description: `Enroll in ${targetCourse.title}`,
          order_id: orderData.order.id,
          handler: async function (response: any) {
              try {
                  setStatus({ loading: true, msg: 'Verifying payment and enrolling...', type: 'info' });
                  
                  // 4. Verify Payment and Enroll
                  const verifyRes = await fetch(`${API_BASE_URL}/api/payments/verify`, {
                      method: 'POST',
                      credentials: 'include',
                      headers: {
                          'Content-Type': 'application/json'
                      },
                      body: JSON.stringify({
                          razorpay_order_id: response.razorpay_order_id,
                          razorpay_payment_id: response.razorpay_payment_id,
                          razorpay_signature: response.razorpay_signature,
                          courseId: targetCourse.id
                      })
                  });
                  
                  const verifyData = await verifyRes.json();
                  if (verifyData.success) {
                      setStatus({ loading: false, msg: 'Payment Successful! You are automatically enrolled.', type: 'success' });
                      setTimeout(() => { setIsModalOpen(false); }, 3000);
                  } else {
                      setStatus({ loading: false, msg: verifyData.message || 'Payment Verification Failed', type: 'error' });
                  }
              } catch (verifyErr: any) {
                  setStatus({ loading: false, msg: verifyErr.message || 'Verification Error', type: 'error' });
              }
          },
          prefill: {
              name: formData.name,
              email: formData.email,
              contact: formData.phone
          },
          theme: {
              color: "#ea580c"
          }
      };

      const rzp1 = new (window as any).Razorpay(options);
      rzp1.on('payment.failed', function (response: any) {
          setStatus({ loading: false, msg: response.error.description || 'Payment Failed', type: 'error' });
      });
      rzp1.open();
      
      setStatus({ loading: false, msg: 'Please complete the payment in the popup...', type: 'info' });

    } catch (error: any) {
      setStatus({ loading: false, msg: error.message, type: 'error' });
    }
  };

  /* =====================
       DYNAMIC HELPERS
  ===================== */
  const getCourseIcon = (category: string) => {
    const cat = category?.toLowerCase() || '';
    if (cat.includes('code') || cat.includes('development')) return Code;
    if (cat.includes('data')) return Database;
    if (cat.includes('vision')) return Eye;
    if (cat.includes('nlp') || cat.includes('language')) return MessageSquare;
    if (cat.includes('business') || cat.includes('strategy')) return TrendingUp;
    return Brain;
  };

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getGradient = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'from-orange-500 to-red-500';
      case 'intermediate': return 'from-orange-500 to-amber-500';
      case 'advanced': return 'from-amber-500 to-yellow-500';
      default: return 'from-orange-600 to-orange-400';
    }
  };

  const filteredCourses = selectedCategory === 'all'
    ? courses
    : courses.filter(course => course.level?.toLowerCase() === selectedCategory);

  const categories = [
    { id: 'all', name: 'All Courses', count: courses.length },
    { id: 'beginner', name: 'Beginner', count: courses.filter(c => c.level?.toLowerCase() === 'beginner').length },
    { id: 'intermediate', name: 'Intermediate', count: courses.filter(c => c.level?.toLowerCase() === 'intermediate').length },
    { id: 'advanced', name: 'Advanced', count: courses.filter(c => c.level?.toLowerCase() === 'advanced').length }
  ];

  const scrollToCourses = () => {
    const section = document.getElementById("courses-section");
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  /* =====================
     SEO SCHEMA GENERATION
  ===================== */
  const courseSchema = courses.map(course => ({
    "@context": "https://schema.org",
    "@type": "Course",
    "name": course.title,
    "description": course.shortDescription || course.description,
    "provider": {
      "@type": "Organization",
      "name": "ASSETMAGNETS",
      "sameAs": "https://assetmagnets.com"
    },
    "offers": {
      "@type": "Offer",
      "price": course.discountPrice || course.price,
      "priceCurrency": "INR"
    }
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SEO
        title="Courses"
        description="Master AI with expert-led courses from ASSETMAGNETS. Browse our catalog of Machine Learning, Data Science, and AI courses."
        jsonLd={courseSchema}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 py-24">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 to-amber-600/10"></div>
          {/* Animated floating elements */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-20 animate-float"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-amber-200 rounded-full opacity-30 animate-float animation-delay-200"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-yellow-200 rounded-full opacity-25 animate-float animation-delay-400"></div>
          <div className="absolute bottom-40 right-1/3 w-18 h-18 bg-orange-300 rounded-full opacity-20 animate-float animation-delay-600"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-800 text-sm font-medium mb-8 shadow-sm">
            <BookOpen className="w-4 h-4 mr-2" />
            Learn from Industry Experts
          </div>

          <div className="flex justify-center w-full mb-8">
            <img src="/Assetmagnet_logo.png" className="w-24 h-24 object-contain shadow-2xl animate-glow" alt="ASSETMAGNETS Logo" />
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Master AI with{' '} <br />
            <span className="bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent">
              Expert-Led Courses
            </span>
          </h1>

          <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-12">
            Transform your career with comprehensive AI courses designed by industry leaders.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              onClick={scrollToCourses} // Add this line
              size="lg"
              className="bg-gradient-to-r from-orange-600 to-orange-800 text-white hover:from-orange-700 hover:to-orange-900 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              Browse All Courses
              <ArrowDown className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-orange-600 to-orange-800 text-white shadow-lg scale-105'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-orange-50'
                  }`}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="py-16 bg-white dark:bg-gray-800" id="courses-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
              <p className="mt-4 text-gray-500">Loading courses...</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-gray-500">No courses found in this category.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((course) => {
                const IconComponent = getCourseIcon(course.category);
                const gradient = getGradient(course.level);

                return (
                  <div
                    key={course.id}
                    className="group"
                    onMouseEnter={() => setHoveredCourse(course.id)}
                    onMouseLeave={() => setHoveredCourse(null)}
                  >
                    <Card className="h-full bg-white dark:bg-gray-700 shadow-lg hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-500 border-0 flex flex-col relative overflow-hidden">
                      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>

                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-lg transition-transform duration-500 ${hoveredCourse === course.id ? 'rotate-6 scale-110' : ''}`}>
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-200">{Number(course.rating).toFixed(1)}</span>
                          </div>
                        </div>

                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-orange-600 transition-colors">
                          {course.title}
                        </h3>

                        <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-4">
                          {course.shortDescription || course.description}
                        </p>

                        <div className="flex items-center text-xs font-medium mb-4">
                          <span className={`px-2 py-1 rounded-full ${getLevelColor(course.level)}`}>
                            {course.level}
                          </span>
                          <span className="ml-3 text-gray-400">{course.category}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 py-4 border-t border-gray-100 dark:border-gray-600">
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="w-4 h-4 mr-2 text-orange-500" />
                            {course.duration}
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Users className="w-4 h-4 mr-2 text-orange-500" />
                            {course.enrollmentCount.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className="p-6 pt-0 mt-auto">
                        <div className="flex items-center justify-between">
                          <div>
                            {course.discountPrice ? (
                              <div className="flex flex-col">
                                <span className="text-2xl font-bold text-orange-600">₹{course.discountPrice}</span>
                                <span className="text-xs text-gray-400 line-through">₹{course.price}</span>
                              </div>
                            ) : (
                              <span className="text-2xl font-bold text-orange-600">₹{course.price}</span>
                            )}
                          </div>

                          {/* --- MODIFIED BUTTON START --- */}
                          {/* Using a standard button tag to ensure click events work perfectly */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation(); // Stops click from triggering card hover effects
                              handleEnrollClick(course);
                            }}
                            className="px-6 py-2 rounded-lg font-bold bg-gradient-to-r from-orange-600 to-orange-800 text-white shadow-md hover:shadow-xl transform active:scale-95 transition-all"
                          >
                            Enroll Now
                          </button>
                          {/* --- MODIFIED BUTTON END --- */}

                        </div>
                      </div>
                    </Card>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =====================
           POPUP MODAL FORM
      ===================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-300">

            {/* Modal Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white relative">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 transition"
              >
                <X size={20} />
              </button>
              <h2 className="text-2xl font-bold">Enroll in Course</h2>
              <p className="text-orange-100 text-sm mt-1">{targetCourse?.title}</p>
            </div>

            {/* Modal Form */}
            <div className="p-6">
              <form onSubmit={submitEnrollment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="Enter your email address"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="Enter your contact number"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company / Organization</label>
                  <input
                    type="text"
                    name="company"
                    required
                    value={formData.company}
                    onChange={handleFormChange}
                    placeholder="Enter your company or college name"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                  />
                </div>

                {/* Status Message */}
                {status.msg && (
                  <div className={`p-3 rounded-lg text-sm flex items-center ${status.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {status.type === 'success' && <CheckCircle className="w-4 h-4 mr-2" />}
                    {status.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status.loading}
                  className="w-full bg-gradient-to-r from-orange-600 to-orange-800 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transform active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {status.loading ? 'Processing...' : (
                    targetCourse && (targetCourse.discountPrice || targetCourse.price) 
                      ? `Pay ₹${targetCourse.discountPrice || targetCourse.price} & Enroll` 
                      : 'Enroll for Free'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
