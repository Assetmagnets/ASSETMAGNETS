import React, { useState, useEffect, useRef } from 'react';
import { Card, Button } from '../../components/ui';
import { Award, Plus, Trash2, Mail, Eye, Download } from 'lucide-react';
import { API_BASE_URL } from '../../config';

/**
 * View a PDF from either a Cloudinary URL or a legacy base64 data URI.
 */
const handleViewPdf = (fileUrl: string | undefined) => {
  if (!fileUrl) return;
  try {
    // Legacy base64 data URI — convert to Blob and open
    if (fileUrl.startsWith('data:')) {
      const base64Data = fileUrl.split(',')[1];
      if (!base64Data) throw new Error("Invalid base64 string");
      
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      
      const blobURL = URL.createObjectURL(blob);
      window.open(blobURL, '_blank');
    } else {
      // Cloudinary URL or any HTTP URL — open directly
      window.open(fileUrl, '_blank');
    }
  } catch (e) {
    console.error("Error displaying PDF:", e);
    window.open(fileUrl, '_blank');
  }
};

export default function AdminCertificates() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state — file is stored as a File object (not base64!)
  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [customCourseName, setCustomCourseName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 10 * 1024 * 1024) { // 10MB limit (works on both localhost and production via Cloudinary)
      alert("File size exceeds 10MB limit.");
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [certsRes, usersRes, coursesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/certificates/all`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/admin/users`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/courses`, { credentials: 'include' })
      ]);

      // If any auth-protected request returns 401, session expired — redirect to login
      if (certsRes.status === 401 || usersRes.status === 401) {
        localStorage.removeItem('user_data');
        window.location.href = '/login';
        return;
      }

      const certsData = await certsRes.json();
      const usersData = await usersRes.json();
      const coursesData = await coursesRes.json();

      if (certsData.success) setCertificates(certsData.data);
      if (usersData.success) setStudents(usersData.data.filter((u: any) => u.role === 'STUDENT'));
      if (coursesData.success) setCourses(coursesData.data);
      else {
        const rawCourses = Array.isArray(coursesData) ? coursesData : [];
        setCourses(rawCourses);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Submit certificate using FormData (multipart/form-data).
   * The PDF file is sent as a binary file upload — NOT as base64 in JSON.
   * This bypasses Vercel's 4.5MB JSON body limit because multipart streams
   * are handled differently and the file goes to Cloudinary on the server.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      alert('Please select a certificate PDF file.');
      return;
    }

    try {
      setIsSubmitting(true);

      // Build FormData — sends as multipart/form-data (no base64 encoding!)
      const formPayload = new FormData();
      formPayload.append('studentId', studentId);
      formPayload.append('courseId', courseId);
      if (courseId === 'OTHER') {
        formPayload.append('customCourseName', customCourseName);
      }
      formPayload.append('certificateFile', selectedFile);

      const res = await fetch(`${API_BASE_URL}/api/certificates`, {
        method: 'POST',
        credentials: 'include',
        // Do NOT set Content-Type — browser sets it automatically with the correct boundary
        body: formPayload
      });
      
      // Handle non-JSON responses (Vercel may return plain text for errors)
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text();
        alert(`Server error (${res.status}): ${text || 'Unknown error'}`);
        return;
      }

      const data = await res.json();
      if (data.success) {
        // Reset form
        setStudentId('');
        setCourseId('');
        setCustomCourseName('');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        
        fetchData();
        alert('Certificate issued successfully and email sent!');
      } else {
        alert(data.message || 'Failed to issue certificate');
      }
    } catch (error) {
      console.error('Error issuing certificate:', error);
      alert('An error occurred while issuing the certificate. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certificate?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/certificates/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (error) {
      console.error('Error deleting certificate:', error);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
            <Award className="text-orange-600 w-8 h-8" />
            Certificates Management
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-2">Manage and issue student certificates.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="md:col-span-4 space-y-6">
          <Card className="p-6 border-t-4 border-t-orange-500 shadow-md">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Plus size={20} className="text-orange-500" /> Issue Certificate
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Student</label>
                <select 
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-orange-500"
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
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Select a Course...</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                  <option value="OTHER">Others...</option>
                </select>
              </div>

              {courseId === 'OTHER' && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-orange-600">Custom Course Name</label>
                  <input 
                    required
                    type="text"
                    placeholder="E.g., Python Bootcamp 2026"
                    value={customCourseName}
                    onChange={(e) => setCustomCourseName(e.target.value)}
                    className="w-full px-3 py-2 border border-orange-300 rounded-lg dark:bg-gray-800 dark:border-orange-700 focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">Certificate File (PDF, up to 10MB)</label>
                <input 
                  required
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full bg-orange-600 hover:bg-orange-700 flex justify-center items-center gap-2">
                <Mail size={16} />
                {isSubmitting ? 'Uploading & Issuing...' : 'Issue & Email Student'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="md:col-span-8">
          <Card className="p-0 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-gray-800/80 border-b border-gray-100 dark:border-gray-700">
                  <tr>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">Student</th>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">Course</th>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">Date Issued</th>
                    <th className="p-4 font-bold text-xs text-gray-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {isLoading ? (
                    <tr><td colSpan={4} className="p-8 text-center text-gray-500">Loading...</td></tr>
                  ) : certificates.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-12 text-center">
                        <Award className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
                        <p className="text-gray-500 font-medium">No certificates issued yet.</p>
                      </td>
                    </tr>
                  ) : (
                    certificates.map(cert => (
                      <tr key={cert.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="p-4">
                          <div className="font-bold text-sm text-gray-900 dark:text-white">{cert.student.name}</div>
                          <div className="text-xs text-gray-500">{cert.student.email}</div>
                        </td>
                        <td className="p-4 text-sm font-bold text-gray-900 dark:text-white">{cert.course.title}</td>
                        <td className="p-4 text-sm font-medium text-gray-500">{new Date(cert.issuedAt).toLocaleDateString()}</td>
                        <td className="p-4 text-right flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleViewPdf(cert.fileUrl)}
                            className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                            title="View Certificate"
                          >
                            <Eye size={16} />
                          </button>
                          <a 
                            href={cert.fileUrl} 
                            download={`Certificate-${cert.student.name}-${cert.course.title}.pdf`}
                            className="p-2 text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/40 rounded-lg transition-colors"
                            title="Download Certificate"
                          >
                            <Download size={16} />
                          </a>
                          <button 
                            onClick={() => handleDelete(cert.id)}
                            className="p-2 text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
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
