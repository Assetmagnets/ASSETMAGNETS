import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen, Plus, Search, Filter, Edit, Trash2, Eye, Download,
  Star, Users, Clock, Play, BarChart3, Save, X, Layers, TrendingUp, Calendar, ChevronRight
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
  thumbnail?: string;
  instructor_name?: string;
  paymentUrl?: string;
  brochureUrl?: string;
  brochureFilename?: string;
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
  const [showLeadsModal, setShowLeadsModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [courseLeads, setCourseLeads] = useState<any[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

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
    review_count: '',
    paymentUrl: '',
    discount_price: '',
    thumbnail: '',
    brochureUrl: '',
    brochureFilename: '',
    brochureFile: null as File | null
  });

  const fetchCourses = async () => {
    try {
      setIsLoading(true);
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
        paymentUrl: c.paymentUrl || c.payment_url || '',
        thumbnail: c.thumbnail || '',
        brochureUrl: c.brochureUrl || c.brochure_url || '',
        brochureFilename: c.brochureFilename || c.brochure_filename || '',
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

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const formData = new FormData();
      formData.append('title', courseFormData.title);
      formData.append('description', courseFormData.description);
      formData.append('short_description', courseFormData.description.substring(0, 100));
      formData.append('category', courseFormData.category.toLowerCase());
      formData.append('level', courseFormData.level.toUpperCase());
      formData.append('duration', courseFormData.duration);
      formData.append('price', (parseFloat(courseFormData.price) || 0).toString());
      formData.append('is_published', String(courseFormData.is_published));
      formData.append('enrollment_count', (parseInt(courseFormData.enrollment_count) || 0).toString());
      formData.append('rating', (parseFloat(courseFormData.rating) || 0).toString());
      formData.append('review_count', (parseInt(courseFormData.review_count) || 0).toString());
      if (courseFormData.paymentUrl) formData.append('paymentUrl', courseFormData.paymentUrl);
      if (courseFormData.thumbnail) formData.append('thumbnail', courseFormData.thumbnail);
      if (courseFormData.discount_price) formData.append('discount_price', courseFormData.discount_price);
      if (courseFormData.brochureFile) formData.append('brochurePdf', courseFormData.brochureFile);
      if (showEditModal && !courseFormData.brochureFilename) formData.append('brochureRemoved', 'true');
      
      let response;
      if (showEditModal && selectedCourse) {
        response = await fetch(`${API_BASE_URL}/api/courses/${selectedCourse.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData,
        });
      } else {
        response = await fetch(`${API_BASE_URL}/api/courses`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData,
        });
      }

      const result = await response.json();
      if (response.ok && (result.success || !result.message)) {
        setShowAddModal(false);
        setShowEditModal(false);
        resetForm();
        await fetchCourses();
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
      review_count: '',
      paymentUrl: '',
      discount_price: '',
      thumbnail: '',
      brochureUrl: '',
      brochureFilename: '',
      brochureFile: null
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
      review_count: (course as any).reviewCount?.toString() || '0',
      paymentUrl: course.paymentUrl || '',
      discount_price: course.discount_price ? course.discount_price.toString() : '',
      thumbnail: course.thumbnail || '',
      brochureUrl: course.brochureUrl || '',
      brochureFilename: course.brochureFilename || '',
      brochureFile: null
    });
    setShowEditModal(true);
  };

  const handleDeleteCourse = async (id: string) => {
    if (!window.confirm('Are you sure? This will permanently remove the course.')) return;
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_BASE_URL}/api/courses/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setCourses((prev) => prev.filter((c) => c.id !== id));
      } else {
        alert(`❌ Database Error: ${result.message}`);
      }
    } catch (error) {
      console.error('Delete request failed:', error);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleViewLeads = async (course: Course) => {
    setSelectedCourse(course);
    setShowLeadsModal(true);
    setLoadingLeads(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/brochure-leads?courseId=${course.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setCourseLeads(data.data);
      } else {
        setCourseLeads([]);
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error);
      setCourseLeads([]);
    } finally {
      setLoadingLeads(false);
    }
  };

  const fetchApplicants = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_BASE_URL}/api/admin/enrollments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setApplicants(result.data);
        setShowApplicantsModal(true);
      }
    } catch (error) {
      console.error('Error fetching applicants:', error);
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
      
      const result = await response.json();
      if (response.ok && result?.success) {
        setApplicants(prev => prev.map(app => 
          app.id === enrollmentId ? { ...app, progress } : app
        ));
      }
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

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
      result = result.filter(c => c.is_published === (selectedStatus === 'published'));
    }
    setFilteredCourses(result);
  }, [courses, searchTerm, selectedCategory, selectedLevel, selectedStatus]);

  const categories = useMemo(() =>
    ['all', ...new Set(courses.map(c => c.category))].filter(Boolean),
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
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-orange-950 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full blur-[100px] -mr-40 -mt-40"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] -ml-32 -mb-32"></div>
        
        <div className="relative flex flex-col lg:flex-row justify-between items-center gap-8">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-black tracking-tight">Courses Arena</h1>
            <p className="text-gray-400 mt-3 text-lg max-w-md">Manage your educational catalog and track global student performance</p>
            
            {/* Stats Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mt-8">
              <div className="px-6 py-3 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-500 leading-none">Total Courses</p>
                  <p className="text-xl font-black mt-1 leading-none">{stats.total}</p>
                </div>
              </div>
              <div className="px-6 py-3 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 flex items-center gap-3">
                <Users className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-500 leading-none">Enrollments</p>
                  <p className="text-xl font-black mt-1 leading-none">{stats.enrollments.toLocaleString()}</p>
                </div>
              </div>
              <div className="px-6 py-3 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 flex items-center gap-3">
                <Star className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-500 leading-none">Avg Rating</p>
                  <p className="text-xl font-black mt-1 leading-none">{stats.avgRating}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={fetchApplicants}
              className="group flex items-center justify-center px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl backdrop-blur-md transition-all font-bold border border-white/10"
            >
              <Users className="w-5 h-5 mr-3 text-blue-400" />
              View Applicants
            </button>
            <button
              onClick={() => { resetForm(); setShowAddModal(true); }}
              className="group flex items-center justify-center px-8 py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl transition-all shadow-xl hover:shadow-orange-600/30 font-bold"
            >
              <Plus className="w-5 h-5 mr-3 group-hover:rotate-90 transition-transform duration-300" />
              Add New Course
            </button>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-orange-500 transition-colors" />
          <input
            type="text"
            placeholder="Search by title, category, or instructor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-800 border-0 rounded-2xl shadow-sm focus:ring-2 focus:ring-orange-500 dark:text-white transition-all ring-1 ring-gray-100 dark:ring-gray-700"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide shrink-0">
          <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-gray-800 rounded-2xl shadow-sm ring-1 ring-gray-100 dark:ring-gray-700">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-bold capitalize transition-all whitespace-nowrap ${
                  selectedCategory === cat 
                  ? 'bg-orange-600 text-white shadow-md' 
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-[450px] bg-white dark:bg-gray-800 rounded-3xl animate-pulse"></div>
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-sm border border-dashed border-gray-300 dark:border-gray-700">
          <div className="w-24 h-24 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6">
            <Layers className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white">No courses match your criteria</h3>
          <p className="text-gray-500 mt-2">Try clearing your filters or adding a new course.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map(course => (
            <Card key={course.id} className="group flex flex-col h-full bg-white dark:bg-gray-800 border-0 shadow-sm hover:shadow-2xl rounded-[2rem] overflow-hidden transition-all duration-500 transform hover:-translate-y-2">
              {/* Card Header (Thumbnail) */}
              <div className="relative h-48 bg-gradient-to-br from-orange-100 to-orange-50 dark:from-gray-700 dark:to-gray-600 overflow-hidden">
                {course.thumbnail ? (
                  <img 
                    src={course.thumbnail.startsWith('http') || course.thumbnail.startsWith('data:') ? course.thumbnail : `${API_BASE_URL}${course.thumbnail}`}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center opacity-30">
                    <BookOpen className="w-20 h-20 text-orange-600" />
                  </div>
                )}
                
                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="px-4 py-1.5 bg-white/90 backdrop-blur-md text-gray-900 text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm">
                    {course.category}
                  </span>
                </div>
                
                <div className="absolute top-4 right-4 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                  <span className={`px-4 py-1.5 ${course.is_published ? 'bg-green-500' : 'bg-amber-500'} text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg`}>
                    {course.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>

                <div className="absolute -bottom-6 right-6">
                  <div className="px-6 py-3 bg-orange-600 text-white rounded-2xl shadow-xl font-black text-xl">
                    ₹{course.price}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-8 pt-10 flex-1 flex flex-col">
                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-3 line-clamp-1 group-hover:text-orange-600 transition-colors leading-tight">
                  {course.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-6 flex-1">
                  {course.description}
                </p>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-2 py-4 border-t border-b border-gray-50 dark:border-gray-700 mb-6">
                  <div className="text-center">
                    <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Students</p>
                    <div className="flex items-center justify-center gap-1 text-sm font-black dark:text-white">
                      <Users className="w-3 h-3 text-orange-500" />
                      {course.enrollment_count}
                    </div>
                  </div>
                  <div className="text-center border-x border-gray-100 dark:border-gray-700 px-2">
                    <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Rating</p>
                    <div className="flex items-center justify-center gap-1 text-sm font-black dark:text-white">
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      {course.rating}
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Level</p>
                    <div className="text-[10px] font-black text-gray-900 dark:text-white uppercase truncate">
                      {course.level}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  <button 
                    onClick={() => { setSelectedCourse(course); setShowViewModal(true); }}
                    className="flex-1 min-w-[30%] py-2.5 bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-600 dark:text-gray-300 hover:text-blue-600 rounded-xl transition-all font-bold flex items-center justify-center text-sm"
                  >
                    <Eye className="w-4 h-4 mr-1.5" /> View
                  </button>
                  <button 
                    onClick={() => handleViewLeads(course)}
                    className="flex-1 min-w-[30%] py-2.5 bg-gray-50 dark:bg-gray-700/50 hover:bg-orange-50 dark:hover:bg-orange-900/20 text-gray-600 dark:text-gray-300 hover:text-orange-600 rounded-xl transition-all font-bold flex items-center justify-center text-sm"
                  >
                    <Users className="w-4 h-4 mr-1.5" /> Leads
                  </button>
                  <button 
                    onClick={() => handleEditClick(course)}
                    className="flex-1 min-w-[30%] py-2.5 bg-gray-50 dark:bg-gray-700/50 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-gray-600 dark:text-gray-300 hover:text-yellow-600 rounded-xl transition-all font-bold flex items-center justify-center text-sm"
                  >
                    <Edit className="w-4 h-4 mr-1.5" /> Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteCourse(course.id)}
                    className="p-2.5 bg-gray-50 dark:bg-gray-700/50 hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 rounded-xl transition-all flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={showAddModal || showEditModal}
        onClose={() => { setShowAddModal(false); setShowEditModal(false); }}
        title={showEditModal ? "Update Course" : "Onboard New Course"}
        size="lg"
      >
        <form onSubmit={handleSaveCourse} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Course Thumbnail Image</label>
              <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <input
                    type="url"
                    placeholder="Enter Image URL or Upload File"
                    className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border outline-none text-sm"
                    value={courseFormData.thumbnail}
                    onChange={e => setCourseFormData({ ...courseFormData, thumbnail: e.target.value })}
                  />
                </div>
                <div className="relative w-full md:w-auto">
                  <input 
                    type="file" 
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setCourseFormData({ ...courseFormData, thumbnail: reader.result as string });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <div className="w-full md:w-auto px-5 py-4 bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400 rounded-2xl font-bold cursor-pointer hover:bg-orange-200 dark:hover:bg-orange-900/50 transition-colors whitespace-nowrap text-center text-sm">
                    Upload File
                  </div>
                </div>
              </div>
              {courseFormData.thumbnail && (
                <div className="mt-4 rounded-2xl overflow-hidden h-40 w-full md:w-2/3 border border-gray-200 dark:border-gray-800 relative group bg-black/5 dark:bg-black/20 flex items-center justify-center">
                  <img src={courseFormData.thumbnail} alt="Preview" className="w-full h-full object-contain" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      type="button"
                      onClick={() => setCourseFormData({ ...courseFormData, thumbnail: '' })}
                      className="text-white font-bold text-xs bg-red-600 px-4 py-2 rounded-xl"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Brochure (PDF)</label>
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative w-full md:w-auto">
                  <input 
                    type="file" 
                    accept=".pdf"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && file.size <= 10 * 1024 * 1024 && file.type === 'application/pdf') {
                        setCourseFormData({ ...courseFormData, brochureFile: file, brochureFilename: file.name });
                      } else if (file) {
                        alert('Please upload a PDF file under 10MB.');
                        e.target.value = '';
                      }
                    }}
                  />
                  <div className="w-full md:w-auto px-5 py-3 bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 rounded-xl font-bold cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors whitespace-nowrap text-center text-sm border border-gray-200 dark:border-gray-700">
                    {courseFormData.brochureFilename ? 'Replace PDF' : 'Upload PDF'}
                  </div>
                </div>
                {courseFormData.brochureFilename && (
                  <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                    <span className="font-medium truncate max-w-[200px]">{courseFormData.brochureFilename}</span>
                    <button
                      type="button"
                      onClick={() => setCourseFormData({ ...courseFormData, brochureFile: null, brochureFilename: '', brochureUrl: '' })}
                      className="text-red-500 hover:text-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Full Title</label>
              <input
                required
                className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all text-lg font-bold"
                value={courseFormData.title}
                onChange={e => setCourseFormData({ ...courseFormData, title: e.target.value })}
                placeholder="e.g. Masterclass in Generative AI"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Description</label>
              <textarea
                required
                className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all resize-none min-h-[120px]"
                value={courseFormData.description}
                onChange={e => setCourseFormData({ ...courseFormData, description: e.target.value })}
                placeholder="What will students learn in this arena?"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Vertical/Category</label>
              <select
                className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border outline-none appearance-none cursor-pointer"
                value={courseFormData.category}
                onChange={e => setCourseFormData({ ...courseFormData, category: e.target.value })}
              >
                <option value="Programming">Programming</option>
                <option value="Design">Design</option>
                <option value="Business">Business</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Mastery Level</label>
              <select
                className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border outline-none appearance-none cursor-pointer"
                value={courseFormData.level}
                onChange={e => setCourseFormData({ ...courseFormData, level: e.target.value })}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Cost (INR)</label>
              <input
                type="number"
                className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border outline-none font-bold text-xl"
                value={courseFormData.price}
                onChange={e => setCourseFormData({ ...courseFormData, price: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Discount Price</label>
              <input
                type="number"
                className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border outline-none font-bold text-xl"
                value={courseFormData.discount_price}
                onChange={e => setCourseFormData({ ...courseFormData, discount_price: e.target.value })}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Duration Profile</label>
              <input
                placeholder="e.g. 4 Weeks / 40 Hours"
                className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border outline-none"
                value={courseFormData.duration}
                onChange={e => setCourseFormData({ ...courseFormData, duration: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase text-gray-400 mb-2 tracking-widest">Razorpay Payment Link (Optional)</label>
              <input
                type="url"
                placeholder="e.g. https://rzp.io/l/xyz123"
                className="w-full px-5 py-4 border-gray-100 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all font-medium text-blue-600 dark:text-blue-400"
                value={courseFormData.paymentUrl}
                onChange={e => setCourseFormData({ ...courseFormData, paymentUrl: e.target.value })}
              />
              <p className="text-[10px] text-gray-500 mt-2">Paste the static payment link generated from your Razorpay Dashboard here. Students will be redirected to this link when they click "Enroll".</p>
            </div>
          </div>

          <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-700">
            <h4 className="text-xs font-black uppercase text-orange-600 mb-4 tracking-widest flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Performance Mock Stats
            </h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-1">Enrolled</label>
                <input
                  type="number"
                  className="w-full p-3 border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-800 dark:text-white text-sm font-bold"
                  value={courseFormData.enrollment_count}
                  onChange={e => setCourseFormData({ ...courseFormData, enrollment_count: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-1">Rating</label>
                <input
                  type="number"
                  step="0.1"
                  className="w-full p-3 border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-800 dark:text-white text-sm font-bold"
                  value={courseFormData.rating}
                  onChange={e => setCourseFormData({ ...courseFormData, rating: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-1">Reviews</label>
                <input
                  type="number"
                  className="w-full p-3 border-gray-200 dark:border-800 rounded-xl bg-white dark:bg-gray-800 dark:text-white text-sm font-bold"
                  value={courseFormData.review_count}
                  onChange={e => setCourseFormData({ ...courseFormData, review_count: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 py-2">
            <div 
              onClick={() => setCourseFormData({ ...courseFormData, is_published: !courseFormData.is_published })}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${courseFormData.is_published ? 'bg-orange-600' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${courseFormData.is_published ? 'left-7' : 'left-1'}`}></div>
            </div>
            <label className="text-sm font-bold dark:text-white cursor-pointer select-none">Make this course live immediately</label>
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button variant="ghost" type="button" className="px-8" onClick={() => { setShowAddModal(false); setShowEditModal(false); }}>Cancel</Button>
            <button 
              type="submit"
              className="px-10 py-4 bg-orange-600 text-white font-black rounded-2xl shadow-xl hover:shadow-orange-600/30 transition-all active:scale-95"
            >
              <div className="flex items-center gap-2">
                <Save className="w-5 h-5" />
                {showEditModal ? "Sync Updates" : "Confirm Onboarding"}
              </div>
            </button>
          </div>
        </form>
      </Modal>

      {/* Status Modal */}
      <Modal isOpen={showViewModal} onClose={() => setShowViewModal(false)} title="Analytics Intelligence">
        {selectedCourse && (
          <div className="space-y-8 p-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-8 bg-orange-50 dark:bg-orange-950/20 rounded-[2rem] border border-orange-100 dark:border-orange-900/30 text-center">
                <p className="text-[10px] text-orange-600 font-black uppercase tracking-widest mb-2">Total Enrollments</p>
                <p className="text-5xl font-black text-gray-900 dark:text-white leading-none">{selectedCourse.enrollment_count}</p>
                <div className="flex items-center justify-center gap-1 text-xs text-orange-600 font-bold mt-4">
                  <TrendingUp className="w-3 h-3" /> +12% this week
                </div>
              </div>
              <div className="p-8 bg-blue-50 dark:bg-blue-950/20 rounded-[2rem] border border-blue-100 dark:border-blue-900/30 text-center">
                <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mb-2">Platform Revenue</p>
                <p className="text-5xl font-black text-gray-900 dark:text-white leading-none">₹{(selectedCourse.price * selectedCourse.enrollment_count).toLocaleString()}</p>
                <div className="flex items-center justify-center gap-1 text-xs text-blue-600 font-bold mt-4">
                  <BarChart3 className="w-3 h-3" /> Growth stable
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-[2rem]">
              <h4 className="font-black text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-500" /> Catalog Details
              </h4>
              <div className="space-y-4">
                <div className="flex justify-between text-sm py-2 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 font-bold uppercase text-[10px]">Onboarded On</span>
                  <span className="font-bold dark:text-white">{new Date(selectedCourse.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between text-sm py-2 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 font-bold uppercase text-[10px]">Content Level</span>
                  <span className="font-bold text-orange-600 uppercase tracking-tighter">{selectedCourse.level}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-bold uppercase text-[10px] block mb-2">Abstract</span>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed font-medium">{selectedCourse.description}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Applicants Table Modal */}
      <Modal isOpen={showApplicantsModal} onClose={() => setShowApplicantsModal(false)} title="Student Learning Hub" size="xl">
        <div className="p-2">
          <div className="bg-white dark:bg-gray-800 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50">
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Student Identity</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Program Title</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Live Progress</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Enrolled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {applicants.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-16 text-center">
                         <p className="text-gray-400 font-bold italic">No active learning artifacts found.</p>
                      </td>
                    </tr>
                  ) : (
                    applicants.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-sm font-black text-white shadow-lg overflow-hidden">
                              {app.studentAvatar ? <img src={app.studentAvatar} className="w-full h-full object-cover" /> : app.studentName?.charAt(0)}
                            </div>
                            <div>
                              <div className="text-sm font-black text-gray-900 dark:text-white leading-none">{app.studentName}</div>
                              <div className="text-xs text-gray-400 font-bold mt-1.5">{app.studentEmail}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-sm font-bold text-gray-700 dark:text-gray-300 line-clamp-1">{app.courseTitle}</span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-2 min-w-[140px]">
                            <select
                              className="text-[10px] font-black uppercase tracking-wider border-0 bg-gray-100 dark:bg-gray-900 rounded-lg py-1.5 px-3 focus:ring-1 focus:ring-orange-500 outline-none cursor-pointer"
                              value={app.progress === 100 ? '100' : app.progress > 0 ? '50' : '0'}
                              onChange={(e) => handleUpdateProgress(app.id, Number(e.target.value))}
                            >
                              <option value="0">Initialize</option>
                              <option value="50">Ongoing</option>
                              <option value="100">Validated</option>
                            </select>
                            <div className="w-full bg-gray-100 dark:bg-gray-900 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${app.progress === 100 ? 'bg-green-500' : app.progress > 0 ? 'bg-blue-500' : 'bg-gray-300'}`} 
                                style={{ width: `${app.progress || 0}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <span className="text-xs font-black text-gray-500 uppercase">{new Date(app.enrolledAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Modal>

      {/* Brochure Leads Modal */}
      <Modal isOpen={showLeadsModal} onClose={() => setShowLeadsModal(false)} title={`Brochure Leads: ${selectedCourse?.title || ''}`} size="xl">
        <div className="p-2">
          <div className="bg-white dark:bg-gray-800 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50">
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Contact Identity</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Phone</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Date</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {loadingLeads ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-16 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
                        <p className="text-gray-400 font-bold italic">Loading leads...</p>
                      </td>
                    </tr>
                  ) : courseLeads.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-16 text-center">
                        <p className="text-gray-400 font-bold italic">No brochure leads found for this course.</p>
                      </td>
                    </tr>
                  ) : (
                    courseLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex flex-col">
                            <div className="text-sm font-black text-gray-900 dark:text-white">{lead.name}</div>
                            <div className="text-xs text-gray-500 font-bold">{lead.email}</div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{lead.phone}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xs font-black text-gray-500 uppercase">{new Date(lead.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${lead.emailStatus === 'SENT' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : lead.emailStatus === 'FAILED' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                            {lead.emailStatus}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
