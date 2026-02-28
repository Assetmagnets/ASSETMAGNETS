import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui';

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen pt-20 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Student Dashboard</h1>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Welcome back, {user?.name}!</h2>
            <div className="space-y-2">
              <p><span className="font-medium">Email:</span> {user?.email}</p>
              <p><span className="font-medium">Role:</span> <span className="inline-block px-2 py-1 text-xs font-bold text-white bg-blue-500 rounded">{user?.role}</span></p>
              <p><span className="font-medium">Status:</span> {user?.is_approved ? 'Active' : 'Pending Approval'}</p>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Your Progress</h2>
            <p className="text-gray-600">No courses enrolled yet.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}