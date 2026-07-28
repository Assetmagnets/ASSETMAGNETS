import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, Button, Modal } from '../components/ui';
import {
  BookOpen, CheckCircle, Star, Play, Clock,
  ArrowRight, Award, Zap, TrendingUp, Target, User, ChevronRight,
  Layout, Calendar,
  ArrowDown, AlertCircle, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from '../config';

const handleViewPdf = (base64String: string | undefined) => {
  if (!base64String) return;
  try {
    if (base64String.startsWith('data:')) {
      const base64Data = base64String.split(',')[1];
      if (!base64Data) throw new Error("Invalid base64 string");

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      const fileURL = URL.createObjectURL(blob);
      window.open(fileURL, '_blank');
    } else {
      window.open(base64String, '_blank');
    }
  } catch (e) {
    console.error("Error displaying PDF:", e);
    window.open(base64String, '_blank');
  }
};

interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  progress: number;
  learningPath?: string;
  completedAt: string | null;
  hasReviewed: boolean;
}

interface Certificate {
  id: string;
  course: { title: string };
  fileUrl: string;
  issuedAt: string;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [availableCourses, setAvailableCourses] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<EnrolledCourse | null>(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [starRating, setStarRating] = useState(5);
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());

  // Enrollment State
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [targetCourse, setTargetCourse] = useState<any | null>(null);
  const [enrollFormData, setEnrollFormData] = useState({ name: '', email: '', phone: '', company: '' });
  const [enrollStatus, setEnrollStatus] = useState({ loading: false, msg: '', type: '' });

  const toggleDescription = (id: string) => {
    const newSet = new Set(expandedCourses);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedCourses(newSet);
  };

  const fetchMyCourses = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/courses/my-courses`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        setCourses(data.data);
      }

      const certRes = await fetch(`${API_BASE_URL}/api/certificates/my-certificates`, {
        credentials: 'include'
      });
      const certData = await certRes.json();
      if (certData.success) {
        setCertificates(certData.data);
      }

      const allRes = await fetch(`${API_BASE_URL}/api/courses`);
      const allData = await allRes.json();

      const rawCourses = Array.isArray(allData) ? allData : (Array.isArray(allData.data) ? allData.data : []);
      const publishedCourses = rawCourses.filter((c: any) => c.isPublished !== false);
      const enrolledIds = new Set(data.success && data.data ? data.data.map((c: any) => c.course?.id || c.id) : []);
      setAvailableCourses(publishedCourses.filter((c: any) => !enrolledIds.has(c.id)));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const handleStartCourse = async (courseId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}/start`, {
        method: 'POST',
        credentials: 'include'
      });
      if (res.ok) {
        fetchMyCourses();
      }
    } catch (error) {
      console.error('Error starting course:', error);
    }
  };

  const handleCompleteStep = async (courseId: string, stepIndex: number) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}/complete-step`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepIndex })
      });
      const data = await res.json();
      if (data.success) {
        fetchMyCourses();
      }
    } catch (error) {
      console.error('Error completing step:', error);
    }
  };

  const parseLearningPath = (path: string | undefined): Array<{ step: string, completed: boolean }> => {
    if (!path) return [];
    try {
      const parsed = JSON.parse(path);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      setIsSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/api/courses/${selectedCourse.id}/review`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...feedback, rating: starRating })
      });
      const data = await res.json();
      if (data.success) {
        setShowFeedbackModal(false);
        setFeedback({ rating: 5, comment: '' });
        fetchMyCourses();
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEnrollClick = (course: any) => {
    setTargetCourse(course);
    setEnrollFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      company: user?.company || ''
    });
    setEnrollStatus({ loading: false, msg: '', type: '' });
    setIsEnrollModalOpen(true);
  };

  const handleEnrollFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEnrollFormData({ ...enrollFormData, [e.target.name]: e.target.value });
  };

  const submitEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCourse) return;

    setEnrollStatus({ loading: true, msg: '', type: '' });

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
            name: enrollFormData.name,
            email: enrollFormData.email,
            phone: enrollFormData.phone,
            company: enrollFormData.company,
            courseId: targetCourse.id
          })
        });

        const data = await res.json();
        if (!res.ok && !data.success) throw new Error(data.error || data.message || 'Enrollment failed');

        setEnrollStatus({ loading: false, msg: 'Enrollment Successful!', type: 'success' });
        setTimeout(() => {
          setIsEnrollModalOpen(false);
          setEnrollFormData({ name: '', email: '', phone: '', company: '' });
          fetchMyCourses();
        }, 2000);
        return;
      }

      // Paid Course (Razorpay)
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
        headers: { 'Content-Type': 'application/json' },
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
            setEnrollStatus({ loading: true, msg: 'Verifying payment and enrolling...', type: 'info' });
            const verifyRes = await fetch(`${API_BASE_URL}/api/payments/verify`, {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                courseId: targetCourse.id
              })
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              setEnrollStatus({ loading: false, msg: 'Payment Successful! You are automatically enrolled.', type: 'success' });
              setTimeout(() => { 
                setIsEnrollModalOpen(false); 
                fetchMyCourses(); 
              }, 3000);
            } else {
              setEnrollStatus({ loading: false, msg: verifyData.message || 'Payment Verification Failed', type: 'error' });
            }
          } catch (verifyErr: any) {
            setEnrollStatus({ loading: false, msg: verifyErr.message || 'Verification Error', type: 'error' });
          }
        },
        prefill: {
          name: enrollFormData.name,
          email: enrollFormData.email,
          contact: enrollFormData.phone
        },
        theme: { color: "#ea580c" }
      };

      const rzp1 = new (window as any).Razorpay(options);
      rzp1.on('payment.failed', function (response: any) {
        setEnrollStatus({ loading: false, msg: response.error.description || 'Payment Failed', type: 'error' });
      });
      rzp1.open();

      setEnrollStatus({ loading: false, msg: 'Please complete the payment in the popup...', type: 'info' });

    } catch (error: any) {
      setEnrollStatus({ loading: false, msg: error.message, type: 'error' });
    }
  };

  const stats = {
    enrolled: courses.length,
    completed: courses.filter(c => c.completedAt).length,
    avgProgress: courses.length > 0
      ? Math.round(courses.reduce((acc, c) => acc + c.progress, 0) / courses.length)
      : 0
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 md:pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8 md:space-y-10">

        {/* Welcome Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-gray-200 dark:border-gray-800 pb-8 md:pb-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Welcome back, <span className="text-orange-600">{user?.name}</span>
            </h1>
            <p className="text-gray-500 mt-2 text-base md:text-lg font-medium">Continue your professional learning journey with ASSETMAGNETS.</p>
          </div>

          <div className="max-w-sm lg:text-right">
            <p className="text-sm italic text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
              "The beautiful thing about learning is that no one can take it away from you."
            </p>
            <p className="text-[10px] text-orange-600 font-black mt-2 uppercase tracking-[0.2em]">— B.B. King</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Main Dashboard Area */}
          <div className="lg:col-span-8 space-y-8">

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Active Courses', value: stats.enrolled, icon: BookOpen, color: 'text-orange-600', bg: 'bg-orange-50' },
                { label: 'Completed', value: stats.completed, icon: Award, color: 'text-green-600', bg: 'bg-green-50' },
                { label: 'Avg. Progress', value: `${stats.avgProgress}%`, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' }
              ].map((stat, i) => (
                <Card key={i} className="p-6 border-0 shadow-sm bg-white dark:bg-gray-900 rounded-2xl flex items-center gap-5">
                  <div className={`w-12 h-12 ${stat.bg} dark:bg-gray-800 rounded-xl flex items-center justify-center ${stat.color}`}>
                    <stat.icon size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                    <p className="text-2xl font-black text-gray-900 dark:text-white">{stat.value}</p>
                  </div>
                </Card>
              ))}
            </div>

            {/* Certificates Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-orange-600" /> My Certificates
                </h2>
              </div>

              {!isLoading && certificates.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {certificates.map(cert => (
                    <Card key={cert.id} className="p-6 border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-2xl flex flex-col gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-orange-50 dark:bg-gray-800 rounded-xl flex items-center justify-center text-orange-600">
                          <Award size={24} />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1">{cert.course.title}</h3>
                          <p className="text-xs text-gray-500">Issued on {new Date(cert.issuedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 w-full mt-2">
                        <button
                          onClick={() => handleViewPdf(cert.fileUrl)}
                          className="flex-1 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-bold text-sm text-center rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                        >
                          View
                        </button>
                        <a
                          href={cert.fileUrl}
                          download={`Certificate-${cert.course.title}.pdf`}
                          className="flex-1 py-2 bg-orange-50 dark:bg-gray-800 text-orange-600 dark:text-orange-500 font-bold text-sm text-center rounded-xl hover:bg-orange-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          Download
                        </a>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : !isLoading ? (
                <div className="p-6 text-center bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 border-dashed">
                  <p className="text-sm text-gray-500 font-medium">No certificates earned yet.</p>
                </div>
              ) : null}
            </div>

            {/* My Learning Path Overview */}
            {!isLoading && courses.some(c => c.learningPath) && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" /> My Learning Path
                  </h2>
                </div>

                <Card className="p-0 overflow-hidden border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-2xl">
                  {/* Mobile View */}
                  <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-800">
                    {courses.filter(c => c.learningPath).map(course => {
                      const steps = parseLearningPath(course.learningPath);
                      if (steps.length === 0) return null;
                      const completedCount = steps.filter(s => s.completed).length;
                      return (
                        <div key={course.id} className="p-4 space-y-3">
                          <div className="font-bold text-sm text-gray-900 dark:text-white">{course.title}</div>

                          <div className="space-y-1 bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                            {(() => {
                              const firstUncompletedIndex = steps.findIndex(s => !s.completed);
                              if (firstUncompletedIndex !== -1) {
                                const s = steps[firstUncompletedIndex];
                                return (
                                  <div className="flex items-center gap-2 text-xs">
                                    <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shrink-0" />
                                    <span className="text-gray-900 dark:text-white font-medium line-clamp-1">
                                      Ch.{firstUncompletedIndex + 1}: {s.step}
                                    </span>
                                  </div>
                                );
                              } else {
                                return (
                                  <div className="flex items-center gap-2 text-xs">
                                    <CheckCircle size={14} className="text-green-500 shrink-0" />
                                    <span className="text-green-600 font-medium">
                                      All tasks completed
                                    </span>
                                  </div>
                                );
                              }
                            })()}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-2 flex-1 max-w-[60%]">
                              <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${course.completedAt ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${course.progress}%` }} />
                              </div>
                              <span className="text-xs font-bold text-gray-600 dark:text-gray-400 shrink-0">{Math.round(course.progress)}%</span>
                            </div>

                            <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 ${course.completedAt
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : completedCount > 0
                                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                                  : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                              }`}>
                              {course.completedAt ? 'Completed' : completedCount > 0 ? `${completedCount}/${steps.length} Done` : 'Not Started'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop View */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                        <tr>
                          <th className="p-4 font-semibold text-xs text-gray-500 uppercase tracking-wider">Course</th>
                          <th className="p-4 font-semibold text-xs text-gray-500 uppercase tracking-wider">Latest Task</th>
                          <th className="p-4 font-semibold text-xs text-gray-500 uppercase tracking-wider">Progress</th>
                          <th className="p-4 font-semibold text-xs text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {courses.filter(c => c.learningPath).map(course => {
                          const steps = parseLearningPath(course.learningPath);
                          if (steps.length === 0) return null;
                          const completedCount = steps.filter(s => s.completed).length;
                          return (
                            <tr key={course.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                              <td className="p-4">
                                <div className="font-bold text-sm text-gray-900 dark:text-white">{course.title}</div>
                              </td>
                              <td className="p-4">
                                <div className="space-y-1">
                                  {(() => {
                                    const firstUncompletedIndex = steps.findIndex(s => !s.completed);
                                    if (firstUncompletedIndex !== -1) {
                                      const s = steps[firstUncompletedIndex];
                                      return (
                                        <div className="flex items-center gap-2 text-xs">
                                          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shrink-0" />
                                          <span className="text-gray-900 dark:text-white font-medium line-clamp-1">
                                            Ch.{firstUncompletedIndex + 1}: {s.step}
                                          </span>
                                        </div>
                                      );
                                    } else {
                                      return (
                                        <div className="flex items-center gap-2 text-xs">
                                          <CheckCircle size={14} className="text-green-500 shrink-0" />
                                          <span className="text-green-600 font-medium">
                                            All tasks completed
                                          </span>
                                        </div>
                                      );
                                    }
                                  })()}
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${course.completedAt ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${course.progress}%` }} />
                                  </div>
                                  <span className="text-xs font-bold text-gray-600 dark:text-gray-400">{Math.round(course.progress)}%</span>
                                </div>
                              </td>
                              <td className="p-4">
                                <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${course.completedAt
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    : completedCount > 0
                                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                                      : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                                  }`}>
                                  {course.completedAt ? 'Completed' : completedCount > 0 ? `${completedCount}/${steps.length} Done` : 'Not Started'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            )}

            {/* Courses Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Layout className="w-5 h-5 text-gray-400" /> My Learning Path
                </h2>
                <button onClick={() => window.location.href = '/courses'} className="text-sm font-bold text-orange-600 hover:underline">
                  Find more courses
                </button>
              </div>

              {isLoading ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {[1, 2].map(i => <div key={i} className="h-64 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-2xl"></div>)}
                </div>
              ) : courses.length === 0 ? (
                <div className="py-20 text-center bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                  <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">You haven't started any courses yet.</p>
                  <Button onClick={() => window.location.href = '/courses'} className="mt-6 bg-gray-900 text-white rounded-xl px-8">
                    Start Learning
                  </Button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-6">
                  {courses.map(course => (
                    <Card key={course.id} className="group hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-2xl overflow-hidden flex flex-col">
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-center text-gray-400">
                            <BookOpen size={20} />
                          </div>
                          <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${course.completedAt ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                            {course.completedAt ? 'Completed' : 'In Progress'}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-snug group-hover:text-orange-600 transition-colors">
                          {course.title}
                        </h3>
                        <div className="mb-4">
                          <p className={`text-sm text-gray-500 whitespace-pre-line ${expandedCourses.has(course.id) ? '' : 'line-clamp-3'}`}>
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

                        {course.learningPath && (() => {
                          const steps = parseLearningPath(course.learningPath);
                          if (steps.length === 0) return null;
                          const completedCount = steps.filter(s => s.completed).length;

                          const firstUncompletedIndex = steps.findIndex(s => !s.completed);
                          const isCompleted = firstUncompletedIndex === -1;
                          const currentIndex = isCompleted ? steps.length : firstUncompletedIndex;

                          const displaySteps = [];

                          if (currentIndex > 0) {
                            displaySteps.push({ ...steps[currentIndex - 1], originalIndex: currentIndex - 1, type: 'previous' });
                          }

                          if (!isCompleted) {
                            displaySteps.push({ ...steps[currentIndex], originalIndex: currentIndex, type: 'current' });

                            if (currentIndex < steps.length - 1) {
                              displaySteps.push({ ...steps[currentIndex + 1], originalIndex: currentIndex + 1, type: 'next' });
                            }
                          } else {
                            if (steps.length > 0 && displaySteps.length === 0) {
                              displaySteps.push({ ...steps[steps.length - 1], originalIndex: steps.length - 1, type: 'previous' });
                            }
                          }

                          return (
                            <div className="mb-6 p-5 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-inner">
                              <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                    <Target size={12} className="text-blue-600 dark:text-blue-400" />
                                  </div>
                                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white">
                                    Learning Path
                                  </h4>
                                </div>
                                <div className="flex flex-col items-end">
                                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                                    Progress
                                  </span>
                                  <span className="text-xs font-black text-blue-600 dark:text-blue-400">
                                    {completedCount}/{steps.length} Tasks
                                  </span>
                                </div>
                              </div>

                              <div className="relative space-y-0">
                                <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-gray-100 dark:bg-gray-800" />

                                {displaySteps.map((s, idx) => (
                                  <div key={s.originalIndex} className="relative flex gap-4 p-2 group">
                                    <div className="relative z-10 flex flex-col items-center mt-1">
                                      {s.completed ? (
                                        <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 border-2 border-green-500 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(34,197,94,0.2)]">
                                          <CheckCircle size={14} className="text-green-600 dark:text-green-400" />
                                        </div>
                                      ) : s.type === 'current' ? (
                                        <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/30 border-2 border-orange-500 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(249,115,22,0.2)]">
                                          <div className="w-2.5 h-2.5 bg-orange-600 dark:bg-orange-500 rounded-full animate-pulse" />
                                        </div>
                                      ) : (
                                        <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0">
                                          <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full" />
                                        </div>
                                      )}
                                    </div>

                                    <div className={`flex-1 min-w-0 p-2.5 md:p-3 rounded-xl border transition-all ${s.type === 'current'
                                        ? 'bg-white dark:bg-gray-800 border-orange-200 dark:border-orange-900/50 shadow-sm'
                                        : s.completed
                                          ? 'bg-gray-50/50 dark:bg-gray-800/30 border-green-100 dark:border-green-900/20'
                                          : 'bg-transparent border-transparent opacity-60'
                                      }`}>
                                      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
                                        <div>
                                          <span className={`text-[9px] font-black uppercase tracking-wider ${s.completed ? 'text-green-600' : s.type === 'current' ? 'text-orange-600' : 'text-gray-500'
                                            }`}>
                                            {s.type === 'previous' ? 'Previous Task' : s.type === 'current' ? 'Latest Task' : 'Up Next'} · Ch {s.originalIndex + 1}
                                          </span>
                                          <p className={`text-sm mt-0.5 leading-snug ${s.completed
                                              ? 'text-gray-500 dark:text-gray-400 font-medium'
                                              : s.type === 'current'
                                                ? 'text-gray-900 dark:text-white font-bold'
                                                : 'text-gray-500 dark:text-gray-500 font-medium'
                                            }`}>
                                            {s.step}
                                          </p>
                                        </div>
                                        {s.type === 'current' && !course.completedAt && (
                                          <button
                                            onClick={() => handleCompleteStep(course.id, s.originalIndex)}
                                            className="text-[10px] font-bold text-white sm:shrink-0 px-3 py-1.5 sm:mt-0 mt-2 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-md shadow-orange-600/20 transform hover:scale-105 active:scale-95 text-center w-fit"
                                          >
                                            Mark Done
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}

                                {displaySteps.length < steps.length && !isCompleted && (
                                  <div className="pl-14 py-2 flex items-center gap-2 text-xs font-bold text-gray-400">
                                    <div className="flex gap-1">
                                      <div className="w-1 h-1 rounded-full bg-gray-300"></div>
                                      <div className="w-1 h-1 rounded-full bg-gray-300"></div>
                                      <div className="w-1 h-1 rounded-full bg-gray-300"></div>
                                    </div>
                                    <span>{steps.length - displaySteps.length} more tasks</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                        <div className="mt-auto space-y-3">
                          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            <span>Progress</span>
                            <span>{course.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${course.progress}%` }}
                              className={`h-full ${course.completedAt ? 'bg-green-500' : 'bg-orange-600'} transition-all duration-700`}
                            ></motion.div>
                          </div>
                        </div>
                      </div>

                      <div className="p-6 pt-0">
                        {!course.completedAt ? (
                          <button
                            onClick={course.progress === 0 ? () => handleStartCourse(course.id) : undefined}
                            disabled={course.progress > 0}
                            className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${course.progress === 0
                                ? 'bg-gray-900 dark:bg-black text-white hover:bg-orange-600 cursor-pointer'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-default'
                              }`}
                          >
                            <Play size={16} fill="currentColor" />
                            {course.progress === 0 ? 'Start Course' : `In Progress — ${course.progress}%`}
                          </button>
                        ) : (
                          <button
                            onClick={() => { setSelectedCourse(course); setShowFeedbackModal(true); }}
                            disabled={course.hasReviewed}
                            className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${course.hasReviewed
                              ? 'bg-gray-50 text-gray-400 cursor-default border border-gray-100'
                              : 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20'
                              }`}
                          >
                            {course.hasReviewed ? <CheckCircle size={16} /> : <Star size={16} />}
                            {course.hasReviewed ? 'Feedback Submitted' : 'Submit Feedback'}
                          </button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Available Courses Section */}
            {!isLoading && availableCourses.length > 0 && (
              <div className="space-y-6 pt-6 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Target className="w-5 h-5 text-orange-600" /> Explore More Courses
                  </h2>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  {availableCourses.map(course => (
                    <Card key={course.id} className="group hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-2xl overflow-hidden flex flex-col">
                      {course.thumbnail && (
                        <div className="h-40 w-full overflow-hidden bg-black/5 dark:bg-black/20 flex items-center justify-center">
                          <img src={course.thumbnail.startsWith('http') || course.thumbnail.startsWith('data:') ? course.thumbnail : `${API_BASE_URL}${course.thumbnail}`} alt={course.title} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700" />
                        </div>
                      )}
                      <div className="p-6 flex-1 flex flex-col">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-snug group-hover:text-orange-600 transition-colors">
                          {course.title}
                        </h3>
                        <div className="mb-6">
                          <p className={`text-sm text-gray-500 whitespace-pre-line ${expandedCourses.has(course.id) ? '' : 'line-clamp-3'}`}>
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

                        <div className="mt-auto pt-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {course.discountPrice && Number(course.discountPrice) < Number(course.price) ? (
                              <div className="flex flex-col justify-center">
                                <span className="text-xs text-gray-400 line-through font-medium mb-0.5">₹{course.price}</span>
                                <span className="text-lg font-black text-gray-900 dark:text-white leading-none">
                                  ₹{course.discountPrice}<span className="text-xs font-bold text-gray-500 dark:text-gray-400 ml-1">/month</span>
                                </span>
                              </div>
                            ) : (
                              <span className="text-lg font-black text-gray-900 dark:text-white">
                                {Number(course.price) === 0 ? 'FREE' : (
                                  <>₹{course.price}<span className="text-xs font-bold text-gray-500 dark:text-gray-400 ml-1">/month</span></>
                                )}
                              </span>
                            )}
                          </div>
                          <Button onClick={() => handleEnrollClick(course)} className="bg-orange-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-600/20 px-6">
                            Enroll Now
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-4 space-y-8">

            {/* User Profile Card */}
            <Card className="p-8 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm rounded-3xl">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-2xl font-bold text-gray-500 mb-4">
                  {user?.name?.charAt(0)}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h3>
                <p className="text-sm text-gray-400 mb-6">{user?.email}</p>

                <div className="w-full p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-3 mb-2">
                    <Award size={14} className="text-orange-600" />
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Achievements</p>
                  </div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white text-left">
                    {certificates.length} {certificates.length === 1 ? 'Certificate' : 'Certificates'} Earned
                  </p>
                </div>
              </div>
            </Card>

            {/* Career Support / Tip */}
            <Card className="p-6 bg-gray-900 dark:bg-black rounded-3xl text-white relative overflow-hidden">
              <div className="relative z-10">
                <h4 className="font-bold flex items-center gap-2 mb-2">
                  <Target size={18} className="text-orange-500" />
                  Learning Tip
                </h4>
                <p className="text-sm text-gray-400 leading-relaxed italic">
                  "Consistency is the key to mastering complex AI concepts. Try to spend at least 30 minutes daily on your courses."
                </p>
              </div>
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mt-12 blur-lg"></div>
            </Card>

            {/* Recent Activity Mini-Feed */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest">Course Activity</h3>
              <div className="space-y-4">
                {courses.slice(0, 3).map((c, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-1.5 shrink-0"></div>
                    <div>
                      <p className="text-xs font-bold text-gray-900 dark:text-white line-clamp-1">{c.title}</p>
                      <p className="text-[10px] text-gray-400">{c.completedAt ? 'Completed program' : `Currently at ${c.progress}%`}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simplified Feedback Modal */}
      <AnimatePresence>
        {showFeedbackModal && (
          <Modal
            isOpen={showFeedbackModal}
            onClose={() => setShowFeedbackModal(false)}
            title="Course Feedback"
            size="md"
          >
            <form onSubmit={handleSubmitFeedback} className="space-y-8 py-4">
              <div className="space-y-4">
                <label className="block text-sm font-bold text-center text-gray-600 dark:text-gray-400">How would you rate this course?</label>
                <div className="flex justify-center gap-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setStarRating(star)}
                      className={`transition-all ${starRating >= star ? 'text-orange-500 scale-110' : 'text-gray-200 dark:text-gray-800'}`}
                    >
                      <Star size={32} className={starRating >= star ? 'fill-current' : ''} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Share your experience</label>
                <textarea
                  required
                  rows={4}
                  placeholder="What was the most valuable part of this course for you?"
                  className="w-full px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 dark:text-white focus:ring-2 focus:ring-orange-600 outline-none transition-all text-sm"
                  value={feedback.comment}
                  onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                />
              </div>

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowFeedbackModal(false)}
                  className="flex-1 rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-600/20"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      {/* Enrollment Modal */}
      {isEnrollModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-gray-900/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-300 border border-gray-100 dark:border-gray-700">

            <div className="bg-gradient-to-r from-gray-900 to-gray-800 dark:from-orange-600 dark:to-orange-800 p-8 text-white relative">
              <button
                onClick={() => setIsEnrollModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white hover:bg-white/10 rounded-full p-2 transition"
              >
                <X size={20} />
              </button>
              <h2 className="text-2xl font-extrabold mb-1">Join the Course</h2>
              <p className="text-gray-300 dark:text-orange-100 text-sm font-medium line-clamp-1">{targetCourse?.title}</p>
            </div>

            <div className="p-8">
              <form onSubmit={submitEnrollment} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={enrollFormData.name}
                    onChange={handleEnrollFormChange}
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
                    value={enrollFormData.email}
                    onChange={handleEnrollFormChange}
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
                    value={enrollFormData.phone}
                    onChange={handleEnrollFormChange}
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
                    value={enrollFormData.company}
                    onChange={handleEnrollFormChange}
                    placeholder="Enter your company or college name"
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition shadow-sm"
                  />
                </div>

                {enrollStatus.msg && (
                  <div className={`p-4 rounded-xl text-sm font-medium flex items-center ${enrollStatus.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {enrollStatus.type === 'success' ? <CheckCircle className="w-5 h-5 mr-3 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />}
                    {enrollStatus.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={enrollStatus.loading}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-600/30 transform active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                >
                  {enrollStatus.loading ? (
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
    </div>
  );
}