import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, ChevronDown, GraduationCap, UserCheck, Shield } from 'lucide-react';
import { ThemeToggle, Button } from '../ui';
import { useAuth } from '../../context/AuthContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showRegisterDropdown, setShowRegisterDropdown] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  // DEBUG LOG: Run this to see what the Header thinks the user role is
  useEffect(() => {
    if (isAuthenticated) {
      console.log("Header Detection - User:", user?.name, "Role:", user?.role);
    }
  }, [isAuthenticated, user]);

  const desktopDropdownRef = useRef<HTMLDivElement>(null);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const outsideDesktop = desktopDropdownRef.current && !desktopDropdownRef.current.contains(event.target as Node);
      const outsideMobile = mobileDropdownRef.current && !mobileDropdownRef.current.contains(event.target as Node);
      if (outsideDesktop && outsideMobile) {
        setShowRegisterDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setShowRegisterDropdown(false);
  }, [location.pathname]);

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Products', href: '/products' },
    { name: 'Courses', href: '/courses' },
    { name: 'Career', href: '/career' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contact', href: '/contact' },
  ];

  const isActive = (href: string) => location.pathname === href;

  const DropdownContent = () => (
    <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 animate-fade-in-up">
      <div className="p-2 space-y-1">
        <Link to="/register?role=student" className="flex items-start px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">
          <GraduationCap className="w-5 h-5 mr-3 text-blue-500 mt-0.5" />
          <div>
            <div className="font-medium">Join as Student</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Access courses & learning</div>
          </div>
        </Link>
        <Link to="/register?role=applicant" className="flex items-start px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">
          <UserCheck className="w-5 h-5 mr-3 text-green-500 mt-0.5" />
          <div>
            <div className="font-medium">Join as Candidate</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Apply for jobs & careers</div>
          </div>
        </Link>
        <Link to="/login?role=admin" className="flex items-start px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">
          <Shield className="w-5 h-5 mr-3 text-orange-500 mt-0.5" />
          <div>
            <div className="font-medium">Admin Access</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Manage platform</div>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center flex-shrink-0">
            <Link to="/" className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-orange-700 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-base sm:text-lg">AM</span>
              </div>
              <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent truncate">
                ASSETMAGNETS
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center space-x-4 lg:space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`text-sm font-medium transition-colors duration-200 ${isActive(item.href)
                  ? 'text-orange-600 dark:text-orange-400'
                  : 'text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400'
                  }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* FIXED PATH: Changed /admin to /admin/dashboard */}
                <Link to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'}>
                  <Button variant="ghost" size="sm">
                    <User className="w-4 h-4 mr-2" />
                    {user?.name}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout} className="text-red-600 hover:text-red-700">
                  Logout
                </Button>
              </div>
            ) : (
              <div className="relative" ref={desktopDropdownRef}>
                <Button size="sm" onClick={() => setShowRegisterDropdown(!showRegisterDropdown)} className="bg-gradient-to-r from-orange-600 to-orange-800 text-white">
                  Get Started <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
                {showRegisterDropdown && <DropdownContent />}
              </div>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            {!isAuthenticated && (
              <div className="relative" ref={mobileDropdownRef}>
                <Button size="sm" onClick={() => setShowRegisterDropdown(!showRegisterDropdown)} className="text-xs px-3 bg-orange-600 text-white">
                  Get Started
                </Button>
                {showRegisterDropdown && <DropdownContent />}
              </div>
            )}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 rounded-lg text-gray-700 dark:text-gray-300">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
          <div className="px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-1">
              {navigation.map((item) => (
                <Link key={item.name} to={item.href} className={`px-3 py-3 rounded-lg text-base font-medium ${isActive(item.href) ? 'text-orange-600 bg-orange-50' : 'text-gray-700'}`}>
                  {item.name}
                </Link>
              ))}
            </nav>
            <div className="border-t border-gray-200 my-2"></div>
            <div className="px-3 py-2 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300 font-medium">Appearance</span>
                <ThemeToggle />
              </div>
              {isAuthenticated && (
                <div className="space-y-3 pt-2">
                  {/* FIXED PATH: Changed /admin to /admin/dashboard */}
                  <Link to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <User className="w-4 h-4 mr-2" />
                      {user?.name}
                    </Button>
                  </Link>
                  <Button variant="ghost" onClick={logout} className="w-full justify-start text-red-600">
                    Logout
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
