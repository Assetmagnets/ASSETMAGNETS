import React, { useState, useEffect } from 'react';
import { Card, Button } from '../../components/ui';
import { TrendingUp, CheckCircle, BookOpen } from 'lucide-react';
import { API_BASE_URL } from '../../config';

export default function AdminLearningPaths() {
  const [learningPaths, setLearningPaths] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);

  const [progressForm, setProgressForm] = useState({
    studentId: '',
    courseId: '',
    learningSteps: ''
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [usersRes, coursesRes, lpRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/users`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/courses`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/courses/admin/learning-paths`, { credentials: 'include' })
      ]);

      const usersData = await usersRes.json();
      const coursesData = await coursesRes.json();
      const lpData = await lpRes.json();

      if (usersData.success) setStudents(usersData.data.filter((u: any) => u.role === 'STUDENT'));
      if (coursesData.success) {
        setCourses(coursesData.data);
      } else {
        setCourses(Array.isArray(coursesData) ? coursesData : []);
      }
      if (lpData.success) setLearningPaths(lpData.data || []);
      
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progressForm.studentId || !progressForm.courseId) {
      alert("Please select both a student and a course.");
      return;
    }
    if (!progressForm.learningSteps.trim()) {
      alert("Please enter at least one learning step.");
      return;
    }
    
    try {
      setIsUpdatingProgress(true);
      
      const existingPath = learningPaths.find(lp => lp.studentId === progressForm.studentId && lp.courseId === progressForm.courseId);
      let existingSteps: any[] = [];
      if (existingPath && existingPath.learningPath) {
        try {
          existingSteps = JSON.parse(existingPath.learningPath);
          if (!Array.isArray(existingSteps)) existingSteps = [];
        } catch (e) {
          existingSteps = [];
        }
      }

      const newSteps = progressForm.learningSteps
        .split('\n')
        .map(s => s.trim())
        .filter(s => s.length > 0)
        .map(s => ({ step: s, completed: false }));
      
      const combinedSteps = [...existingSteps, ...newSteps];

      const res = await fetch(`${API_BASE_URL}/api/courses/admin/update-progress`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          studentId: progressForm.studentId,
          courseId: progressForm.courseId,
          progress: existingPath ? existingPath.progress : 0,
          learningPath: JSON.stringify(combinedSteps)
        })
      });
      
      const data = await res.json();
      if (data.success) {
        alert('Learning path assigned successfully!');
        setProgressForm({
          studentId: '',
          courseId: '',
          learningSteps: ''
        });
        fetchData();
      } else {
        alert(data.message || 'Failed to assign learning path');
      }
    } catch (error) {
      console.error('Error assigning learning path:', error);
      alert('An error occurred');
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10 px-4 sm:px-6 lg:px-8 mt-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
            <TrendingUp className="text-blue-600 w-8 h-8" />
            Learning Paths
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-2">Manage student progress and assign customized learning journeys.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="md:col-span-4 space-y-6 min-w-0">
          <Card className="p-6 border-t-4 border-t-blue-500 shadow-md">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BookOpen size={20} className="text-blue-500" /> Assign Learning Path
            </h2>
            <p className="text-xs text-gray-500 mb-6 font-medium bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-900/30">
              Write each step on a new line. Students will mark steps complete from their dashboard and progress updates automatically. Adding new steps to an existing path will append them.
            </p>
            <form onSubmit={handleProgressSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Student</label>
                <select 
                  required
                  value={progressForm.studentId}
                  onChange={(e) => setProgressForm({...progressForm, studentId: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a Student...</option>
                  {students.map(student => (
                    <option key={student.id} value={student.id}>{student.name} ({student.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Course</label>
                <select 
                  required
                  value={progressForm.courseId}
                  onChange={(e) => setProgressForm({...progressForm, courseId: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a Course...</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Chapters (one per line)</label>
                <textarea 
                  rows={6}
                  required
                  placeholder={"Introduction to AI Fundamentals\nData Collection & Preprocessing\nBuilding Your First Model\nModel Evaluation & Tuning\nFinal Project Submission"}
                  value={progressForm.learningSteps}
                  onChange={(e) => setProgressForm({...progressForm, learningSteps: e.target.value})}
                  className="w-full px-4 py-3 border rounded-xl dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 text-sm font-medium leading-relaxed resize-none"
                ></textarea>
              </div>

              <Button type="submit" disabled={isUpdatingProgress} className="w-full bg-blue-600 hover:bg-blue-700 flex justify-center items-center gap-2">
                <TrendingUp size={16} />
                {isUpdatingProgress ? 'Assigning...' : 'Assign Learning Path'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="md:col-span-8 min-w-0">
          <Card className="p-0 overflow-hidden shadow-sm">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/30">
              <h2 className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-gray-900 dark:text-white">
                <TrendingUp size={16} className="text-blue-500" /> Assigned Learning Paths
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px] whitespace-nowrap">
                <thead className="bg-gray-50 dark:bg-gray-800/80 border-b border-gray-100 dark:border-gray-700">
                  <tr>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">Student</th>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">Course</th>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">Latest Task</th>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">Progress</th>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {isLoading ? (
                    <tr><td colSpan={5} className="p-8 text-center text-gray-500">Loading...</td></tr>
                  ) : learningPaths.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center">
                        <TrendingUp className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
                        <p className="text-gray-500 font-medium">No learning paths assigned yet.</p>
                      </td>
                    </tr>
                  ) : (
                    learningPaths.map((lp: any) => {
                      let steps: any[] = [];
                      try { steps = JSON.parse(lp.learningPath || '[]'); } catch { steps = []; }
                      const completedCount = steps.filter((s: any) => s.completed).length;
                      const totalSteps = steps.length;
                      
                      const firstUncompletedIndex = steps.findIndex(s => !s.completed);
                      
                      return (
                        <tr key={lp.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <td className="p-4">
                            <div className="font-bold text-sm text-gray-900 dark:text-white">{lp.student?.name}</div>
                            <div className="text-xs text-gray-500">{lp.student?.email}</div>
                          </td>
                          <td className="p-4 text-sm font-bold text-gray-900 dark:text-white">{lp.course?.title}</td>
                          <td className="p-4">
                            <div className="space-y-1">
                              {firstUncompletedIndex !== -1 ? (
                                <div className="flex items-center gap-2 text-xs">
                                  <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shrink-0" />
                                  <span className="text-gray-900 dark:text-white font-medium line-clamp-1">
                                    Ch.{firstUncompletedIndex + 1}: {steps[firstUncompletedIndex].step}
                                  </span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 text-xs">
                                  <CheckCircle size={14} className="text-green-500 shrink-0" />
                                  <span className="text-green-600 font-medium">
                                    All tasks completed
                                  </span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="flex-1 max-w-[80px] h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${lp.completedAt ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${lp.progress}%` }} />
                              </div>
                              <span className="text-xs font-black text-gray-600 dark:text-gray-400">{Math.round(lp.progress)}%</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-wider ${
                              lp.completedAt 
                                ? 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30' 
                                : completedCount > 0 
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30'
                                  : 'bg-gray-50 text-gray-600 border border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
                            }`}>
                              {lp.completedAt ? 'Completed' : completedCount > 0 ? `${completedCount}/${totalSteps} Done` : 'Not Started'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
