import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  MapPin,
  Calendar,
  Trash2,
  CheckCircle,
  XCircle,
  Briefcase
} from 'lucide-react';
import { Card, Button, Modal } from '../../components/ui';
import { API_BASE_URL } from '../../config';

/* =========================
   Job Interface
========================= */
interface Job {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  location: string;
  type: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'REMOTE';
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  category: string | null;
  department: string | null;
  experience: string | null;
  deadline: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AdminJobs() {
  /* =========================
     State
  ========================= */
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    requirements: '',
    responsibilities: '',
    location: '',
    type: 'FULL_TIME',
    salaryMin: '',
    salaryMax: '',
    category: '',
    department: '',
    experience: '',
    deadline: '',
    isActive: true
  });

  /* =========================
     Fetch Jobs
  ========================= */
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');

      const res = await fetch(`${API_BASE_URL}/api/jobs`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const json = await res.json();
      setJobs(json.data || []);
      setFilteredJobs(json.data || []);
    } catch (err) {
      console.error('Fetch jobs failed', err);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     Search Filter
  ========================= */
  useEffect(() => {
    if (!search) {
      setFilteredJobs(jobs);
    } else {
      setFilteredJobs(
        jobs.filter(j =>
          j.title.toLowerCase().includes(search.toLowerCase()) ||
          j.location.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  }, [search, jobs]);

  /* =========================
     Submit Job
  ========================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('auth_token');

    const payload = {
      title: jobForm.title,
      description: jobForm.description,
      requirements: jobForm.requirements
        .split(',')
        .map(r => r.trim())
        .filter(Boolean),
      responsibilities: jobForm.responsibilities
        .split(',')
        .map(r => r.trim())
        .filter(Boolean),
      location: jobForm.location,
      type: jobForm.type,
      salaryMin: Number(jobForm.salaryMin),
      salaryMax: Number(jobForm.salaryMax),
      category: jobForm.category,
      department: jobForm.department,
      experience: jobForm.experience,
      deadline: jobForm.deadline,
      isActive: jobForm.isActive
    };

    await fetch(`${API_BASE_URL}/api/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    setShowModal(false);
    setJobForm({
      title: '',
      description: '',
      requirements: '',
      responsibilities: '',
      location: '',
      type: 'FULL_TIME',
      salaryMin: '',
      salaryMax: '',
      category: '',
      department: '',
      experience: '',
      deadline: '',
      isActive: true
    });

    fetchJobs();
  };

  /* =========================
     Delete Job
  ========================= */
  const deleteJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) return;

    const token = localStorage.getItem('auth_token');

    await fetch(`${API_BASE_URL}/api/jobs/${jobId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    fetchJobs();
  };

  /* =========================
     Status Icon
  ========================= */
  const StatusIcon = ({ active }: { active: boolean }) =>
    active ? (
      <span className="flex items-center text-green-600 dark:text-green-400 text-sm font-medium bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full">
        <CheckCircle className="w-3 h-3 mr-1" /> Active
      </span>
    ) : (
      <span className="flex items-center text-gray-500 dark:text-gray-400 text-sm font-medium bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
        <XCircle className="w-3 h-3 mr-1" /> Inactive
      </span>
    );

  // Common Input Styles for Modal
  const inputClass = "w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none placeholder-gray-400 dark:placeholder-gray-500";

  /* =========================
     Render
  ========================= */
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Jobs</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage job postings and applications</p>
        </div>
        <Button
          className="bg-gradient-to-r from-orange-600 to-orange-800 text-white"
          onClick={() => setShowModal(true)}
        >
          <Plus className="w-4 h-4 mr-2" /> Post Job
        </Button>
      </div>

      {/* Search */}
      <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            className="pl-10 w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
            placeholder="Search jobs by title or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </Card>

      {/* Job List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-b-2 border-orange-500 rounded-full"></div>
        </div>
      ) : filteredJobs.length === 0 ? (
        <Card className="p-12 text-center bg-white dark:bg-gray-800 shadow-lg border-0">
          <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No jobs found matching your search.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map(job => (
            <Card
              key={job.id}
              className="p-6 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 border-0 group"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                  {job.title}
                </h3>
                <StatusIcon active={job.isActive} />
              </div>

              <div className="text-sm flex items-center gap-2 text-gray-600 dark:text-gray-300 mb-3">
                <MapPin className="w-4 h-4 text-orange-500" /> {job.location}
                <span className="text-gray-300 dark:text-gray-600">|</span>
                <span className="capitalize">{job.type.replace('_', ' ').toLowerCase()}</span>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                {job.description}
              </p>

              <div className="flex justify-between items-center text-sm border-t border-gray-100 dark:border-gray-700 pt-4 mt-4">
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Salary Range</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    ₹{job.salaryMin?.toLocaleString() ?? 0} – ₹{job.salaryMax?.toLocaleString() ?? 0}
                  </span>
                </div>

                <div className="flex flex-col items-end">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Deadline</span>
                  <span className="flex items-center font-medium text-gray-900 dark:text-white">
                    <Calendar className="w-3 h-3 mr-1" />
                    {job.deadline
                      ? new Date(job.deadline).toLocaleDateString()
                      : 'No deadline'}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300 dark:border-red-900/30 dark:hover:bg-red-900/10"
                  onClick={() => deleteJob(job.id)}
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Post New Job"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job Title *</label>
            <input
              className={inputClass}
              placeholder="e.g. Senior React Developer"
              required
              value={jobForm.title}
              onChange={e => setJobForm({ ...jobForm, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
            <textarea
              className={inputClass}
              placeholder="Detailed job description..."
              required
              rows={3}
              value={jobForm.description}
              onChange={e => setJobForm({ ...jobForm, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Requirements</label>
              <input
                className={inputClass}
                placeholder="React, Node.js (comma separated)"
                value={jobForm.requirements}
                onChange={e => setJobForm({ ...jobForm, requirements: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Responsibilities</label>
              <input
                className={inputClass}
                placeholder="Coding, Testing (comma separated)"
                value={jobForm.responsibilities}
                onChange={e => setJobForm({ ...jobForm, responsibilities: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location *</label>
              <input
                className={inputClass}
                placeholder="e.g. New York / Remote"
                required
                value={jobForm.location}
                onChange={e => setJobForm({ ...jobForm, location: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job Type</label>
              <select
                className={inputClass}
                value={jobForm.type}
                onChange={e => setJobForm({ ...jobForm, type: e.target.value as any })}
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Internship</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Min Salary</label>
              <input
                type="number"
                className={inputClass}
                placeholder="0"
                value={jobForm.salaryMin}
                onChange={e => setJobForm({ ...jobForm, salaryMin: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Salary</label>
              <input
                type="number"
                className={inputClass}
                placeholder="0"
                value={jobForm.salaryMax}
                onChange={e => setJobForm({ ...jobForm, salaryMax: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <input
                className={inputClass}
                placeholder="e.g. Engineering"
                value={jobForm.category}
                onChange={e => setJobForm({ ...jobForm, category: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
              <input
                className={inputClass}
                placeholder="e.g. IT"
                value={jobForm.department}
                onChange={e => setJobForm({ ...jobForm, department: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience</label>
              <input
                className={inputClass}
                placeholder="e.g. 3+ Years"
                value={jobForm.experience}
                onChange={e => setJobForm({ ...jobForm, experience: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deadline</label>
              <input
                type="date"
                className={inputClass}
                value={jobForm.deadline}
                onChange={e => setJobForm({ ...jobForm, deadline: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isActive"
              className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
              checked={jobForm.isActive}
              onChange={e => setJobForm({ ...jobForm, isActive: e.target.checked })}
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Immediately Active
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700 mt-4">
            <Button variant="outline" type="button" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-to-r from-orange-600 to-orange-800 text-white">
              Post Job
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
