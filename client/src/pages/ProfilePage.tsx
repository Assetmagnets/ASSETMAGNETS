import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, Button } from '../components/ui';
import { User, Mail, Shield, Calendar, Phone, Briefcase, Camera, Edit2, Lock, Save, X } from 'lucide-react';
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setIsEditing(false);
    // Future: implement API update endpoint
    /*
      await fetch(`${API_BASE_URL}/api/auth/profile`, ...)
    */
    // For now, we update local context directly 
    updateUser({
      name: formData.name,
      phone: formData.phone,
      company: formData.company
    });
  };

  const cancelEdit = () => {
    setIsEditing(false);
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
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-orange-500 to-orange-700">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <button 
                className="absolute bottom-2 right-2 p-2 bg-gray-900 text-white rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-orange-600"
                title="Change Avatar"
              >
                <Camera className="w-4 h-4" />
              </button>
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
