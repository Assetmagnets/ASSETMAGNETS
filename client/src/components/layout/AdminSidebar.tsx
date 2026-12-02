import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Edit2,
  BookOpen,
  Briefcase,
  BarChart3,
  Settings,
  X,
  Home,
  LogOut,
  Wrench,
  MessageSquare,
  Moon,
  Sun,
  Palette,
  Package,
  Award,
  TrendingUp,
  ClipboardList
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const location = useLocation();
  const { logout } = useAuth();
  const { state, setTheme } = useApp();
  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Courses', href: '/admin/courses', icon: BookOpen },
    { name: 'Certificates', href: '/admin/certificates', icon: Award },
    { name: 'Learning Paths', href: '/admin/learning-paths', icon: TrendingUp },
    { name: 'Jobs', href: '/admin/jobs', icon: Briefcase },
    { name: 'Applications', href: '/admin/applications', icon: ClipboardList },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Blog', href: '/admin/blog', icon: Edit2 },
    { name: 'Services', href: '/admin/services', icon: Wrench },
    { name: 'Testimonials', href: '/admin/testimonials', icon: Users },
    { name: 'Contact', href: '/admin/contact', icon: MessageSquare },
    { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(href);
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  const toggleTheme = () => {
    setTheme(state.theme === 'light' ? 'dark' : 'light');
  };
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 workspace-sidebar flex flex-col transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0`}>
        {/* Header */}
        <div className="flex items-center justify-between shrink-0 h-16 px-4 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <img src="/Assetmagnet_logo.png" className="w-8 h-8 object-contain rounded-lg shadow-lg" alt="ASSETMAGNETS Logo" />
            <span className="text-white text-base font-semibold">AssetMagnets Admin</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-md text-gray-400 hover:text-white hover:bg-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Admin" className="flex-1 overflow-y-auto py-5 px-4">
          <div className="space-y-1">
            {navigation.map((item) => {
              const IconComponent = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => onClose()}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${active
                    ? 'bg-brand-700 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }`}
                >
                  <IconComponent className={`w-5 h-5 mr-3 ${active ? 'text-white' : 'text-gray-400'}`} />
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* Additional Actions */}
          <div className="space-y-2 mt-auto pt-4 border-t border-gray-800">
            {/* Back to Website */}
            <Link
              to="/"
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-800 hover:text-white transition-all duration-200"
            >
              <Home className="w-5 h-5 mr-3 text-gray-400" />
              Back to Website
            </Link>

            {/* Appearance Row */}
            <div className="flex items-center justify-between px-3 py-2 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-800 transition-all duration-200 group">
              {/* Left side: Label */}
              <div className="flex items-center">
                <Palette className="w-5 h-5 mr-3 text-gray-400" />
                Appearance
              </div>

              {/* Right side: The Logo (Toggle) */}
              <button
                onClick={toggleTheme}
                className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 transition-colors focus:outline-none"
              >
                {state.theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-yellow-600" />
                ) : (
                  <Moon className="w-5 h-5 text-blue-900" />
                )}
              </button>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg bg-red-900/20 text-red-500 transition-all duration-200"
            >
              {/* I also updated the icon color to match the text */}
              <LogOut className="w-5 h-5 mr-3 text-red-500" />
              Logout
            </button>
          </div>
        </nav>

        {/* Footer */}
        <div className="shrink-0 p-4 border-t border-white/10">
          <div className="text-xs text-gray-400 text-center">
            <p>ASSETMAGNETS Admin</p>
            <p>v1.0.0</p>
          </div>
        </div>
      </div>
    </>
  );
}
