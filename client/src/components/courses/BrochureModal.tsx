import React, { useState } from 'react';
import { X, Download, AlertCircle, CheckCircle } from 'lucide-react';
import { API_BASE_URL } from '../../config';

interface Course {
  id: string;
  title: string;
}

interface BrochureModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course | null;
}

export default function BrochureModal({ isOpen, onClose, course }: BrochureModalProps) {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', comment: '', honeypot: '' });
  const [status, setStatus] = useState({ loading: false, type: '', msg: '' });
  const [errors, setErrors] = useState({ name: '', email: '', phone: '' });

  if (!isOpen || !course) return null;

  const validate = () => {
    let isValid = true;
    const newErrors = { name: '', email: '', phone: '' };

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Valid email is required';
      isValid = false;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = '10-digit Indian number required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name as keyof typeof errors]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus({ loading: true, type: '', msg: '' });

    try {
      const res = await fetch(`${API_BASE_URL}/api/brochure-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          courseId: course.id
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit request');
      }

      setStatus({ 
        loading: false, 
        type: 'success', 
        msg: 'Brochure sent! Check your inbox and spam folder.' 
      });
      
    } catch (error: any) {
      setStatus({ 
        loading: false, 
        type: 'error', 
        msg: error.message || 'Something went wrong. Please try again later.' 
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-gray-950/80 backdrop-blur-sm">
      <div className="bg-[#1E293B] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-300 border border-gray-700">
        
        {/* Header */}
        <div className="bg-gray-900 p-6 text-white relative border-b border-gray-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white hover:bg-white/10 rounded-full p-2 transition"
          >
            <X size={20} />
          </button>
          <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
            <Download className="w-5 h-5 text-orange-500" />
            Download Brochure
          </h2>
          <p className="text-gray-400 text-sm font-medium line-clamp-1">{course.title}</p>
        </div>

        {/* Body */}
        <div className="p-6">
          {status.type === 'success' ? (
            <div className="text-center py-6">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Success!</h3>
              <p className="text-gray-300">{status.msg}</p>
              <button 
                onClick={onClose}
                className="mt-6 px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot field - visually hidden */}
              <div className="hidden" aria-hidden="true">
                <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" value={formData.honeypot} onChange={handleChange} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 rounded-xl bg-gray-900 border ${errors.name ? 'border-red-500' : 'border-gray-700 focus:border-orange-500'} text-white focus:outline-none focus:ring-1 focus:ring-orange-500 transition-colors`}
                  placeholder="John Doe"
                />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 rounded-xl bg-gray-900 border ${errors.email ? 'border-red-500' : 'border-gray-700 focus:border-orange-500'} text-white focus:outline-none focus:ring-1 focus:ring-orange-500 transition-colors`}
                  placeholder="john@example.com"
                />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Contact Number *</label>
                <div className="flex gap-2">
                  <span className="inline-flex items-center px-4 rounded-xl bg-gray-800 border border-gray-700 text-gray-400 text-sm">
                    +91
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    maxLength={10}
                    value={formData.phone}
                    onChange={handleChange}
                    className={`flex-1 px-4 py-2.5 rounded-xl bg-gray-900 border ${errors.phone ? 'border-red-500' : 'border-gray-700 focus:border-orange-500'} text-white focus:outline-none focus:ring-1 focus:ring-orange-500 transition-colors`}
                    placeholder="9876543210"
                  />
                </div>
                {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Any questions? (Optional)</label>
                <textarea
                  name="comment"
                  value={formData.comment}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-900 border border-gray-700 focus:border-orange-500 text-white focus:outline-none focus:ring-1 focus:ring-orange-500 transition-colors"
                  placeholder="I would like to know about..."
                />
              </div>

              {status.type === 'error' && (
                <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-900/50 rounded-xl text-red-400 text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{status.msg}</p>
                </div>
              )}

              <p className="text-xs text-gray-400 text-center py-2">
                We'll email your brochure and may contact you about this course.
              </p>

              <button
                type="submit"
                disabled={status.loading}
                className="w-full py-3 px-4 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-orange-600/20 flex justify-center items-center gap-2 disabled:opacity-70"
              >
                {status.loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send me the brochure'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
