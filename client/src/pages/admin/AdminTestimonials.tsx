import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, CheckCircle, XCircle, Star, Image as ImageIcon, Upload, X } from 'lucide-react';
import { Card, Button, Modal, Input, Textarea } from '../../components/ui';
import { databaseService } from '../../services/httpClient';

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState<any | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    text: '',
    rating: 5,
    logoUrl: '',
    isActive: true
  });

  useEffect(() => {
    loadTestimonials();
  }, []);

  const loadTestimonials = async () => {
    setIsLoading(true);
    try {
      const data = await databaseService.getTestimonials();
      setTestimonials(Array.isArray(data) ? data : (data as any)?.data || []);
    } catch (error) {
      console.error('Error loading testimonials:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      company: '',
      text: '',
      rating: 5,
      logoUrl: '',
      isActive: true
    });
    setLogoPreview(null);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (ev) => {
      setLogoPreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload to server
    setIsUploading(true);
    try {
      const result = await databaseService.uploadTestimonialLogo(file);
      setFormData({ ...formData, logoUrl: result.logoUrl });
    } catch (error) {
      console.error('Error uploading logo:', error);
      alert('Failed to upload logo. Please try again.');
      setLogoPreview(null);
    } finally {
      setIsUploading(false);
    }
  };

  const removeLogo = () => {
    setFormData({ ...formData, logoUrl: '' });
    setLogoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await databaseService.createTestimonial(formData);
      setShowAddModal(false);
      resetForm();
      loadTestimonials();
      alert('Testimonial added successfully');
    } catch (error) {
      console.error('Error adding testimonial:', error);
      alert('Failed to add testimonial');
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTestimonial) return;
    try {
      await databaseService.updateTestimonial(selectedTestimonial.id, formData);
      setShowEditModal(false);
      setSelectedTestimonial(null);
      resetForm();
      loadTestimonials();
      alert('Testimonial updated successfully');
    } catch (error) {
      console.error('Error updating testimonial:', error);
      alert('Failed to update testimonial');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this testimonial?')) {
      try {
        await databaseService.deleteTestimonial(id);
        loadTestimonials();
      } catch (error) {
        console.error('Error deleting testimonial:', error);
        alert('Failed to delete testimonial');
      }
    }
  };

  const toggleStatus = async (testimonial: any) => {
    try {
      await databaseService.updateTestimonial(testimonial.id, { isActive: !testimonial.isActive });
      loadTestimonials();
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const openEditModal = (t: any) => {
    setSelectedTestimonial(t);
    setFormData({
      name: t.name,
      company: t.company,
      text: t.text,
      rating: t.rating,
      logoUrl: t.logoUrl || '',
      isActive: t.isActive
    });
    setLogoPreview(t.logoUrl || null);
    setShowEditModal(true);
  };

  // Helper to render the logo in a card
  const renderLogo = (logoUrl: string | null) => {
    if (logoUrl) {
      return (
        <img
          src={logoUrl}
          alt="Company logo"
          className="w-full h-full object-cover"
        />
      );
    }
    return <ImageIcon className="w-6 h-6 text-gray-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Testimonials & Partners
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage client reviews and partner logos shown on the homepage
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Button
            size="sm"
            className="bg-gradient-to-r from-orange-600 to-orange-800 text-white"
            onClick={() => { resetForm(); setShowAddModal(true); }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Testimonial
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
             <Card key={i} className="p-6 bg-white dark:bg-gray-800 h-40 animate-pulse"><div/></Card>
          ))
        ) : testimonials.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500">No testimonials found. Click "Add Testimonial" to create one.</div>
        ) : (
          testimonials.map((t) => (
            <Card key={t.id} className="p-6 bg-white dark:bg-gray-800 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center overflow-hidden border border-gray-200 dark:border-gray-600">
                      {renderLogo(t.logoUrl)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{t.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t.company}</p>
                    </div>
                  </div>
                  <button onClick={() => toggleStatus(t)} className="focus:outline-none">
                    {t.isActive ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : (
                      <XCircle className="w-6 h-6 text-gray-400" />
                    )}
                  </button>
                </div>
                
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => {
                    const fillValue = Math.min(Math.max(t.rating - i, 0), 1);
                    return (
                      <div key={i} className="relative w-4 h-4">
                        <Star className="absolute inset-0 text-gray-300 w-4 h-4" />
                        <div className="absolute inset-0 overflow-hidden" style={{ width: `${fillValue * 100}%` }}>
                          <Star className="text-yellow-400 fill-yellow-400 w-4 h-4" />
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 italic">
                  "{t.text}"
                </p>
              </div>

              <div className="flex space-x-2 border-t border-gray-100 dark:border-gray-700 pt-4 mt-4">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => openEditModal(t)}>
                  <Edit className="w-4 h-4 mr-2" /> Edit
                </Button>
                <Button variant="outline" size="sm" className="text-red-600 border-red-200" onClick={() => handleDelete(t.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showAddModal || showEditModal}
        onClose={() => {
          setShowAddModal(false);
          setShowEditModal(false);
          setSelectedTestimonial(null);
          resetForm();
        }}
        title={selectedTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}
      >
        <form onSubmit={selectedTestimonial ? handleEditSubmit : handleAddSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="e.g. Rajesh Kumar"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Company *</label>
              <Input
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                required
                placeholder="e.g. TechFlow Solutions"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Review Text *</label>
            <Textarea
              value={formData.text}
              onChange={(e) => setFormData({ ...formData, text: e.target.value })}
              required
              rows={4}
              placeholder="The customer's feedback..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Rating (1-5)</label>
              <Input
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
              />
            </div>
          </div>

          {/* Logo Upload Section */}
          <div>
            <label className="block text-sm font-medium mb-2 dark:text-gray-300">Company Logo</label>
            <div className="flex items-start gap-4">
              {/* Preview */}
              <div className="w-20 h-20 rounded-xl bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center overflow-hidden shrink-0">
                {(logoPreview || formData.logoUrl) ? (
                  <img
                    src={logoPreview || formData.logoUrl}
                    alt="Logo preview"
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <ImageIcon className="w-8 h-8 text-gray-400" />
                )}
              </div>

              {/* Upload Controls */}
              <div className="flex-1 space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 rounded-lg text-sm font-medium hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-all border border-orange-200 dark:border-orange-800 disabled:opacity-50"
                  >
                    <Upload className="w-4 h-4" />
                    {isUploading ? 'Uploading...' : 'Choose from Device'}
                  </button>
                  {(logoPreview || formData.logoUrl) && (
                    <button
                      type="button"
                      onClick={removeLogo}
                      className="flex items-center gap-1 px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-sm transition-all"
                    >
                      <X className="w-4 h-4" />
                      Remove
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-gray-400">
                  PNG, JPG, WEBP or GIF • Max 2MB
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="mr-2"
            />
            <label htmlFor="isActive" className="text-sm dark:text-gray-300">Active (Show on homepage)</label>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowAddModal(false);
                setShowEditModal(false);
                setSelectedTestimonial(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-orange-600 text-white" disabled={isUploading}>
              {selectedTestimonial ? 'Save Changes' : 'Add Testimonial'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
