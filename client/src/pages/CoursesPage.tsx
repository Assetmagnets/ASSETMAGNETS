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
  ArrowDown,
  AlertCircle,
  Download
} from 'lucide-react';
import BrochureModal from '../components/courses/BrochureModal';
import coursesHeroImg from '../assets/courses.png';
import landingVideo from '../assets/landing_video.mp4';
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
  brochureUrl?: string;
  brochureFilename?: string;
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
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isBrochureModalOpen, setIsBrochureModalOpen] = useState(false);
  const [targetCourse, setTargetCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', company: '' });
  const [status, setStatus] = useState({ loading: false, msg: '', type: '' });
  const navigate = useNavigate();
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const toggleDescription = (id: string) => {
    const newSet = new Set(expandedCourses);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedCourses(newSet);
  };

  /* =====================
       AUTO SCROLL TO COURSES
  ===================== */
  useEffect(() => {
    setTimeout(() => {
      const section = document.getElementById("courses-section");
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    }, 500);
  }, []);

  /* =====================
       FETCH FROM DATABASE
  ===================== */
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/courses`);
        const json = await res.json();
        // Handle both standardized { success, data } and raw array responses
        const rawData = Array.isArray(json) ? json : (Array.isArray(json.data) ? json.data : []);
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

  const handleBrochureClick = (course: Course) => {
    setTargetCourse(course);
    setIsBrochureModalOpen(true);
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
        key: orderData.key_id,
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
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <SEO
        title="Courses"
        description="Master AI with expert-led courses from ASSETMAGNETS. Browse our catalog of Machine Learning, Data Science, and AI courses."
        jsonLd={courseSchema}
      />

      {/* Hero Section - Always Dark for Premium Asset Presentation */}
      <section className="relative overflow-hidden lg:min-h-[calc(100vh-80px)] flex items-center bg-black border-b border-gray-800">
        
        {/* Constrained Background Image (Pushed to Right to prevent text overlap) */}
        <div 
          className="absolute inset-y-0 right-0 w-full lg:w-[60%] z-0"
          style={{ WebkitMaskImage: 'linear-gradient(to right, transparent, black 20%)', maskImage: 'linear-gradient(to right, transparent, black 20%)' }}
        >
          <img 
            src={coursesHeroImg} 
            alt="Students learning AI" 
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center lg:object-right opacity-80 lg:opacity-100" 
          />
        </div>

        {/* Background glow effects - rendered ON TOP of the image so it doesn't get cut off and create a seam */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[600px] lg:w-[800px] h-[600px] lg:h-[800px] bg-orange-600/10 rounded-full blur-[120px] lg:blur-[150px] pointer-events-none z-0"></div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 flex items-center">
          {/* Left Content */}
          <div className="w-full lg:w-[60%] text-left pt-4 lg:pt-0">
            {/* Badge */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 backdrop-blur-sm border border-orange-500/30 text-yellow-500 text-xs font-semibold mb-6 shadow-sm">
              <Star className="w-3.5 h-3.5 mr-2 fill-yellow-500 text-yellow-500" />
              Premium Learning Experience
            </div>
            
            {/* Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-extrabold text-white mb-6 leading-[1.15] tracking-tight">
              Explore. Learn. Master <span className="text-[#ea580c]">AI.</span><br/>
              <span className="text-[#ea580c]">Advance Your Career.</span>
            </h1>
            
            {/* Paragraph */}
            <p className="text-gray-300 text-base md:text-lg mb-10 max-w-[480px] leading-relaxed font-medium">
              Industry-focused, project-based courses designed to equip you with in-demand AI skills and real-world experience that get you hired.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <Button
                onClick={scrollToCourses}
                size="lg"
                className="bg-gradient-to-r from-[#ea580c] to-[#c2410c] text-white hover:from-[#c2410c] hover:to-[#9a3412] border-none shadow-[0_4px_14px_0_rgba(234,88,12,0.39)] hover:shadow-[0_6px_20px_rgba(234,88,12,0.23)] px-8 py-4 md:py-5 rounded-xl font-bold text-base transform hover:-translate-y-1 transition-all duration-300"
              >
                Explore Courses
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
            
            {/* Trusted by */}
            <div className="mt-10 border-t border-gray-800 pt-5 w-max">
               <p className="text-[11px] text-gray-500 font-bold tracking-wider uppercase">Trusted by learners from top companies</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-6 bg-white dark:bg-gray-900 sticky top-16 z-30 border-b border-gray-200 dark:border-gray-800 shadow-sm backdrop-blur-xl bg-opacity-90 dark:bg-opacity-90 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap sm:justify-center gap-3 snap-x scrollbar-hide hide-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`snap-center shrink-0 px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 whitespace-nowrap ${selectedCategory === cat.id
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/20 scale-105'
                  : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 hover:border-orange-200 dark:hover:border-orange-800'
                  }`}
              >
                {cat.name}
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs transition-colors ${selectedCategory === cat.id ? 'bg-white/20 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900" id="courses-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="text-center py-20 flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-orange-600"></div>
              <p className="mt-6 text-gray-500 font-medium">Loading courses...</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm max-w-2xl mx-auto">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No courses found</h3>
              <p className="text-gray-500 dark:text-gray-400">There are currently no courses in this category. Please check back later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((course) => {
                const IconComponent = getCourseIcon(course.category);
                const gradient = getGradient(course.level);

                return (
                  <Card
                    key={course.id}
                    className="group flex flex-col bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-lg hover:shadow-2xl hover:shadow-orange-500/10 hover:border-orange-500/30 transition-all duration-300"
                  >
                    {/* Course Image / Thumbnail */}
                    <div 
                      className="relative h-60 overflow-hidden bg-gray-100 dark:bg-gray-900 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (course.thumbnail) {
                          setZoomedImage(course.thumbnail.startsWith('http') || course.thumbnail.startsWith('data:') ? course.thumbnail : `${API_BASE_URL}${course.thumbnail}`);
                        }
                      }}
                    >
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail.startsWith('http') || course.thumbnail.startsWith('data:') ? course.thumbnail : `${API_BASE_URL}${course.thumbnail}`}
                          alt={course.title}
                          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                        />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center group-hover:scale-105 transition-transform duration-700`}>
                          <IconComponent className="w-24 h-24 text-white/30" />
                        </div>
                      )}

                      {/* Dark overlay on hover */}
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                         {course.thumbnail && (
                           <div className="bg-black/60 text-white px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                             <Eye className="w-4 h-4" /> View Image
                           </div>
                         )}
                      </div>

                      {/* Floating Badges */}
                      <div className="absolute top-4 left-4 flex flex-col gap-2">
                        <span className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-lg backdrop-blur-md bg-white/95 dark:bg-gray-900/95 ${getLevelColor(course.level)}`}>
                          {course.level}
                        </span>
                      </div>
                      <div className="absolute top-4 right-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md px-2.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-bold text-gray-900 dark:text-white">{Number(course.rating).toFixed(1)}</span>
                      </div>
                    </div>

                    {/* Course Info */}
                    <div className="p-6 md:p-8 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <div className={`p-1.5 rounded-lg bg-orange-100 dark:bg-orange-900/30`}>
                          <IconComponent className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest">
                          {course.category}
                        </div>
                      </div>

                      <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2">
                        {course.title}
                      </h3>

                      <div className="mb-6 flex-1">
                        <p className={`text-sm md:text-base text-gray-600 dark:text-gray-400 whitespace-pre-line ${expandedCourses.has(course.id) ? '' : 'line-clamp-3'}`}>
                          {course.description}
                        </p>
                        {course.description && course.description.length > 120 && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); toggleDescription(course.id); }}
                            className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline mt-2 flex items-center gap-1"
                          >
                            {expandedCourses.has(course.id) ? 'Show Less' : 'Read More'}
                            <ArrowDown className={`w-3 h-3 transition-transform duration-300 ${expandedCourses.has(course.id) ? 'rotate-180' : ''}`} />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4 py-5 border-t border-gray-100 dark:border-gray-700 mb-6">
                        <div className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                          <div className="bg-orange-50 dark:bg-gray-700 p-2 rounded-full mr-3">
                            <Clock className="w-4 h-4 text-orange-500" />
                          </div>
                          {course.duration}
                        </div>
                        <div className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                          <div className="bg-orange-50 dark:bg-gray-700 p-2 rounded-full mr-3">
                            <Users className="w-4 h-4 text-orange-500" />
                          </div>
                          {course.enrollmentCount.toLocaleString()}
                        </div>
                      </div>

                      {/* Footer / Price / Enroll */}
                      <div className="flex flex-col mt-auto pt-4 gap-3 border-t border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBrochureClick(course);
                            }}
                            className="flex-1 px-4 py-2.5 rounded-xl font-bold bg-orange-600 hover:bg-orange-500 text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center text-sm"
                          >
                            <Download className="w-4 h-4 mr-2" /> Download brochure
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEnrollClick(course);
                            }}
                            className="flex-1 px-4 py-2.5 rounded-xl font-bold border-2 border-gray-900 dark:border-white text-gray-900 dark:text-white hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-all flex items-center justify-center text-sm"
                          >
                            Enroll
                          </button>
                        </div>
                        <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                          Fees shared in the brochure and by our counselor
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =====================
           POPUP MODAL FORM
      ===================== */}
      <BrochureModal 
        isOpen={isBrochureModalOpen} 
        onClose={() => setIsBrochureModalOpen(false)} 
        course={targetCourse} 
      />
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-gray-900/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-300 border border-gray-100 dark:border-gray-700">

            {/* Modal Header */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 dark:from-orange-600 dark:to-orange-800 p-8 text-white relative">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white hover:bg-white/10 rounded-full p-2 transition"
              >
                <X size={20} />
              </button>
              <h2 className="text-2xl font-extrabold mb-1">Join the Course</h2>
              <p className="text-gray-300 dark:text-orange-100 text-sm font-medium line-clamp-1">{targetCourse?.title}</p>
            </div>

            {/* Modal Form */}
            <div className="p-8">
              <form onSubmit={submitEnrollment} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="Enter your full name"
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="Enter your email address"
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Contact Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="Enter your contact number"
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Company / Organization</label>
                  <input
                    type="text"
                    name="company"
                    required
                    value={formData.company}
                    onChange={handleFormChange}
                    placeholder="Enter your company or college name"
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition shadow-sm"
                  />
                </div>

                {/* Status Message */}
                {status.msg && (
                  <div className={`p-4 rounded-xl text-sm font-medium flex items-center ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {status.type === 'success' ? <CheckCircle className="w-5 h-5 mr-3 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />}
                    {status.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status.loading}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-600/30 transform active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                >
                  {status.loading ? (
                    <span className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      Processing...
                    </span>
                  ) : (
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

      {/* =====================
           IMAGE ZOOM MODAL
      ===================== */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-zoom-out"
          onClick={() => setZoomedImage(null)}
        >
          <button 
            onClick={(e) => { e.stopPropagation(); setZoomedImage(null); }}
            className="absolute top-4 right-4 md:top-8 md:right-8 text-white/70 hover:text-white bg-black/50 hover:bg-black/80 rounded-full p-2 transition-all cursor-pointer"
          >
            <X className="w-8 h-8" />
          </button>
          <div className="relative max-w-full max-h-full overflow-auto bg-white/5 p-2 rounded-2xl shadow-2xl">
            <img 
              src={zoomedImage} 
              alt="Course Thumbnail Expanded" 
              className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl animate-in zoom-in duration-300" 
              onClick={(e) => e.stopPropagation()} 
            />
          </div>
        </div>
      )}

      {/* =====================
           VIDEO MODAL
      ===================== */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(234,88,12,0.15)] border border-white/10 animate-in zoom-in duration-300">
            <button
              onClick={() => setIsVideoModalOpen(false)}
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-orange-600 text-white rounded-full p-2 transition-colors duration-300 backdrop-blur-sm"
            >
              <X className="w-6 h-6" />
            </button>
            <video 
              src={landingVideo} 
              autoPlay 
              controls 
              preload="metadata"
              className="w-full h-auto max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}

    </div>
  );
}
