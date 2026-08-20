import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, Button } from '../components/ui';
import { User, Mail, Shield, Calendar, Phone, Briefcase, Camera, Edit2, Lock, Save, X, BookOpen, Clock, CheckCircle } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  
  // Local state for editing Profile
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    company: user?.company || '',
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        if (!token) return;
        const res = await fetch(`${API_BASE_URL}/api/courses/my-courses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setEnrolledCourses(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingCourses(false);
      }
    };

    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        if (!token) return;
        const res = await fetch(`${API_BASE_URL}/api/jobs/my-applications`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setMyApplications(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingApps(false);
      }
    };

    if (user) {
      fetchCourses();
      fetchApplications();
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAvatarFile(e.target.files[0]);
      setAvatarPreview(URL.createObjectURL(e.target.files[0]));
      // Automatically trigger edit mode if they change avatar
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('company', formData.company);
      if (avatarFile) {
        formDataToSend.append('avatar', avatarFile);
      }

      const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      });

      const data = await res.json();
      if (data.success) {
        updateUser(data.data);
        setIsEditing(false);
      } else {
        alert(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Profile update error', error);
      alert('Failed to update profile due to a network error.');
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setAvatarFile(null);
    setAvatarPreview(null);
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      company: user?.company || '',
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] pt-20 pb-12 px-4 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Banner Segment */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-orange-600 via-orange-500 to-yellow-500 h-64 shadow-2xl">
          <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-gray-50 dark:from-gray-900 to-transparent"></div>
        </div>

        {/* Profile Card Header */}
        <div className="relative -mt-32 px-4 md:px-8">
          <Card className="flex flex-col md:flex-row items-center md:items-end gap-6 p-6 md:p-8 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-white/20 dark:border-gray-700 shadow-xl rounded-3xl">
            
            {/* Avatar Profile Picture */}
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-orange-400 to-orange-600 p-1 shadow-inner shadow-orange-900/20 transform hover:-translate-y-2 transition-transform duration-300">
                <div className="w-full h-full rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                  {avatarPreview || user?.avatar ? (
                    <img src={avatarPreview || user?.avatar || undefined} alt={user?.name || 'User'} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-orange-500 to-orange-700">
                      {(user?.name || 'U').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <label 
                className="absolute bottom-2 right-2 p-2 bg-gray-900 text-white rounded-xl shadow-lg cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity hover:bg-orange-600"
                title="Change Avatar"
              >
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>

            {/* Profile Info Header */}
            <div className="flex-1 text-center md:text-left mb-2 md:mb-0">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
                {user.name}
              </h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-sm font-semibold rounded-full flex items-center">
                  <Shield className="w-3 h-3 mr-1.5" />
                  {user.role}
                </span>
                <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-semibold rounded-full flex items-center">
                  {user.is_approved ? 'Verified Account' : 'Pending Verification'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 w-full md:w-auto mt-4 md:mt-0">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={cancelEdit} className="flex-1 md:flex-none hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 border-red-200 dark:border-red-900/50">
                    <X className="w-4 h-4 mr-2" /> Cancel
                  </Button>
                  <Button onClick={handleSave} className="flex-1 md:flex-none bg-orange-600 text-white hover:bg-orange-700">
                    <Save className="w-4 h-4 mr-2" /> Save
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)} className="flex-1 md:flex-none transition-all shadow-md bg-white text-gray-800 hover:bg-gray-50 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700">
                  <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Info Column */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="p-8 bg-white dark:bg-gray-800 border-0 shadow-lg rounded-3xl">
              <h2 className="text-xl font-bold dark:text-white mb-6 flex items-center">
                <User className="w-5 h-5 mr-3 text-orange-500" />
                Personal Information
              </h2>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Full Name</label>
                  {isEditing ? (
                    <input 
                      type="text" 
                      name="name" 
                      value={formData.name} 
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500 transition-all dark:text-white" 
                    />
                  ) : (
                    <p className="text-lg font-medium dark:text-gray-200">{user.name}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email Address</label>
                  <p className="text-lg font-medium dark:text-gray-400 text-gray-500 truncate flex items-center gap-2">
                     <Mail className="w-4 h-4 text-gray-400" />
                     {user.email}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Phone Number</label>
                  {isEditing ? (
                    <input 
                      type="tel" 
                      name="phone" 
                      value={formData.phone} 
                      onChange={handleInputChange}
                      placeholder="Add phone..."
                      className="w-full bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500 transition-all dark:text-white" 
                    />
                  ) : (
                    <p className="text-lg font-medium dark:text-gray-200 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {user.phone || <em className="text-gray-400 text-sm font-normal">Not provided</em>}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Company / Institute</label>
                  {isEditing ? (
                    <input 
                      type="text" 
                      name="company" 
                      value={formData.company} 
                      onChange={handleInputChange}
                      placeholder="Add company..."
                      className="w-full bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500 transition-all dark:text-white" 
                    />
                  ) : (
                    <p className="text-lg font-medium dark:text-gray-200 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-gray-400" />
                      {user.company || <em className="text-gray-400 text-sm font-normal">Not provided</em>}
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* My Enrolled Courses Section */}
            <Card className="p-8 bg-white dark:bg-gray-800 border-0 shadow-lg rounded-3xl">
              <h2 className="text-xl font-bold dark:text-white mb-6 flex items-center">
                <BookOpen className="w-5 h-5 mr-3 text-orange-500" />
                My Enrolled Courses
              </h2>
              
              {loadingCourses ? (
                 <div className="flex justify-center py-8">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                 </div>
              ) : enrolledCourses.length === 0 ? (
                 <div className="text-center py-8 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                   <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                   <p className="text-gray-500 dark:text-gray-400">You haven't enrolled in any courses yet.</p>
                   <Button variant="outline" className="mt-4 border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => window.location.href = '/courses'}>
                     Explore Courses
                   </Button>
                 </div>
              ) : (
                 <div className="space-y-4">
                   {enrolledCourses.map((course) => (
                     <div key={course.id} className="flex flex-col sm:flex-row items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-orange-300 transition-colors">
                        <div className="flex items-center gap-4 w-full sm:w-auto mb-4 sm:mb-0">
                          <div className="w-16 h-16 rounded-xl bg-orange-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                            {course.thumbnail ? (
                              <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover rounded-xl" />
                            ) : (
                              <BookOpen className="w-8 h-8 text-orange-500" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg">{course.title}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
                              <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" /> Enrolled {new Date(course.completedAt || Date.now()).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="w-full sm:w-auto flex flex-col items-end">
                           <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{course.progress}%</span>
                              {course.progress === 100 && <CheckCircle className="w-4 h-4 text-green-500" />}
                           </div>
                           <div className="w-full sm:w-32 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                             <div className="h-full bg-orange-500 rounded-full" style={{ width: `${course.progress}%` }}></div>
                           </div>
                        </div>
                     </div>
                   ))}
                 </div>
              )}
            </Card>

            {/* My Job Applications Section */}
            <Card className="p-8 bg-white dark:bg-gray-800 border-0 shadow-lg rounded-3xl mt-8">
              <h2 className="text-xl font-bold dark:text-white mb-6 flex items-center">
                <Briefcase className="w-5 h-5 mr-3 text-orange-500" />
                My Job Applications
              </h2>
              
              {loadingApps ? (
                 <div className="flex justify-center py-8">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                 </div>
              ) : myApplications.length === 0 ? (
                 <div className="text-center py-8 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                   <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                   <p className="text-gray-500 dark:text-gray-400">You haven't applied to any jobs yet.</p>
                   <Button variant="outline" className="mt-4 border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => window.location.href = '/careers'}>
                     Explore Careers
                   </Button>
                 </div>
              ) : (
                 <div className="space-y-4">
                   {myApplications.map((app) => (
                     <div key={app.id} className="flex flex-col sm:flex-row items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-orange-300 transition-colors">
                        <div className="flex items-center gap-4 w-full sm:w-auto mb-4 sm:mb-0">
                          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shrink-0">
                             <Briefcase className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg">{app.job?.title || 'Unknown Job'}</h3>
                            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-1">
                              <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" /> Applied {new Date(app.applied_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="w-full sm:w-auto flex justify-end">
                            <span className={`px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${
                              app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                              app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                              'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                              {app.status}
                            </span>
                        </div>
                     </div>
                   ))}
                 </div>
              )}
            </Card>

          </div>

          {/* Sidebar / Security Column */}
          <div className="space-y-8">
            <Card className="p-8 bg-white dark:bg-gray-800 border-0 shadow-lg rounded-3xl">
              <h2 className="text-xl font-bold dark:text-white mb-6 flex items-center">
                <Shield className="w-5 h-5 mr-3 text-orange-500" />
                Account Details
              </h2>
              
              <ul className="space-y-6">
                <li className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700/50 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-orange-100 dark:bg-gray-700 p-2 rounded-lg">
                      <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-0.5">Member Since</p>
                      <p className="text-sm font-medium dark:text-gray-300">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        }) : 'N/A'}
                      </p>
                    </div>
                  </div>
                </li>
                
                <li className="flex justify-between items-center pt-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg">
                      <Lock className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium dark:text-gray-200">Password</p>
                      <p className="text-xs text-gray-400 mt-0.5">Last changed recently</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => alert('Password resetting feature is coming soon.')} className="text-xs dark:bg-gray-800">
                    Change
                  </Button>
                </li>
              </ul>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
