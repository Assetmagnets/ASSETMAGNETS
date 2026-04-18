import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, Button, Modal } from '../components/ui';
import { BookOpen, CheckCircle, Star, Play, MessageSquare, Clock, ArrowRight } from 'lucide-react';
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

  const handleMarkComplete = async (courseId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}/complete`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchMyCourses();
      }
    } catch (error) {
      console.error('Error completing course:', error);
    }
  };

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
        body: JSON.stringify(feedback)
      });
      
      const data = await res.json();
      if (data.success) {
        setShowFeedbackModal(false);
        setFeedback({ rating: 5, comment: '' });
        fetchMyCourses();
        alert('Thank you for your feedback!');
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 dark:border-gray-800 pb-8">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-orange-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent tracking-tight">
              Student Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 text-lg">Welcome back, <span className="font-semibold text-gray-900 dark:text-white">{user?.name}</span>! Continue your learning journey.</p>
          </div>
          <div className="md:max-w-md pl-5 border-l-4 border-orange-500 py-1 bg-gradient-to-r from-orange-50 to-transparent dark:from-orange-900/10 rounded-r-xl">
            <p className="text-sm italic text-gray-700 dark:text-gray-300 font-medium leading-relaxed">
              "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice."
            </p>
            <p className="text-xs text-orange-600 dark:text-orange-500 mt-1.5 font-bold uppercase tracking-wider">— Brian Herbert</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* User Profile Summary */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6 border-0 shadow-xl bg-white dark:bg-gray-800 rounded-2xl overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
              <div className="relative flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-lg">
                  {user?.name?.charAt(0)}
                </div>
                <h2 className="text-xl font-bold dark:text-white">{user?.name}</h2>
                <p className="text-sm text-gray-500 mb-6">{user?.email}</p>
                
                <div className="w-full grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <p className="text-xs text-gray-400 uppercase font-bold">Enrolled</p>
                    <p className="text-xl font-bold dark:text-white">{courses.length}</p>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <p className="text-xs text-gray-400 uppercase font-bold">Completed</p>
                    <p className="text-xl font-bold dark:text-white">
                      {courses.filter(c => c.completedAt).length}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-0 shadow-lg bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-2xl">
              <h3 className="font-bold mb-4 flex items-center">
                <Clock className="w-4 h-4 mr-2 text-orange-500" />
                Recent Activity
              </h3>
              <div className="space-y-4">
                {courses.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No activity yet. Start a course today!</p>
                ) : (
                  courses.slice(0, 3).map(c => (
                    <div key={c.id} className="flex gap-3">
                      <div className="w-1 bg-orange-500 rounded-full"></div>
                      <div>
                        <p className="text-sm font-medium">{c.title}</p>
                        <p className="text-xs text-gray-500">
                          {c.completedAt ? 'Completed' : `Progress: ${c.progress}%`}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Enrolled Courses */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold dark:text-white flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-orange-600" />
                My Enrolled Courses
              </h2>
            </div>

            {isLoading ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {[1, 2].map(i => (
                  <div key={i} className="h-64 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-2xl"></div>
                ))}
              </div>
            ) : courses.length === 0 ? (
              <Card className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 rounded-2xl">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-6">You haven't enrolled in any courses yet.</p>
                <Button onClick={() => window.location.href = '/courses'} className="bg-orange-600 text-white">
                  Browse Courses
                </Button>
              </Card>
            ) : (
              <div className="grid sm:grid-cols-2 gap-6">
                {courses.map(course => (
                  <Card key={course.id} className="group hover:shadow-2xl transition-all duration-300 border-0 bg-white dark:bg-gray-800 rounded-2xl overflow-hidden flex flex-col">
                    <div className="h-48 bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
                      {course.thumbnail ? (
                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="w-12 h-12 text-gray-300" />
                        </div>
                      )}
                      
                      {/* Status Badge */}
                      <div className="absolute top-4 right-4">
                        {course.completedAt ? (
                          <span className="bg-green-500/90 text-white text-[10px] font-bold px-3 py-1 rounded-full backdrop-blur-md flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" /> COMPLETED
                          </span>
                        ) : (course.progress === 100 ? (
                          <span className="bg-blue-500/90 text-white text-[10px] font-bold px-3 py-1 rounded-full backdrop-blur-md">
                            READY FOR REVIEW
                          </span>
                        ) : (
                          <span className="bg-orange-600/90 text-white text-[10px] font-bold px-3 py-1 rounded-full backdrop-blur-md">
                            IN PROGRESS
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-bold text-lg mb-2 dark:text-white line-clamp-1">{course.title}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{course.description}</p>
                      
                      <div className="space-y-4 pt-4 border-t border-gray-50 dark:border-gray-700/50">
                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase mb-1">
                            <span>Progress</span>
                            <span>{course.progress}%</span>
                          </div>
                          <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-orange-500 to-orange-700 transition-all duration-1000"
                              style={{ width: `${course.progress}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          {!course.completedAt ? (
                            course.progress === 0 ? (
                              <Button 
                                onClick={() => handleStartCourse(course.id)}
                                className="flex-1 bg-gray-900 text-white hover:bg-black text-sm"
                              >
                                <Play className="w-4 h-4 mr-2" /> Start Learning
                              </Button>
                            ) : (
                              <Button 
                                onClick={() => alert("Learning interface coming soon! Progress can be updated by an Admin.")}
                                className="flex-1 bg-blue-600 text-white hover:bg-blue-700 text-sm"
                              >
                                <Play className="w-4 h-4 mr-2" /> Continue Learning
                              </Button>
                            )
                          ) : (
                            <>
                              {!course.hasReviewed ? (
                                <Button 
                                  onClick={() => { setSelectedCourse(course); setShowFeedbackModal(true); }}
                                  className="flex-1 bg-orange-600 text-white hover:bg-orange-700 text-sm"
                                >
                                  <Star className="w-4 h-4 mr-2" /> Rate Course
                                </Button>
                              ) : (
                                <Button disabled className="flex-1 bg-green-100 text-green-700 text-sm">
                                  <CheckCircle className="w-4 h-4 mr-2" /> Reviewed
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      <Modal 
        isOpen={showFeedbackModal} 
        onClose={() => setShowFeedbackModal(false)}
        title="Course Feedback"
      >
        <form onSubmit={handleSubmitFeedback} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-3 dark:text-white">How would you rate this course?</label>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFeedback({ ...feedback, rating: star })}
                  className={`p-2 rounded-xl transition-all ${feedback.rating >= star ? 'text-yellow-500 scale-110' : 'text-gray-300'}`}
                >
                  <Star className={`w-8 h-8 ${feedback.rating >= star ? 'fill-current' : ''}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 dark:text-white">Your Review</label>
            <textarea
              required
              rows={4}
              placeholder="Tell us what you liked or how we can improve..."
              className="w-full p-4 border rounded-2xl bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none transition"
              value={feedback.comment}
              onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => setShowFeedbackModal(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="bg-orange-600 text-white hover:bg-orange-700 px-8"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}