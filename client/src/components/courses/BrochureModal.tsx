import React, { useState } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import Modal from '../ui/Modal';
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
    <Modal isOpen={isOpen} onClose={onClose} title="Download brochure" size="sm">
      <p className="mb-4 text-sm font-medium text-slateText">{course.title}</p>
      {status.type === 'success' ? (
        <div className="text-center py-6">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-charcoal mb-2">Brochure sent</h3>
          <p className="text-slateText">{status.msg}</p>
          <button 
            onClick={onClose}
            className="btn-outline mt-6"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot field - visually hidden */}
          <div className="hidden" aria-hidden="true">
            <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" value={formData.honeypot} onChange={handleChange} />
          </div>

          <div>
            <label htmlFor="brochure-name" className="block text-sm font-medium text-charcoal dark:text-gray-100 mb-1">Full name</label>
            <input
              type="text"
              name="name"
              id="brochure-name"
              aria-required="true"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-xl bg-warm-sand/40 dark:bg-charcoal border ${errors.name ? 'border-red-500' : 'border-warm-divider focus:border-brand-700'} text-charcoal dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-700 transition-colors`}
              placeholder="John Doe"
            />
            {errors.name && <p className="text-functional-error text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="brochure-email" className="block text-sm font-medium text-charcoal dark:text-gray-100 mb-1">Email address</label>
            <input
              type="email"
              name="email"
              id="brochure-email"
              aria-required="true"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-xl bg-warm-sand/40 dark:bg-charcoal border ${errors.email ? 'border-red-500' : 'border-warm-divider focus:border-brand-700'} text-charcoal dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-700 transition-colors`}
              placeholder="john@example.com"
            />
            {errors.email && <p className="text-functional-error text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="brochure-phone" className="block text-sm font-medium text-charcoal dark:text-gray-100 mb-1">Phone number</label>
            <div className="flex gap-2">
              <span className="inline-flex items-center px-4 rounded-xl bg-warm-sand border border-warm-divider text-slateText text-sm">
                +91
              </span>
              <input
                type="tel"
                name="phone"
                id="brochure-phone"
                aria-required="true"
                maxLength={10}
                value={formData.phone}
                onChange={handleChange}
                className={`flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-warm-sand/40 dark:bg-charcoal border ${errors.phone ? 'border-red-500' : 'border-warm-divider focus:border-brand-700'} text-charcoal dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-700 transition-colors`}
                placeholder="9876543210"
              />
            </div>
            {errors.phone && <p className="text-functional-error text-xs mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="brochure-comment" className="block text-sm font-medium text-charcoal dark:text-gray-100 mb-1">Questions (optional)</label>
            <textarea
              name="comment"
              id="brochure-comment"
              value={formData.comment}
              onChange={handleChange}
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl bg-warm-sand/40 dark:bg-charcoal border border-warm-divider focus:border-brand-700 text-charcoal dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-700 transition-colors"
              placeholder="I would like to know about..."
            />
          </div>

          {status.type === 'error' && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-functional-error text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{status.msg}</p>
            </div>
          )}

          <p className="text-xs text-slateText py-2">
            We'll email your brochure and may contact you about this course.
          </p>

          <button
            type="submit"
            disabled={status.loading}
            className="btn-primary w-full gap-2 disabled:opacity-70"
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
    </Modal>
  );
}
