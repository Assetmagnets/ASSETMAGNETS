import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, Button, Modal } from '../components/ui';
import { 
  BookOpen, CheckCircle, Star, Play, Clock, 
  ArrowRight, Award, Zap, TrendingUp, Target, User, ChevronRight,
  Layout, Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from '../config';

interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  progress: number;
  completedAt: string | null;
  hasReviewed: boolean;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<EnrolledCourse | null>(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [starRating, setStarRating] = useState(5);

  const fetchMyCourses = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/courses/my-courses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setCourses(data.data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const handleStartCourse = async (courseId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}/start`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchMyCourses();
      }
    } catch (error) {
      console.error('Error starting course:', error);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/courses/${selectedCourse.id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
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

  const stats = {
    enrolled: courses.length,
    completed: courses.filter(c => c.completedAt).length,
    avgProgress: courses.length > 0 
      ? Math.round(courses.reduce((acc, c) => acc + c.progress, 0) / courses.length) 
      : 0
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Welcome Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-gray-200 dark:border-gray-800 pb-10">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Welcome back, <span className="text-orange-600">{user?.name}</span>
            </h1>
            <p className="text-gray-500 mt-2 text-lg font-medium">Continue your professional learning journey with ASSETMAGNETS.</p>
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
                        <p className="text-sm text-gray-500 line-clamp-2 mb-6">
                          {course.description}
                        </p>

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
                            onClick={course.progress === 0 ? () => handleStartCourse(course.id) : () => alert("Learning portal coming soon!")}
                            className="w-full py-3.5 bg-gray-900 dark:bg-black text-white hover:bg-orange-600 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                          >
                            <Play size={16} fill="currentColor" />
                            {course.progress === 0 ? 'Start Course' : 'Resume Learning'}
                          </button>
                        ) : (
                          <button 
                            onClick={() => { setSelectedCourse(course); setShowFeedbackModal(true); }}
                            disabled={course.hasReviewed}
                            className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                              course.hasReviewed 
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
                    {stats.completed} {stats.completed === 1 ? 'Certificate' : 'Certificates'} Earned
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
    </div>
  );
}