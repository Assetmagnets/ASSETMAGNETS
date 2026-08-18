import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Bell,
  User,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const { user, logout } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // References for clicking outside to close dropdowns
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // 1. STATE: Notification Data
  const [notifications, setNotifications] = useState<any[]>([]);

  // 2. LOGIC: Fetch notifications on mount
  useEffect(() => {
    let isMounted = true;
    
    const fetchNotifications = async () => {
      try {
        const { databaseService } = await import('../../services/httpClient');
        const data = await databaseService.getNotifications();
        if (isMounted) {
          setNotifications(data);
        }
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };
    
    // Initial fetch on load
    fetchNotifications();
    
    // Setup real-time polling every 10 seconds
    const intervalId = setInterval(fetchNotifications, 10000);
    
    // Cleanup interval on unmount
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  // 3. LOGIC: Calculate unread count
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // 4. ACTIONS: Mark as read functions
  const markAsRead = async (id: string) => {
    try {
      const { databaseService } = await import('../../services/httpClient');
      await databaseService.markNotificationRead(id);
      setNotifications(prev => prev.map(n => 
        n.id === id ? { ...n, isRead: true } : n
      ));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const { databaseService } = await import('../../services/httpClient');
      await databaseService.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm shadow-sm border-b border-gray-200 dark:border-gray-700">
      
      {/* Fixed height h-16 for alignment */}
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* --- LEFT SIDE: Menu Only --- */}
        <div className="flex items-center">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 -ml-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            <span className="sr-only">Open sidebar</span>
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* --- RIGHT SIDE: Notifications & Profile --- */}
        <div className="flex items-center gap-2 sm:gap-4">
          
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 relative focus:outline-none group"
            >
              <Bell className="w-5 h-5" />
              
              {/* Number Badge Logic */}
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-800 shadow-sm transform translate-x-1/4 -translate-y-1/4 animate-bounce-short">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div 
                className="absolute -right-14 sm:right-0 mt-3 w-[85vw] sm:w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden ring-1 ring-black ring-opacity-5 animate-fade-in-down"
              >
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h3>
                  {unreadCount > 0 ? (
                    <span className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full dark:bg-orange-900/30 dark:text-orange-300">
                      {unreadCount} New
                    </span>
                  ) : (
                    <span className="text-xs text-gray-500">No new</span>
                  )}
                </div>
                
                <div className="max-h-[300px] overflow-y-auto">
                  {notifications.map((notification) => {
                    const isUnread = !notification.isRead;
                    // Format relative time (basic fallback if date-fns is not used)
                    const timeString = notification.createdAt 
                      ? new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                      : 'Just now';

                    return (
                    <div
                      key={notification.id}
                      onClick={() => markAsRead(notification.id)}
                      className={`p-4 border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer ${
                        isUnread ? 'bg-orange-50/50 dark:bg-orange-900/10' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                          <p className={`text-sm ${isUnread ? 'font-bold text-gray-900 dark:text-white' : 'font-semibold text-gray-700 dark:text-gray-200'}`}>
                              {notification.title}
                          </p>
                          <p className={`text-xs mt-0.5 ${isUnread ? 'font-medium text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-400'}`}>
                              {notification.message}
                          </p>
                        </div>
                        {isUnread && <div className="w-2 h-2 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>}
                      </div>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 flex items-center">
                        <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mr-2"></span>
                        {timeString}
                      </p>
                    </div>
                  )})}
                </div>
                
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 text-center border-t border-gray-200 dark:border-gray-700">
                  <button 
                    onClick={markAllAsRead} 
                    className="text-xs font-medium text-orange-600 hover:text-orange-700 dark:text-orange-400 hover:underline"
                  >
                    Mark all as read
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Vertical Divider */}
          <div className="h-8 w-px bg-gray-200 dark:bg-gray-700 mx-1 hidden sm:block"></div>

          {/* Profile Dropdown */}
          <div className="relative ml-1" ref={profileRef}>
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center gap-3 p-1.5 pr-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-transparent hover:border-gray-200 dark:hover:border-gray-600"
            >
              {/* Generic User Icon */}
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center shadow-md ring-2 ring-white dark:ring-gray-800">
                <User className="w-4 h-4 text-white" />
              </div>
              
              <div className="hidden md:flex flex-col items-start">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 leading-none">
                  {user?.name || 'Admin User'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {user?.role || 'Administrator'}
                </p>
              </div>
              
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${showProfileDropdown ? 'rotate-180' : ''}`} />
            </button>
            
            {showProfileDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50 animate-fade-in-down">
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center">
                        Log Out
                    </button>
                </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
