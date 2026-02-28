import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Edit,
  Trash2,
  Shield,
  GraduationCap,
  Briefcase
} from 'lucide-react';
import { Card, Button, Modal } from '../../components/ui';
import type { User } from '../../types';
import { API_BASE_URL } from '../../config';

/* =====================
   EXTENDED USER TYPE
===================== */
interface ExtendedUser extends User {
  status: 'active' | 'inactive' | 'suspended';
  joinDate: string;
}

/* =====================
   ADMIN USERS PAGE
===================== */
export default function AdminUsers() {
  const [users, setUsers] = useState<ExtendedUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<ExtendedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [selectedUser, setSelectedUser] = useState<ExtendedUser | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const [userFormData, setUserFormData] = useState({
    name: '',
    email: '',
    role: 'student',
    status: 'active'
  });

  /* =====================
     FETCH USERS
  ===================== */
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('auth_token');

        // Note: Ensure your backend URL is correct here
        const res = await fetch(`${API_BASE_URL}/api/admin/users`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const json = await res.json();

        const normalizedUsers: ExtendedUser[] = (json.data || []).map(
          (u: any) => ({
            ...u,
            role: u.role.toLowerCase(),
            status: u.is_approved ? 'active' : 'inactive',
            joinDate: u.createdAt
          })
        );

        setUsers(normalizedUsers);
        setFilteredUsers(normalizedUsers);
      } catch (error) {
        console.error('Failed to fetch users', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  /* =====================
     FILTERING
  ===================== */
  useEffect(() => {
    let result = users;

    if (searchTerm) {
      result = result.filter(
        u =>
          u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedRole !== 'all') {
      result = result.filter(u => u.role === selectedRole);
    }

    if (selectedStatus !== 'all') {
      result = result.filter(u => u.status === selectedStatus);
    }

    setFilteredUsers(result);
  }, [users, searchTerm, selectedRole, selectedStatus]);

  /* =====================
     DELETE USER
  ===================== */
  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('auth_token');

      await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (error) {
      console.error('Delete user failed', error);
      alert('Failed to delete user');
    }
  };

  /* =====================
     HELPERS
  ===================== */
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return Shield;
      case 'student': return GraduationCap;
      case 'applicant': return Briefcase;
      default: return Users;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'inactive':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'suspended':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  /* =====================
     RENDER
  ===================== */
  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-10 w-10 border-b-2 border-orange-600 rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Users Management</h2>
      </div>

      {/* Filters */}
      <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              className="pl-10 w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
            value={selectedRole}
            onChange={e => setSelectedRole(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="student">Student</option>
            <option value="applicant">Applicant</option>
          </select>

          <select
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </Card>

      {/* User Table */}
      <Card className="overflow-hidden bg-white dark:bg-gray-800 shadow-lg border-0">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="p-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">User</th>
                <th className="p-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Role</th>
                <th className="p-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="p-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Joined</th>
                <th className="p-4 text-right text-sm font-medium text-gray-500 dark:text-gray-400">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredUsers.map(user => {
                const RoleIcon = getRoleIcon(user.role);

                return (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 capitalize">
                        <RoleIcon className="w-4 h-4 text-orange-500" />
                        {user.role}
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(
                          user.status
                        )}`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(user.joinDate).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedUser(user);
                          setShowEditModal(true);
                          setUserFormData({
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            status: user.status
                          });
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300 dark:border-red-900/30"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit User Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit User"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Name
              </label>
              <input
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                value={userFormData.name}
                onChange={e =>
                  setUserFormData(prev => ({
                    ...prev,
                    name: e.target.value
                  }))
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email
              </label>
              <input
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                value={userFormData.email}
                onChange={e =>
                  setUserFormData(prev => ({
                    ...prev,
                    email: e.target.value
                  }))
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Role
              </label>
              <select
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                value={userFormData.role}
                onChange={e =>
                  setUserFormData(prev => ({
                    ...prev,
                    role: e.target.value
                  }))
                }
              >
                <option value="admin">Admin</option>
                <option value="student">Student</option>
                <option value="applicant">Applicant</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                value={userFormData.status}
                onChange={e =>
                  setUserFormData(prev => ({
                    ...prev,
                    status: e.target.value
                  }))
                }
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end mt-6 gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => setShowEditModal(false)}
            >
              Cancel
            </Button>

            <Button className="bg-gradient-to-r from-orange-600 to-orange-800 text-white">
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
