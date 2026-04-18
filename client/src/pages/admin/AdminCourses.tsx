import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen, Plus, Search, Filter, Edit, Trash2, Eye, Download,
  Star, Users, Clock, Play, BarChart3, Save, X
} from 'lucide-react';
import { Card, Button, Modal } from '../../components/ui';
import { databaseService } from '../../services/httpClient';
import { API_BASE_URL } from '../../config';

/* =====================
    Normalized Interface 
===================== */
interface Course {
  id: string;
  title: string;
  description: string;
  short_description: string;
  category: string;
  level: string;
  duration: string;
  price: number;
  discount_price?: number;
  rating: number;
  enrollment_count: number;
  is_published: boolean;
  instructor_name?: string;
  createdAt: string;
}

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // UI Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [applicants, setApplicants] = useState<any[]>([]);

  // Form State
  const [courseFormData, setCourseFormData] = useState({
    title: '',
    description: '',
    category: 'Programming',
    level: 'Beginner',
    duration: '',
    price: '',
    is_published: true,
    enrollment_count: '',
    rating: '',
    review_count: ''
  });

  /* =====================
      CRASH-PROOF FETCH
  ===================== */
  const fetchCourses = async () => {
    try {
      setIsLoading(true);
      // Fetch ALL courses including drafts for Admin
      const res: any = await databaseService.getCourses(true);
      const rawData = Array.isArray(res) ? res : (res?.data || res?.rows || []);

      const normalizedData: Course[] = rawData.map((c: any) => ({
        id: c.id,
        title: c.title || 'Untitled',
        description: c.description || '',
        short_description: c.shortDescription || c.short_description || '',
        category: c.category || 'General',
        level: c.level || 'Beginner',
        duration: c.duration || 'N/A',
        price: parseFloat(c.price) || 0,
        discount_price: c.discountPrice !== undefined ? parseFloat(c.discountPrice) : (c.discount_price ? parseFloat(c.discount_price) : undefined),
        rating: parseFloat(c.rating) || 0,
        enrollment_count: c.enrollmentCount !== undefined ? Number(c.enrollmentCount) : (Number(c.enrollment_count) || 0),
        is_published: c.isPublished !== undefined ? c.isPublished : !!c.is_published,
        createdAt: c.createdAt || c.createdat || new Date().toISOString()
      }));

      setCourses(normalizedData);
    } catch (error) {
      console.error('❌ Failed to fetch courses:', error);
      setCourses([]);
    } finally {
      setIsLoading(false);
    }
  };

  /* =====================
      ADD / EDIT LOGIC (POST/PUT to DB)
  ===================== */
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const payload = {
        title: courseFormData.title,
        description: courseFormData.description,
        short_description: courseFormData.description.substring(0, 100),
        // Convert to lowercase to match typical Postgres Enum definitions
        category: courseFormData.category.toLowerCase(),
        level: courseFormData.level.toUpperCase(),
        duration: courseFormData.duration,
        price: parseFloat(courseFormData.price) || 0,
        is_published: courseFormData.is_published,
        enrollment_count: parseInt(courseFormData.enrollment_count) || 0,
        rating: parseFloat(courseFormData.rating) || 0,
        review_count: parseInt(courseFormData.review_count) || 0,
        thumbnail: null,
        discount_price: null,
        instructor_id: null
      };
      let response;

      if (showEditModal && selectedCourse) {
        // UPDATE: Point to your Update Endpoint (usually /api/courses/:id)
        response = await fetch(`${API_BASE_URL}/api/courses/${selectedCourse.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload),
        });
      } else {
        // CREATE: Points to your backend route: /api/courses
        response = await fetch(`${API_BASE_URL}/api/courses`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload),
        });
      }

      const result = await response.json();

      if (response.ok && result.success) {
        // 2. Clear UI & Reset
        setShowAddModal(false);
        setShowEditModal(false);
        resetForm();

        // 3. RE-FETCH: This pulls the new data (with its permanent DB ID) 
        // and keeps your refresh-proof data intact.
        await fetchCourses();

        alert(showEditModal ? '✅ Course updated!' : '✅ Course saved to Database!');
      } else {
        alert(`❌ Error: ${result.message || 'Failed to save'}`);
      }
    } catch (error) {
      console.error('Save request failed:', error);
      alert('❌ Connection Error: Backend server is unreachable.');
    }
  };

  const resetForm = () => {
    setCourseFormData({
      title: '',
      description: '',
      category: 'Programming',
      level: 'BEGINNER',
      duration: '',
      price: '',
      is_published: true,
      enrollment_count: '',
      rating: '',
      review_count: ''
    });
    setSelectedCourse(null);
  };

  const handleEditClick = (course: Course) => {
    setSelectedCourse(course);
    setCourseFormData({
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      duration: course.duration,
      price: course.price.toString(),
      is_published: course.is_published,
      enrollment_count: course.enrollment_count.toString(),
      rating: course.rating.toString(),
      review_count: (course as any).reviewCount?.toString() || '0'
    });
    setShowEditModal(true);
  };

  /* =====================
      FIXED DELETE LOGIC
  ===================== */
  const handleDeleteCourse = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure? This will permanently remove the course from the Database.'
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem('auth_token');
      // Use the same base URL as your fetchCourses/AddCourse calls
      const response = await fetch(`${API_BASE_URL}/api/courses/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // 1. Success! Update local state so it disappears
        setCourses((prev) => prev.filter((c) => c.id !== id));
        alert('✅ Course deleted from Database.');
      } else {
        // 2. The Backend found an issue (e.g., Foreign Key Constraint)
        alert(`❌ Database Error: ${result.message}`);
      }
    } catch (error) {
      console.error('Delete request failed:', error);
      alert('❌ Connection Error: Backend server did not respond.');
    }
  };
  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchApplicants = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_BASE_URL}/api/admin/enrollments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (result.success) {
        setApplicants(result.data);
        setShowApplicantsModal(true);
      } else {
        console.error('Fetch applicants failed:', result);
        alert(`Failed to fetch applicants: ${result.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error fetching applicants:', error);
      alert(`Error fetching applicants: ${error instanceof Error ? error.message : 'Network error'}`);
    }
  };

  const handleUpdateProgress = async (enrollmentId: string, progress: number) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_BASE_URL}/api/admin/enrollments/${enrollmentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ progress })
      });
      
      let result;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        result = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Server returned non-JSON response (${response.status}): ${text.substring(0, 100)}... Please make sure the server was restarted.`);
      }

      if (response.ok && result?.success) {
        setApplicants(prev => prev.map(app => 
          app.id === enrollmentId 
            ? { ...app, progress } 
            : app
        ));
      } else {
        alert(`Failed to update progress: ${result?.message || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error('Error updating progress:', error);
      alert(`Error updating progress: ${error.message || 'Network Error / Server not restarted'}`);
    }
  };

  /* =====================
      FILTER LOGIC
  ===================== */
  useEffect(() => {
    if (!Array.isArray(courses)) return;

    let result = [...courses];
    if (searchTerm) {
      result = result.filter(c => c.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (selectedCategory !== 'all') {
      result = result.filter(c => c.category === selectedCategory);
    }
    if (selectedLevel !== 'all') {
      result = result.filter(c => c.level.toLowerCase() === selectedLevel.toLowerCase());
    }
    if (selectedStatus !== 'all') {
      const target = selectedStatus === 'published';
      result = result.filter(c => c.is_published === target);
    }
    setFilteredCourses(result);
  }, [courses, searchTerm, selectedCategory, selectedLevel, selectedStatus]);

  const categories = useMemo(() =>
    [...new Set(courses.map(c => c.category))].filter(Boolean),
    [courses]);

  const stats = useMemo(() => {
    const total = courses.length;
    const enrollments = courses.reduce((acc, curr) => acc + curr.enrollment_count, 0);
    const avgRating = total > 0
      ? (courses.reduce((acc, curr) => acc + curr.rating, 0) / total).toFixed(1)
      : '0.0';
    return { total, enrollments, avgRating };
  }, [courses]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <div className="flex gap-2">
          <Button onClick={fetchApplicants} className="bg-blue-600 text-white hover:bg-blue-700">
            <Users className="w-4 h-4 mr-2" /> View Applicants
          </Button>
          <Button onClick={() => { resetForm(); setShowAddModal(true); }} className="bg-orange-600 text-white">
            <Plus className="w-4 h-4 mr-2" /> Add New Course
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Total Courses" value={stats.total} icon={<BookOpen className="text-blue-500" />} />
        <StatCard label="Total Enrollments" value={stats.enrollments.toLocaleString()} icon={<Users className="text-orange-500" />} />
        <StatCard label="Avg Rating" value={stats.avgRating} icon={<Star className="text-yellow-500" />} />
      </div>

      {/* Filter Card */}
      <Card className="p-4 bg-white dark:bg-gray-800 border-0 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="border rounded-lg p-2 dark:bg-gray-700 dark:text-white" onChange={(e) => setSelectedCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <select className="border rounded-lg p-2 dark:bg-gray-700 dark:text-white" onChange={(e) => setSelectedLevel(e.target.value)}>
          <option value="all">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </Card>

      {/* Courses List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-20 text-center text-gray-400">Loading dynamic course data...</div>
        ) : filteredCourses.length === 0 ? (
          <div className="col-span-full py-20 text-center text-gray-400">No courses found matching filters.</div>
        ) : (
          filteredCourses.map(course => (
            <Card key={course.id} className="bg-white dark:bg-gray-800 border-0 shadow-md overflow-hidden flex flex-col">
              <div className="h-3 bg-orange-600" />
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${course.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {course.is_published ? 'Published' : 'Draft'}
                  </span>
                  <span className="text-sm font-bold text-orange-600">₹{course.price}</span>
                </div>
                <h3 className="font-bold text-lg line-clamp-1 dark:text-white">{course.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mt-2">{course.description}</p>

                <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center"><Users className="w-3 h-3 mr-1" /> {course.enrollment_count}</div>
                  <div className="flex items-center"><Star className="w-3 h-3 mr-1 text-yellow-500" /> {course.rating}</div>
                  <div>{course.level}</div>
                </div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => { setSelectedCourse(course); setShowViewModal(true); }}>
                  <Eye className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEditClick(course)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-red-500 hover:bg-red-50 border-red-100"
                  onClick={() => handleDeleteCourse(course.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Add / Edit Modal Combined */}
      <Modal
        isOpen={showAddModal || showEditModal}
        onClose={() => { setShowAddModal(false); setShowEditModal(false); }}
        title={showEditModal ? "Edit Course" : "Add New Course"}
      >
        <form onSubmit={handleSaveCourse} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-white">Title</label>
            <input
              required
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
              value={courseFormData.title}
              onChange={e => setCourseFormData({ ...courseFormData, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-white">Description</label>
            <textarea
              required
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
              rows={3}
              value={courseFormData.description}
              onChange={e => setCourseFormData({ ...courseFormData, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-white">Category</label>
              <select
                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                value={courseFormData.category}
                onChange={e => setCourseFormData({ ...courseFormData, category: e.target.value })}
              >
                <option value="Programming">Programming</option>
                <option value="Design">Design</option>
                <option value="Business">Business</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-white">Level</label>
              <select
                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                value={courseFormData.level}
                onChange={e => setCourseFormData({ ...courseFormData, level: e.target.value })}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-white">Price (₹)</label>
              <input
                type="number"
                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                value={courseFormData.price}
                onChange={e => setCourseFormData({ ...courseFormData, price: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-white">Duration</label>
              <input
                placeholder="e.g. 4 Weeks"
                className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                value={courseFormData.duration}
                onChange={e => setCourseFormData({ ...courseFormData, duration: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <h4 className="col-span-3 text-xs font-bold uppercase text-gray-500 mb-1">Initial Social Proof</h4>
            <div>
              <label className="block text-xs font-medium mb-1 dark:text-white">Enrollments</label>
              <input
                type="number"
                className="w-full p-2 border rounded dark:bg-gray-800 dark:text-white text-sm"
                value={courseFormData.enrollment_count}
                onChange={e => setCourseFormData({ ...courseFormData, enrollment_count: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 dark:text-white">Rating (0-5)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                className="w-full p-2 border rounded dark:bg-gray-800 dark:text-white text-sm"
                value={courseFormData.rating}
                onChange={e => setCourseFormData({ ...courseFormData, rating: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 dark:text-white">Review Count</label>
              <input
                type="number"
                className="w-full p-2 border rounded dark:bg-gray-800 dark:text-white text-sm"
                value={courseFormData.review_count}
                onChange={e => setCourseFormData({ ...courseFormData, review_count: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_published"
              checked={courseFormData.is_published}
              onChange={e => setCourseFormData({ ...courseFormData, is_published: e.target.checked })}
            />
            <label htmlFor="is_published" className="text-sm dark:text-white">Publish Course Immediately</label>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" type="button" onClick={() => { setShowAddModal(false); setShowEditModal(false); }}>Cancel</Button>
            <Button type="submit" className="bg-orange-600 text-white">
              <Save className="w-4 h-4 mr-2" /> {showEditModal ? "Update Course" : "Create Course"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Enrollment Modal */}
      <Modal isOpen={showViewModal} onClose={() => setShowViewModal(false)} title="Course Statistics">
        {selectedCourse && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-orange-50 rounded-lg">
                <p className="text-xs text-orange-600 font-bold uppercase">Enrollments</p>
                <p className="text-2xl font-black">{selectedCourse.enrollment_count}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-xs text-green-600 font-bold uppercase">Est. Revenue</p>
                <p className="text-2xl font-black">₹{(selectedCourse.price * selectedCourse.enrollment_count).toLocaleString()}</p>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-1 dark:text-white">Description</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">{selectedCourse.description}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* View Applicants Modal */}
      <Modal isOpen={showApplicantsModal} onClose={() => setShowApplicantsModal(false)} title="Course Applicants" size="xl">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Progress</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {applicants.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                    No enrollments found.
                  </td>
                </tr>
              ) : (
                applicants.map((app) => (
                  <tr key={app.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                          {app.studentName?.charAt(0) || 'U'}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{app.studentName}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{app.studentEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {app.courseTitle}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-2">
                        <select
                          className="text-xs border rounded p-1 dark:bg-gray-700 dark:text-white dark:border-gray-600 max-w-[120px]"
                          value={app.progress === 100 ? '100' : app.progress > 0 ? '50' : '0'}
                          onChange={(e) => handleUpdateProgress(app.id, Number(e.target.value))}
                        >
                          <option value="0">Not Started</option>
                          <option value="50">Continuing</option>
                          <option value="100">Completed</option>
                        </select>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700 max-w-[120px]">
                          <div 
                            className={`h-1.5 rounded-full ${app.progress === 100 ? 'bg-green-500' : app.progress > 0 ? 'bg-blue-500' : 'bg-gray-400'}`} 
                            style={{ width: `${app.progress || 0}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {new Date(app.enrolledAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}

// Helper StatCard
function StatCard({ label, value, icon }: any) {
  return (
    <Card className="p-6 bg-white dark:bg-gray-800 border-0 shadow-lg flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold dark:text-white">{value}</p>
      </div>
      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">{icon}</div>
    </Card>
  );
}
