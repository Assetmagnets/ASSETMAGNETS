import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, ChevronDown, GraduationCap, UserCheck, Shield, LogOut, LayoutDashboard, Settings, ArrowRight, Package, Monitor, Bot, Linkedin, Instagram, Facebook, Youtube, Mail, Phone } from 'lucide-react';
import { ThemeToggle, Button } from '../ui';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config';

interface NavProduct {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  image?: string;
  status: string;
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showRegisterDropdown, setShowRegisterDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showProductsDropdown, setShowProductsDropdown] = useState(false);
  const [showServicesDropdown, setShowServicesDropdown] = useState(false);
  const [navProducts, setNavProducts] = useState<NavProduct[]>([]);
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const productsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const servicesTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  // DEBUG LOG: Run this to see what the Header thinks the user role is
  useEffect(() => {
    if (isAuthenticated) {
      console.log("Header Detection - User:", user?.name, "Role:", user?.role);
    }
  }, [isAuthenticated, user]);

  const desktopDropdownRef = useRef<HTMLDivElement>(null);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null); // NEW

  useEffect(() => {
    const fetchNavProducts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products`);
        const json = await res.json();
        const data = Array.isArray(json) ? json : json.data || [];
        setNavProducts(data.slice(0, 6));
      } catch (e) { console.error('Nav products fetch error:', e); }
    };
    fetchNavProducts();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const outsideDesktop = desktopDropdownRef.current && !desktopDropdownRef.current.contains(event.target as Node);
      const outsideMobile = mobileDropdownRef.current && !mobileDropdownRef.current.contains(event.target as Node);
      const outsideProfile = profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node);
      
      if (outsideDesktop && outsideMobile) {
        setShowRegisterDropdown(false);
      }
      if (outsideProfile) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setShowRegisterDropdown(false);
    setShowProfileDropdown(false);
    setShowProductsDropdown(false);
    setShowServicesDropdown(false);
  }, [location.pathname]);

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Products', href: '/products' },
    { name: 'Courses', href: '/courses' },
    { name: 'Career', href: '/career' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contact', href: '/contact#contact-section' },
  ];

  const isActive = (href: string) => {
    const path = href.split('#')[0];
    return location.pathname === path;
  };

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

  const UserDropdown = () => (
    <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 animate-fade-in-up mt-3">
      <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 rounded-t-xl">
        <div className="font-semibold text-gray-900 dark:text-white truncate">{user?.name}</div>
        <div className="text-sm text-gray-500 truncate">{user?.email}</div>
      </div>
      <div className="p-2 space-y-1">
        <Link to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
          <LayoutDashboard className="w-4 h-4 mr-3 text-gray-400" />
          Dashboard
        </Link>
      </div>
      <div className="p-2 border-t border-gray-100 dark:border-gray-700">
        <button onClick={handleLogout} className="w-full flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors">
          <LogOut className="w-4 h-4 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Top Bar */}
      <div className="bg-[#0f1523] text-gray-300 py-2 px-4 border-b border-gray-800 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-gray-400 hidden sm:inline">Follow us on:</span>
            <div className="flex items-center gap-3">
              <a href="https://www.linkedin.com/company/assetmagnets/posts/?feedView=all" target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-white hover:bg-blue-500 transition-colors"><Linkedin size={14} /></a>
              <a href="https://www.instagram.com/assetmagnets?stkn=MWI2Ym1hZ3BwcGxvcQ==" target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500 flex items-center justify-center text-white hover:opacity-80 transition-opacity"><Instagram size={14} /></a>
              <a href="https://www.facebook.com/share/18EdgAhyAq/" target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded bg-blue-700 flex items-center justify-center text-white hover:bg-blue-600 transition-colors"><Facebook size={14} /></a>
              <a href="https://www.youtube.com/@assetmagnets/videos" target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded bg-red-600 flex items-center justify-center text-white hover:bg-red-500 transition-colors"><Youtube size={14} /></a>
              <a href="https://x.com/assetmagnets?t=0YQsy5Ns21ysFPLRhk_Vpw&s=09" target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded flex items-center justify-center text-white hover:text-gray-300 transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg></a>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <a href="mailto:info@assetmagnets.com" className="flex items-center gap-2 hover:text-white transition-colors">
              <Mail size={14} className="text-gray-400" /> info@assetmagnets.com
            </a>
            <div className="w-px h-4 bg-gray-700"></div>
            <a href="tel:+919777295707" className="flex items-center gap-2 hover:text-white transition-colors">
              <Phone size={14} className="text-gray-400" /> +91 9777295707
            </a>
          </div>
        </div>
      </div>
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center flex-shrink-0">
            <Link to="/" className="flex items-center space-x-2 sm:space-x-3">
              <img src="/Assetmagnet_logo.png" className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded-lg shadow-lg" alt="ASSETMAGNETS Logo" />
              <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent truncate">
                ASSETMAGNETS
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center space-x-4 lg:space-x-8">
            {navigation.map((item) => (
              item.name === 'Services' ? (
                <div 
                  key={item.name}
                  className="relative"
                  onMouseEnter={() => {
                    if (servicesTimeoutRef.current) clearTimeout(servicesTimeoutRef.current);
                    setShowServicesDropdown(true);
                  }}
                  onMouseLeave={() => {
                    servicesTimeoutRef.current = setTimeout(() => setShowServicesDropdown(false), 200);
                  }}
                >
                  <Link
                    to={item.href}
                    className={`text-sm font-medium transition-colors duration-200 flex items-center gap-1 ${isActive(item.href)
                      ? 'text-orange-600 dark:text-orange-400'
                      : 'text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400'
                    }`}
                  >
                    {item.name}
                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showServicesDropdown ? 'rotate-180' : ''}`} />
                  </Link>

                  {showServicesDropdown && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[360px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 animate-fade-in-up overflow-hidden">
                      <div className="p-2">
                        <Link
                          to="/services#it-services"
                          className="flex items-start gap-4 p-3 rounded-xl hover:bg-orange-50 dark:hover:bg-gray-700/50 transition-colors group/item"
                        >
                          <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-gray-700 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform overflow-hidden">
                            <Monitor className="w-5 h-5 text-orange-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">IT Services</span>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">Software, Design & AI Solutions</p>
                          </div>
                        </Link>

                        <Link
                          to="/services#legal-services"
                          className="flex items-start gap-4 p-3 rounded-xl hover:bg-orange-50 dark:hover:bg-gray-700/50 transition-colors group/item"
                        >
                          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-gray-700 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform overflow-hidden">
                            <Bot className="w-5 h-5 text-blue-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">Legal Services</span>
                              <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase bg-blue-100 text-blue-600 rounded-full">Soon</span>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">Top-tier legal products</p>
                          </div>
                        </Link>
                      </div>
                      <div className="border-t border-gray-100 dark:border-gray-700 p-3">
                        <Link
                          to="/services"
                          className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors"
                        >
                          View All Services <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ) : item.name === 'Products' ? (
                <div 
                  key={item.name}
                  className="relative"
                  onMouseEnter={() => {
                    if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
                    setShowProductsDropdown(true);
                  }}
                  onMouseLeave={() => {
                    productsTimeoutRef.current = setTimeout(() => setShowProductsDropdown(false), 200);
                  }}
                >
                  <Link
                    to={item.href}
                    className={`text-sm font-medium transition-colors duration-200 flex items-center gap-1 ${isActive(item.href)
                      ? 'text-orange-600 dark:text-orange-400'
                      : 'text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400'
                    }`}
                  >
                    {item.name}
                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showProductsDropdown ? 'rotate-180' : ''}`} />
                  </Link>

                  {showProductsDropdown && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[420px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 animate-fade-in-up overflow-hidden">
                      <div className="p-2">
                        {navProducts.length === 0 ? (
                          <div className="p-6 text-center text-sm text-gray-400">Loading products...</div>
                        ) : (
                          navProducts.map((product) => (
                            <Link
                              key={product.id}
                              to="/products"
                              className="flex items-start gap-4 p-3 rounded-xl hover:bg-orange-50 dark:hover:bg-gray-700/50 transition-colors group/item"
                            >
                              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform overflow-hidden">
                                {product.image ? (
                                  <img 
                                    src={(product.image.startsWith('http') || product.image.startsWith('data:')) ? product.image : `${API_BASE_URL}${product.image}`}
                                    alt={product.name}
                                    className="w-full h-full object-contain p-1"
                                  />
                                ) : (
                                  <Package className="w-5 h-5 text-orange-500" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">{product.name}</span>
                                  {product.status === 'COMING_SOON' && (
                                    <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase bg-blue-100 text-blue-600 rounded-full">Soon</span>
                                  )}
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{product.tagline}</p>
                              </div>
                            </Link>
                          ))
                        )}
                      </div>
                      <div className="border-t border-gray-100 dark:border-gray-700 p-3">
                        <Link
                          to="/products"
                          className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors"
                        >
                          View All Products <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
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
              )
            ))}
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            {isAuthenticated ? (
              <div className="relative" ref={profileDropdownRef}>
                <button 
                  onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                  className="flex items-center space-x-2 p-1.5 pr-3 rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors bg-white dark:bg-gray-800"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center text-white font-bold shadow-sm">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[120px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>
                {showProfileDropdown && <UserDropdown />}
              </div>
            ) : (
              <div className="relative" ref={desktopDropdownRef}>
                <Button size="sm" onClick={() => setShowRegisterDropdown(!showRegisterDropdown)}>
                  Get Started <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
                {showRegisterDropdown && <DropdownContent />}
              </div>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            {!isAuthenticated && (
              <div className="relative" ref={mobileDropdownRef}>
                <Button size="sm" onClick={() => setShowRegisterDropdown(!showRegisterDropdown)} className="text-xs px-3">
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
                <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <div className="px-3 py-3 mb-2 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="font-semibold text-gray-900 dark:text-white truncate">{user?.name}</div>
                    <div className="text-sm text-gray-500 truncate">{user?.email}</div>
                  </div>
                  
                  <Link to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} className="flex items-center px-3 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                    <LayoutDashboard className="w-5 h-5 mr-3 text-gray-400" />
                    Dashboard
                  </Link>
                  
                  <button onClick={handleLogout} className="w-full flex items-center px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg">
                    <LogOut className="w-5 h-5 mr-3" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
    </>
  );
}
