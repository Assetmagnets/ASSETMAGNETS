import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, Search, AlertCircle, CheckCircle, Mail, Filter } from 'lucide-react';
import { Card } from '../../components/ui';
import { API_BASE_URL } from '../../config';

interface BrochureLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  comment: string;
  emailStatus: 'PENDING' | 'SENT' | 'FAILED';
  createdAt: string;
  course: {
    title: string;
  };
}

export default function BrochureLeads() {
  const [leads, setLeads] = useState<BrochureLead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchLeads = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/brochure-leads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setLeads(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch brochure leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleResend = async (id: string) => {
    if (!window.confirm('Are you sure you want to resend the brochure?')) return;
    
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/api/brochure-leads/${id}/resend`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.success) {
        alert('Brochure resent successfully!');
        fetchLeads();
      } else {
        alert(`Failed to resend: ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      alert('Network error while resending brochure');
    }
  };

  const handleExportCSV = () => {
    if (leads.length === 0) return;
    
    const headers = ['Name', 'Email', 'Phone', 'Course', 'Status', 'Date', 'Comment'];
    const csvContent = [
      headers.join(','),
      ...leads.map(lead => [
        `"${lead.name}"`,
        `"${lead.email}"`,
        `"${lead.phone}"`,
        `"${lead.course?.title || 'Unknown'}"`,
        `"${lead.emailStatus}"`,
        `"${new Date(lead.createdAt).toLocaleDateString()}"`,
        `"${lead.comment?.replace(/"/g, '""') || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `brochure-leads-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      lead.course?.title.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === 'ALL' || lead.emailStatus === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <Mail className="text-orange-500" />
            Brochure Leads
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage and track course brochure downloads</p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={fetchLeads}
            className="p-3 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:text-orange-500 transition-colors"
          >
            <RefreshCw size={20} />
          </button>
          <button 
            onClick={handleExportCSV}
            className="flex-1 md:flex-none px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
          >
            <Download size={18} /> Export CSV
          </button>
        </div>
      </div>

      <Card className="p-6 mb-8 bg-white dark:bg-gray-800 border-0 shadow-md rounded-[2rem]">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by name, email, phone or course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white transition-all"
            />
          </div>
          <div className="relative w-full md:w-64">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white appearance-none cursor-pointer transition-all"
            >
              <option value="ALL">All Statuses</option>
              <option value="SENT">Sent</option>
              <option value="FAILED">Failed</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>
        </div>
      </Card>

      <div className="bg-white dark:bg-gray-800 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-bold border-b border-gray-100 dark:border-gray-700">Name / Contact</th>
                <th className="px-6 py-4 font-bold border-b border-gray-100 dark:border-gray-700">Course</th>
                <th className="px-6 py-4 font-bold border-b border-gray-100 dark:border-gray-700">Date</th>
                <th className="px-6 py-4 font-bold border-b border-gray-100 dark:border-gray-700">Status</th>
                <th className="px-6 py-4 font-bold border-b border-gray-100 dark:border-gray-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
                    Loading leads...
                  </td>
                </tr>
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No brochure leads found.
                  </td>
                </tr>
              ) : (
                filteredLeads.map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900 dark:text-white">{lead.name}</div>
                      <div className="text-sm text-gray-500">{lead.email}</div>
                      <div className="text-sm text-gray-500">{lead.phone}</div>
                      {lead.comment && <div className="text-xs text-gray-400 mt-1 italic line-clamp-1 max-w-[200px]" title={lead.comment}>"{lead.comment}"</div>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-200">
                        {lead.course?.title || 'Unknown Course'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {lead.emailStatus === 'SENT' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          <CheckCircle size={12} /> Sent
                        </span>
                      ) : lead.emailStatus === 'FAILED' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                          <AlertCircle size={12} /> Failed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                          <RefreshCw size={12} className="animate-spin" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      {lead.emailStatus === 'FAILED' && (
                        <button 
                          onClick={() => handleResend(lead.id)}
                          className="text-orange-600 hover:text-orange-700 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Resend Email
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
