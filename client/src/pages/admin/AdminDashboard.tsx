import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  Users,
  BookOpen,
  Briefcase,
  Eye,
  Plus,
  Download,
  BarChart3,
  UserCheck,
  AlertCircle,
  CheckCircle,
  Clock,
  AlertTriangle,
  IndianRupee
} from 'lucide-react';
import { Card, Button, Modal } from '../../components/ui';
import { API_BASE_URL } from '../../config';

// --- Interfaces ---
interface DashboardStats {
  totalUsers: number;
  totalCourses: number;
  totalJobs: number;
  totalRevenue: number;
  newUsersThisMonth: number;
  activeJobs: number;
  completedCourses: number;
  pendingApplications: number;
  totalApplications: number;
  totalEnrollments: number;
}

interface RecentActivity {
  id: string;
  type: 'user' | 'course' | 'job' | 'application';
  action: string;
  user: string;
  timestamp: string;
  status: 'success' | 'pending' | 'error';
  resumeUrl?: string;
  coverLetter?: string;
}

export default function AdminDashboard() {
  // --- State ---
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalCourses: 0,
    totalJobs: 0,
    totalRevenue: 0,
    newUsersThisMonth: 0,
    activeJobs: 0,
    completedCourses: 0,
    pendingApplications: 0,
    totalApplications: 0,
    totalEnrollments: 0
  });

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);

  // --- PDF Export Handler ---
  const handleExportReport = () => {
    try {
      console.log('📊 Generating Dashboard PDF...');
      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text("Admin Dashboard Report", 14, 22);

      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

      const statsData = [
        ["Total Users", stats.totalUsers.toLocaleString()],
        ["Total Courses", stats.totalCourses.toLocaleString()],
        ["Total Jobs", stats.totalJobs.toLocaleString()],
        ["Active Jobs", stats.activeJobs.toLocaleString()],
        ["Total Revenue", `₹${stats.totalRevenue.toLocaleString()}`],
      ];

      autoTable(doc, {
        head: [['Metric', 'Value']],
        body: statsData,
        startY: 40,
        theme: 'grid',
        headStyles: { fillColor: [234, 88, 12] },
      });

      if (recentActivity.length > 0) {
        const finalY = (doc as any).lastAutoTable.finalY || 100;
        doc.text("Recent Activity", 14, finalY + 15);

        const activityRows = recentActivity.map(item => [
          new Date(item.timestamp).toLocaleDateString(),
          item.action,
          item.user,
          item.status.toUpperCase()
        ]);

        autoTable(doc, {
          head: [['Date', 'Action', 'User', 'Status']],
          body: activityRows,
          startY: finalY + 20,
          theme: 'striped'
        });
      }

      doc.save(`dashboard_report_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error('❌ Export failed:', error);
      alert(`Export failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  };

  // --- View PDF Handler ---
  const handleViewPdf = (base64String: string | undefined) => {
    if (!base64String) return;
    try {
      if (base64String.startsWith('data:')) {
        const base64Data = base64String.split(',')[1];
        if (!base64Data) throw new Error("Invalid base64 string");
        
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        
        const fileURL = URL.createObjectURL(blob);
        window.open(fileURL, '_blank');
      } else {
        // Fallback for regular URLs
        window.open(base64String, '_blank');
      }
    } catch (e) {
      console.error("Error displaying PDF:", e);
      window.open(base64String, '_blank');
    }
  };

  // --- Data Fetching Logic ---
  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem('auth_token');
        if (!token) {
          throw new Error("No authentication token found. Please log in.");
        }

        // 1. Fetch Stats
        const statsResponse = await fetch(`${API_BASE_URL}/api/admin/stats`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (statsResponse.ok) {
          const statsResult = await statsResponse.json();
          if (statsResult.success && statsResult.data) {
            setStats({
              totalUsers: Number(statsResult.data.totalUsers) || 0,
              totalCourses: Number(statsResult.data.totalCourses) || 0,
              totalJobs: Number(statsResult.data.totalJobs) || 0,
              totalRevenue: Number(statsResult.data.totalRevenue) || 0,
              newUsersThisMonth: Number(statsResult.data.newUsersThisMonth) || 0,
              activeJobs: Number(statsResult.data.activeJobs) || 0,
              completedCourses: Number(statsResult.data.completedCourses) || 0,
              pendingApplications: Number(statsResult.data.pendingApplications) || 0,
              totalApplications: Number(statsResult.data.totalApplications) || 0,
              totalEnrollments: Number(statsResult.data.totalEnrollments) || 0
            });
          }
        }

        // 2. Fetch Recent Activity
        const activityResponse = await fetch(`${API_BASE_URL}/api/admin/recent-activity`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (activityResponse.ok) {
          const activityResult = await activityResponse.json();
          setRecentActivity(activityResult.data || []);
        }

      } catch (err) {
        console.error('❌ Error fetching dashboard data:', err);
        setError(err instanceof Error ? err.message : "An unknown error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // --- Helper Icons ---
  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      change: `+${stats.newUsersThisMonth} this month`,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      changeType: 'positive' as const
    },
    {
      title: 'Total Courses',
      value: stats.totalCourses.toLocaleString(),
      change: `${stats.completedCourses} completions`,
      icon: BookOpen,
      color: 'from-green-500 to-green-600',
      changeType: 'positive' as const
    },
    {
      title: 'Active Jobs',
      value: stats.activeJobs.toLocaleString(),
      change: `${stats.pendingApplications} applications`,
      icon: Briefcase,
      color: 'from-orange-500 to-orange-600',
      changeType: 'neutral' as const
    },
    {
      title: 'Revenue',
      value: `₹${stats.totalRevenue.toLocaleString()}`,
      change: '+12% from last month',
      icon: IndianRupee,
      color: 'from-purple-500 to-purple-600',
      changeType: 'positive' as const
    },
    {
      change: `${stats.pendingApplications} pending`,
      icon: Briefcase,
      color: 'from-teal-500 to-teal-600',
      changeType: 'neutral' as const
    },
    {
      title: 'Total Enrollments',
      value: stats.totalEnrollments.toLocaleString(),
      change: 'Social Proof + Real',
      icon: Users,
      color: 'from-orange-600 to-orange-800',
      changeType: 'positive' as const
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Welcome back! Here's what's happening with ASSETMAGNETS today.
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Button variant="outline" size="sm" onClick={handleExportReport}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button
            size="sm"
            className="bg-gradient-to-r from-orange-600 to-orange-800 text-white"
            onClick={() => setShowQuickAddModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Quick Add
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4 rounded shadow-sm">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
            <p className="text-red-700 font-bold">Error Loading Dashboard</p>
          </div>
          <p className="text-red-600 text-sm mt-1 ml-7">{error}</p>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 mb-3 animate-pulse"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16 mb-2 animate-pulse"></div>
                </div>
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
              </div>
            </Card>
          ))
        ) : (
          statCards.map((card, index) => {
            const IconComponent = card.icon;
            return (
              <Card key={index} className="p-6 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 border-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{card.title}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{card.value}</p>
                    <p className={`text-sm mt-2 ${card.changeType === 'positive' ? 'text-green-600 dark:text-green-400' :
                      card.changeType === 'neutral' ? 'text-gray-600 dark:text-gray-400' :
                        'text-red-600 dark:text-red-400'
                      }`}>
                      {card.change}
                    </p>
                  </div>
                  <div className={`w-12 h-12 bg-gradient-to-br ${card.color} rounded-lg flex items-center justify-center`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Activity Section */}
        <div className="lg:col-span-2">
          <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Job Application</h3>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" /> View All
              </Button>
            </div>

            <div className="space-y-4">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 rounded-lg">
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    </div>
                  </div>
                ))
              ) : recentActivity.length > 0 ? (
                recentActivity.map((activity) => {
                  // Determine Icons based on data
                  let ActivityIcon = UserCheck;
                  if (activity.type === 'user') ActivityIcon = Users;
                  if (activity.type === 'course') ActivityIcon = BookOpen;
                  if (activity.type === 'job') ActivityIcon = Briefcase;

                  // Determine Status Icon
                  let StatusIcon = Clock; // default pending
                  let statusColor = 'text-yellow-500';

                  if (activity.status === 'success') {
                    StatusIcon = CheckCircle;
                    statusColor = 'text-green-500';
                  } else if (activity.status === 'error') {
                    StatusIcon = AlertCircle;
                    statusColor = 'text-red-500';
                  }

                  return (
                    <div key={activity.id} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
                        <ActivityIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {activity.action}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          by {activity.user} • {new Date(activity.timestamp).toLocaleString()}
                        </p>
                        {activity.type === 'application' && activity.resumeUrl && (
                          <div className="mt-2 flex space-x-4">
                            <button
                              onClick={() => handleViewPdf(activity.resumeUrl)}
                              className="text-xs text-orange-600 hover:text-orange-700 underline flex items-center"
                            >
                              <Eye className="w-3 h-3 mr-1" /> View Resume
                            </button>
                            <a
                              href={activity.resumeUrl}
                              download={`Resume_${activity.user.replace(/\s+/g, '_')}.pdf`}
                              className="text-xs text-blue-600 hover:text-blue-700 underline flex items-center"
                            >
                              <Download className="w-3 h-3 mr-1" /> Download
                            </a>
                          </div>
                        )}
                      </div>
                      <StatusIcon className={`w-5 h-5 ${statusColor}`} />
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No recent activity found</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Quick Actions</h3>
            <div className="space-y-3">
              <Button className="w-full justify-start bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700" onClick={() => window.location.href = '/admin/users'}>
                <Users className="w-4 h-4 mr-3" /> Manage Users
              </Button>
              <Button className="w-full justify-start bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700" onClick={() => window.location.href = '/admin/courses'}>
                <BookOpen className="w-4 h-4 mr-3" /> Add New Course
              </Button>
              <Button className="w-full justify-start bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700" onClick={() => window.location.href = '/admin/jobs'}>
                <Briefcase className="w-4 h-4 mr-3" /> Post New Job
              </Button>
              <Button className="w-full justify-start bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700" onClick={() => window.location.href = '/admin/analytics'}>
                <BarChart3 className="w-4 h-4 mr-3" /> View Analytics
              </Button>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">System Status</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Server Status</span>
                  <span className="flex items-center text-green-600"><div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div> Online</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Database</span>
                  <span className="flex items-center text-green-600"><div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div> Connected</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Add Modal */}
      <Modal isOpen={showQuickAddModal} onClose={() => setShowQuickAddModal(false)} title="Quick Add" size="md">
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400 mb-6">What would you like to add?</p>
          <div className="grid grid-cols-1 gap-3">
            <Button className="w-full justify-start bg-gradient-to-r from-blue-500 to-blue-600 text-white" onClick={() => window.location.href = '/admin/services'}>
              <Plus className="w-4 h-4 mr-3" /> Add New Service
            </Button>
            <Button className="w-full justify-start bg-gradient-to-r from-green-500 to-green-600 text-white" onClick={() => window.location.href = '/admin/courses'}>
              <BookOpen className="w-4 h-4 mr-3" /> Add New Course
            </Button>
            <Button className="w-full justify-start bg-gradient-to-r from-purple-500 to-purple-600 text-white" onClick={() => window.location.href = '/admin/jobs'}>
              <Briefcase className="w-4 h-4 mr-3" /> Post New Job
            </Button>
            <Button className="w-full justify-start bg-gradient-to-r from-orange-500 to-orange-600 text-white" onClick={() => window.location.href = '/admin/users'}>
              <Users className="w-4 h-4 mr-3" /> Add New User
            </Button>
            <Button className="w-full justify-start bg-gradient-to-r from-teal-500 to-teal-600 text-white" onClick={() => window.location.href = '/admin/contact'}>
              <Plus className="w-4 h-4 mr-3" /> Add Contact Info
            </Button>
          </div>
          <div className="flex justify-end pt-4">
            <Button variant="outline" onClick={() => setShowQuickAddModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
