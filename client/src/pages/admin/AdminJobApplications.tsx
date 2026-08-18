import React, { useEffect, useState } from 'react';
import { FileText, Download, CheckCircle, XCircle, Search, Mail, ExternalLink, RefreshCw } from 'lucide-react';
import { Card, Button, Modal } from '../../components/ui';
import { API_BASE_URL } from '../../config';

interface Applicant {
  name: string;
  email: string;
}

interface Job {
  title: string;
}

interface JobApplication {
  id: string;
  applicant: Applicant;
  job: Job;
  coverLetter: string;
  resumeUrl: string;
  status: 'PENDING' | 'SHORTLISTED' | 'REJECTED';
  applied_at: string;
}

export default function AdminJobApplications() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [filtered, setFiltered] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/jobs/applications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      setApplications(json.data || []);
      setFiltered(json.data || []);
    } catch (err) {
      console.error('Failed to fetch applications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!search) {
      setFiltered(applications);
    } else {
      setFiltered(
        applications.filter(
          app =>
            app.applicant?.name.toLowerCase().includes(search.toLowerCase()) ||
            app.job?.title.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  }, [search, applications]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/jobs/applications/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setApplications(prev =>
          prev.map(app => (app.id === id ? { ...app, status: newStatus as any } : app))
        );
        if (selectedApp && selectedApp.id === id) {
          setSelectedApp({ ...selectedApp, status: newStatus as any });
        }
      } else {
        alert('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SHORTLISTED':
        return <span className="px-3 py-1 text-xs font-semibold text-green-700 bg-green-100 rounded-full">Shortlisted</span>;
      case 'REJECTED':
        return <span className="px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full">Rejected</span>;
      default:
        return <span className="px-3 py-1 text-xs font-semibold text-yellow-700 bg-yellow-100 rounded-full">Pending</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Job Applications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Analyze and decide on candidates easily</p>
        </div>
        <Button variant="outline" onClick={fetchApplications}>
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <Card className="p-4 bg-white dark:bg-gray-800 shadow border-0">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            className="pl-10 w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
            placeholder="Search by applicant name or position..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-b-2 border-orange-500 rounded-full"></div>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white dark:bg-gray-800 border-0 shadow">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No applications found.</p>
        </Card>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Applicant</th>
                  <th className="px-6 py-4 font-medium">Position</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filtered.map(app => (
                  <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900 dark:text-white">{app.applicant?.name || 'Unknown'}</div>
                      <div className="text-gray-500 text-xs">{app.applicant?.email}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-800 dark:text-gray-200">
                      {app.job?.title || 'Unknown Role'}
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                      {new Date(app.applied_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(app.status)}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button size="sm" variant="outline" onClick={() => setSelectedApp(app)}>
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Decision Modal */}
      <Modal
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        title="Application Review"
        size="lg"
      >
        {selectedApp && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                <h4 className="text-xs uppercase text-gray-500 mb-1">Applicant</h4>
                <p className="font-bold text-lg text-gray-900 dark:text-white">{selectedApp.applicant?.name}</p>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 mt-2">
                  <Mail className="w-4 h-4 mr-2" /> {selectedApp.applicant?.email}
                </div>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/10 p-4 rounded-lg">
                <h4 className="text-xs uppercase text-orange-600 mb-1">Applying For</h4>
                <p className="font-bold text-lg text-gray-900 dark:text-white">{selectedApp.job?.title}</p>
                <div className="mt-2">{getStatusBadge(selectedApp.status)}</div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-orange-500" />
                Cover Letter & Details
              </h4>
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono">
                {selectedApp.coverLetter || 'No details provided.'}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
              {selectedApp.resumeUrl ? (
                <a
                  href={selectedApp.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-orange-600 hover:text-orange-700 font-medium text-sm bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-lg transition"
                >
                  <Download className="w-4 h-4 mr-2" /> View / Download Resume
                </a>
              ) : (
                <span className="text-sm text-gray-400">No Resume Attached</span>
              )}

              <div className="flex space-x-3">
                <Button
                  className="bg-green-600 hover:bg-green-700 text-white border-0"
                  onClick={() => handleStatusChange(selectedApp.id, 'SHORTLISTED')}
                >
                  <CheckCircle className="w-4 h-4 mr-2" /> Shortlist
                </Button>
                <Button
                  className="bg-red-600 hover:bg-red-700 text-white border-0"
                  onClick={() => handleStatusChange(selectedApp.id, 'REJECTED')}
                >
                  <XCircle className="w-4 h-4 mr-2" /> Reject
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
