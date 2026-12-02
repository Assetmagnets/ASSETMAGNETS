import PageHero from '../components/layout/PageHero';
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
  X,
  ArrowDown,
  AlertCircle,
  Download
} from 'lucide-react';
import BrochureModal from '../components/courses/BrochureModal';
import landingVideo from '../assets/landing_video.mp4';
import { Card, Button } from '../components/ui';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/common/SEO';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';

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
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { isAuthenticated, user } = useAuth();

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

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/courses`);
        const json = await res.json();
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

  const handleEnrollClick = (course: Course) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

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

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCourse) return;

    setStatus({ loading: true, msg: '', type: '' });

    try {
      const price = targetCourse.discountPrice ? targetCourse.discountPrice : targetCourse.price;

      if (!price || price === 0) {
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

      const loadRazorpay = () => new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });

      const isLoaded = await loadRazorpay();
      if (!isLoaded) throw new Error('Razorpay SDK failed to load. Check your connection.');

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
          color: "#D98F4B"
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

  const getCourseIcon = (category: string) => {
    const cat = category?.toLowerCase() || '';
    if (cat.includes('code') || cat.includes('development')) return Code;
    if (cat.includes('data')) return Database;
    if (cat.includes('vision')) return Eye;
    if (cat.includes('nlp') || cat.includes('language')) return MessageSquare;
    if (cat.includes('business') || cat.includes('strategy')) return TrendingUp;
    return Brain;
  };

  const getLevelBadgeClass = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800';
      case 'intermediate': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-800';
      case 'advanced': return 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-800';
      default: return 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-800';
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
      section.scrollIntoView({ block: 'start' });
    }
  };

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
    <div className="min-h-screen bg-white transition-colors duration-200">
      <SEO
        title="Courses"
        description="Master AI with expert-led courses from ASSETMAGNETS. Browse our catalog of Machine Learning, Data Science, and AI engineering courses."
        jsonLd={courseSchema}
      />

      {/* Hero Section — White-Primary Aesthetic */}
      <PageHero
        label="Courses"
        title="Learn AI and software by building projects."
        description="Build practical skills in AI, deep learning, and software engineering through courses organized by experience level."
        scene="learning"
        actions={
          <>
            <button type="button" onClick={scrollToCourses} className="btn-primary">Browse courses <ArrowRight size={17} /></button>
          </>
        }
      />

      {/* Sticky Categories Filter */}
      <section className="py-4 bg-white/95 sticky top-[var(--site-nav-height)] z-30 border-b border-warm-border backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2.5">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-heading font-semibold transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
                  selectedCategory === cat.id
                    ? 'bg-brand-700 text-white shadow-brand-sm'
                    : 'bg-[#F7F6F3] text-slateText hover:text-brand hover:border-brand border border-warm-border'
                }`}
              >
                <span>{cat.name}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  selectedCategory === cat.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-slateText'
                }`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section data-reveal className="site-section site-course-catalog" data-surface="paper" id="courses-section">
        <div className="site-wrap">
          <div className="site-intro"><h2>Course catalog</h2></div>
          {isLoading ? (
            <div className="text-center py-24 flex flex-col items-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand"></div>
              <p className="mt-4 text-xs font-heading font-semibold text-slateText">Loading courses catalog...</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-warm-border shadow-card max-w-xl mx-auto p-8">
              <BookOpen className="w-12 h-12 text-slateText mx-auto mb-3" />
              <h3 className="font-heading text-lg font-bold text-charcoal mb-2">No courses currently found</h3>
              <p className="text-xs text-slateText">There are currently no courses in this category. Please check back soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((course) => {
                const IconComponent = getCourseIcon(course.category);

                return (
                  <Card
                    key={course.id}
                    className="site-card flex flex-col bg-white overflow-hidden border hover:border-brand/40 transition-colors"
                  >
                    {/* Course Thumbnail */}
                    <div 
                      className="relative h-52 overflow-hidden bg-white cursor-pointer"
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
                          className="w-full h-full object-contain p-2 hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-brand-50 flex items-center justify-center">
                          <IconComponent className="w-16 h-16 text-brand/40" />
                        </div>
                      )}

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3">
                        <span className={`px-2.5 py-1 text-[11px] font-heading font-bold rounded-lg shadow-sm ${getLevelBadgeClass(course.level)}`}>
                          {course.level}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3 bg-white/95 px-2 py-1 rounded-lg shadow-sm flex items-center gap-1 border border-warm-border">
                        <Star className="w-3.5 h-3.5 text-brand fill-brand" />
                        <span className="text-xs font-heading font-bold text-charcoal">{Number(course.rating).toFixed(1)}</span>
                      </div>
                    </div>

                    {/* Course Content */}
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-2.5">
                        <div className="p-1 rounded-md bg-brand-50 text-brand">
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[11px] font-heading font-semibold text-brand uppercase tracking-wider">
                          {course.category}
                        </span>
                      </div>

                      <h3 className="font-heading text-lg font-bold text-charcoal mb-2 line-clamp-2 hover:text-brand transition-colors">
                        {course.title}
                      </h3>

                      <div className="mb-4 flex-1">
                        <p className={`text-xs text-slateText leading-relaxed ${expandedCourses.has(course.id) ? '' : 'line-clamp-3'}`}>
                          {course.description}
                        </p>
                        {course.description && course.description.length > 110 && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); toggleDescription(course.id); }}
                            className="text-[11px] font-heading font-semibold text-brand hover:underline mt-1.5 inline-flex items-center gap-1"
                          >
                            <span>{expandedCourses.has(course.id) ? 'Show Less' : 'Read Full Overview'}</span>
                            <ArrowDown className={`w-3 h-3 transition-transform ${expandedCourses.has(course.id) ? 'rotate-180' : ''}`} />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3 py-3 border-t border-warm-border text-xs text-slateText mb-4">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-brand" />
                          <span>{course.duration}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-brand" />
                          <span>{course.enrollmentCount.toLocaleString()} Enrolled</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="pt-3 border-t border-warm-border flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBrochureClick(course);
                            }}
                            className="flex-1 btn-primary py-2 text-xs"
                          >
                            <Download className="w-3.5 h-3.5 mr-1.5" /> Brochure
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEnrollClick(course);
                            }}
                            className="flex-1 btn-secondary py-2 text-xs"
                          >
                            Enroll Now
                          </button>
                        </div>
                        <span className="text-[10px] text-center text-slateText">
                          Detailed syllabus & batch dates in brochure
                        </span>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Brochure Modal */}
      <BrochureModal 
        isOpen={isBrochureModalOpen} 
        onClose={() => setIsBrochureModalOpen(false)} 
        course={targetCourse} 
      />

      {/* Enrollment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden relative border border-warm-border animate-fade-in">
            <div className="bg-charcoal p-6 text-white relative">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
              <h2 className="font-heading text-xl font-extrabold mb-1">Course Enrollment</h2>
              <p className="text-xs text-brand line-clamp-1">{targetCourse?.title}</p>
            </div>

            <div className="p-6">
              <form onSubmit={submitEnrollment} className="space-y-4">
                <div>
                  <label className="block text-xs font-heading font-semibold text-charcoal mb-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-warm-border bg-white text-charcoal focus:ring-2 focus:ring-brand outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-heading font-semibold text-charcoal mb-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="Enter your email address"
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-warm-border bg-white text-charcoal focus:ring-2 focus:ring-brand outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-heading font-semibold text-charcoal mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="Enter contact number"
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-warm-border bg-white text-charcoal focus:ring-2 focus:ring-brand outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-heading font-semibold text-charcoal mb-1">Company / College</label>
                  <input
                    type="text"
                    name="company"
                    required
                    value={formData.company}
                    onChange={handleFormChange}
                    placeholder="Enter current company or college"
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-warm-border bg-white text-charcoal focus:ring-2 focus:ring-brand outline-none"
                  />
                </div>

                {status.msg && (
                  <div className={`p-3 rounded-xl text-xs font-medium flex items-center ${
                    status.type === 'success' 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {status.type === 'success' ? <CheckCircle className="w-4 h-4 mr-2 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />}
                    <span>{status.msg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status.loading}
                  className="w-full btn-primary py-3 text-xs"
                >
                  {status.loading ? (
                    <span className="flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Processing Enrollment...
                    </span>
                  ) : (
                    targetCourse && (targetCourse.discountPrice || targetCourse.price)
                      ? `Pay ₹${targetCourse.discountPrice || targetCourse.price} & Complete Enrollment`
                      : 'Enroll for Free'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-zoom-out"
          onClick={() => setZoomedImage(null)}
        >
          <button 
            onClick={(e) => { e.stopPropagation(); setZoomedImage(null); }}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/50 p-2 rounded-full"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="relative max-w-full max-h-full p-2">
            <img 
              src={zoomedImage} 
              alt="Course Preview" 
              className="max-w-[90vw] max-h-[85vh] object-contain rounded-2xl shadow-2xl" 
              onClick={(e) => e.stopPropagation()} 
            />
          </div>
        </div>
      )}

      {/* Video Modal */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-gray-800">
            <button
              onClick={() => setIsVideoModalOpen(false)}
              className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-brand text-white rounded-full p-2 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <video 
              src={landingVideo} 
              autoPlay 
              controls 
              className="w-full h-auto max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}

    </div>
  );
}
