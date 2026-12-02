import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, GraduationCap, UserCheck, Shield, LogOut, LayoutDashboard, ArrowRight, Package, Monitor, Building2, Linkedin, Instagram, Facebook, Youtube, Mail, Phone } from 'lucide-react';
import { ThemeToggle, Button } from '../ui';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config';
import PageScrollProgress from './PageScrollProgress';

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

  const desktopDropdownRef = useRef<HTMLDivElement>(null);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNavProducts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products`);
        const json = await res.json();
        const data = Array.isArray(json) ? json : json.data || [];
        setNavProducts(data.slice(0, 6));
      } catch (e) {
        console.error('Nav products fetch error:', e);
      }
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
  }, [location.pathname, location.hash]);

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Products', href: '/products' },
    { name: 'Courses', href: '/courses' },
    { name: 'Career', href: '/career' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contact', href: '/contact#inquiry-form-section' },
  ];

  const isActive = (href: string) => {
    const path = href.split('#')[0];
    return location.pathname === path;
  };

  const DropdownContent = ({ inline = false }: { inline?: boolean }) => (
    <div className={inline ? "rounded-xl border border-warm-border p-2" : "site-header__panel absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-card border border-warm-border z-50 p-2"}>
      <div className="space-y-1">
        <Link 
          to="/register?role=student" 
          className="flex items-start px-3 py-2.5 text-sm text-charcoal hover:bg-brand-50 rounded-xl transition-colors group"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center mr-3 mt-0.5 group-hover:bg-brand group-hover:text-white text-brand transition-colors">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <div className="font-heading font-semibold text-sm">Join as Student</div>
            <div className="text-xs text-slateText">Access courses & learning</div>
          </div>
        </Link>
        <Link 
          to="/register?role=applicant" 
          className="flex items-start px-3 py-2.5 text-sm text-charcoal hover:bg-brand-50 rounded-xl transition-colors group"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center mr-3 mt-0.5 group-hover:bg-brand group-hover:text-white text-brand transition-colors">
            <UserCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="font-heading font-semibold text-sm">Join as Candidate</div>
            <div className="text-xs text-slateText">Apply for jobs & careers</div>
          </div>
        </Link>
        <Link 
          to="/login?role=admin" 
          className="flex items-start px-3 py-2.5 text-sm text-charcoal hover:bg-brand-50 rounded-xl transition-colors group"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center mr-3 mt-0.5 group-hover:bg-brand group-hover:text-white text-brand transition-colors">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="font-heading font-semibold text-sm">Admin Access</div>
            <div className="text-xs text-slateText">Manage platform</div>
          </div>
        </Link>
        <Link to="/login" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
          Sign in
        </Link>
      </div>
    </div>
  );

  const UserDropdown = () => (
    <div className="site-header__panel absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-card border border-warm-border z-50">
      <div className="p-4 border-b border-warm-border bg-warm-sand/40 rounded-t-2xl">
        <div className="font-heading font-semibold text-charcoal truncate">{user?.name}</div>
        <div className="text-xs text-slateText truncate mt-0.5">{user?.email}</div>
      </div>
      <div className="p-2 space-y-1">
        <Link 
          to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} 
          className="flex items-center px-3 py-2 text-sm text-charcoal hover:bg-brand-50 rounded-xl transition-colors font-medium"
        >
          <LayoutDashboard className="w-4 h-4 mr-3 text-slateText" />
          Dashboard
        </Link>
      </div>
      <div className="p-2 border-t border-warm-border">
        <button 
          onClick={handleLogout} 
          className="w-full flex items-center px-3 py-2 text-sm text-functional-error hover:bg-red-50 rounded-xl transition-colors font-medium"
        >
          <LogOut className="w-4 h-4 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Top Bar with Brand Guidelines (Clean Light Surface) */}
      <div className="bg-white text-slateText py-2 px-4 border-b border-warm-border text-xs">
        <div className="max-w-7xl mx-auto flex justify-center sm:justify-between items-center gap-2">
          <div className="hidden sm:flex items-center gap-3">
            <span className="text-slateText hidden sm:inline font-medium">Follow us:</span>
            <div className="flex items-center gap-2">
              <a 
                href="https://www.linkedin.com/company/assetmagnets/posts/?feedView=all" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-6 h-6 rounded-lg bg-warm-sand/50 border border-warm-border flex items-center justify-center text-slateText hover:text-brand hover:border-brand transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin size={13} />
              </a>
              <a 
                href="https://www.instagram.com/assetmagnets?stkn=MWI2Ym1hZ3BwcGxvcQ==" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-6 h-6 rounded-lg bg-warm-sand/50 border border-warm-border flex items-center justify-center text-slateText hover:text-brand hover:border-brand transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={13} />
              </a>
              <a 
                href="https://www.facebook.com/share/18EdgAhyAq/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-6 h-6 rounded-lg bg-warm-sand/50 border border-warm-border flex items-center justify-center text-slateText hover:text-brand hover:border-brand transition-colors"
                aria-label="Facebook"
              >
                <Facebook size={13} />
              </a>
              <a 
                href="https://www.youtube.com/@assetmagnets/videos" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-6 h-6 rounded-lg bg-warm-sand/50 border border-warm-border flex items-center justify-center text-slateText hover:text-brand hover:border-brand transition-colors"
                aria-label="YouTube"
              >
                <Youtube size={13} />
              </a>
              <a 
                href="https://x.com/assetmagnets?t=0YQsy5Ns21ysFPLRhk_Vpw&s=09" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-6 h-6 rounded-lg bg-warm-sand/50 border border-warm-border flex items-center justify-center text-slateText hover:text-brand hover:border-brand transition-colors"
                aria-label="X / Twitter"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>
                </svg>
              </a>
            </div>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-x-2.5 gap-y-1 sm:gap-x-5">
            <a href="mailto:info@assetmagnets.com" className="flex items-center gap-1.5 text-slateText hover:text-brand transition-colors">
              <Mail size={13} className="text-brand" /> info@assetmagnets.com
            </a>
            <div className="w-px h-3.5 bg-warm-border"></div>
            <a href="tel:+919777295707" className="flex items-center gap-1.5 text-slateText hover:text-brand transition-colors">
              <Phone size={13} className="text-brand" /> +91 9777295707
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <header
        className="site-header sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-warm-border w-full transition-colors duration-200"
        onKeyDown={event => {
          if (event.key === 'Escape' && isMenuOpen) {
            setIsMenuOpen(false);
            mobileMenuButtonRef.current?.focus({ preventScroll: true });
          }
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="site-header__row flex justify-between items-center gap-3 py-2">
            
            {/* Logo & Tagline */}
            <div className="flex items-center flex-shrink-0">
              <Link to="/" className="flex items-center gap-1.5 sm:gap-3 group">
                <img 
                  src="/Assetmagnet_logo.png" 
                  className="size-8 sm:size-10 object-contain rounded-xl shadow-sm group-hover:scale-105 transition-transform duration-200" 
                  alt="ASSETMAGNETS Logo" 
                />
                <div className="flex flex-col">
                  <span className="font-heading font-extrabold text-sm min-[375px]:text-lg sm:text-xl text-charcoal tracking-tight leading-none group-hover:text-brand transition-colors">
                    ASSET<span className="text-brand">MAGNETS</span>
                  </span>
                  <span className="text-[8px] min-[375px]:text-[9px] uppercase tracking-wider text-slateText font-medium mt-0.5">
                    Design • Develop • Grow
                  </span>
                </div>
              </Link>
            </div>

            {/* Navigation links */}
            <nav aria-label="Main" className="hidden xl:flex items-center space-x-6">
              {navigation.map((item) => (
                item.name === 'Services' ? (
                  <div 
                    key={item.name}
                    className="relative"
                    onFocus={() => {
                      if (servicesTimeoutRef.current) clearTimeout(servicesTimeoutRef.current);
                      setShowServicesDropdown(true);
                    }}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) setShowServicesDropdown(false);
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== 'Escape' || !showServicesDropdown) return;
                      event.currentTarget.querySelector('a')?.focus();
                      setShowServicesDropdown(false);
                    }}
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
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={`text-sm font-heading font-medium transition-colors duration-200 flex items-center gap-1 py-2 relative ${
                        isActive(item.href)
                          ? 'text-brand font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-brand after:rounded-full'
                          : 'text-charcoal hover:text-brand'
                      }`}
                    >
                      {item.name}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showServicesDropdown ? 'rotate-180' : ''}`} />
                    </Link>

                    {showServicesDropdown && (
                      <div className="site-header__panel absolute top-full left-1/2 -translate-x-1/2 mt-1 w-[360px] bg-white rounded-2xl shadow-card border border-warm-border z-50 overflow-hidden">
                        <div className="p-2 space-y-1">
                          <Link
                            to="/services#it-services"
                            className="flex items-start gap-3 p-3 rounded-xl hover:bg-brand-50 transition-colors group/item"
                          >
                            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand flex items-center justify-center shrink-0 group-hover/item:bg-brand group-hover:text-white transition-colors">
                              <Monitor className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-heading text-sm font-semibold text-charcoal truncate">
                                Software and AI
                              </div>
                              <p className="text-xs text-slateText truncate mt-0.5">Websites, business software and automation</p>
                            </div>
                          </Link>

                          <Link
                            to="/services#legal-services"
                            className="flex items-start gap-3 p-3 rounded-xl hover:bg-brand-50 transition-colors group/item"
                          >
                            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand flex items-center justify-center shrink-0 group-hover/item:bg-brand group-hover:text-white transition-colors">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-heading text-sm font-semibold text-charcoal truncate">Corporate and legal</span>
                              </div>
                              <p className="text-xs text-slateText truncate mt-0.5">Company registration and corporate filings</p>
                            </div>
                          </Link>
                        </div>
                        <div className="border-t border-warm-border p-2.5 bg-warm-sand/30">
                          <Link
                            to="/services"
                            className="flex items-center justify-center gap-1.5 w-full py-2 text-xs font-heading font-semibold text-brand hover:text-brand-600 transition-colors"
                          >
                            Explore All Services <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                ) : item.name === 'Products' ? (
                  <div 
                    key={item.name}
                    className="relative"
                    onFocus={() => {
                      if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
                      setShowProductsDropdown(true);
                    }}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) setShowProductsDropdown(false);
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== 'Escape' || !showProductsDropdown) return;
                      event.currentTarget.querySelector('a')?.focus();
                      setShowProductsDropdown(false);
                    }}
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
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={`text-sm font-heading font-medium transition-colors duration-200 flex items-center gap-1 py-2 relative ${
                        isActive(item.href)
                          ? 'text-brand font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-brand after:rounded-full'
                          : 'text-charcoal hover:text-brand'
                      }`}
                    >
                      {item.name}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showProductsDropdown ? 'rotate-180' : ''}`} />
                    </Link>

                    {showProductsDropdown && (
                      <div className="site-header__panel absolute top-full left-1/2 -translate-x-1/2 mt-1 w-[400px] bg-white rounded-2xl shadow-card border border-warm-border z-50 overflow-hidden">
                        <div className="p-2 space-y-1">
                          {navProducts.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slateText">Explore the product catalog below.</div>
                          ) : (
                            navProducts.map((product) => (
                              <Link
                                key={product.id}
                                to="/products"
                                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-brand-50 transition-colors group/item"
                              >
                                <div className="w-9 h-9 rounded-xl bg-warm-sand/40 flex items-center justify-center shrink-0 overflow-hidden border border-warm-border">
                                  {product.image ? (
                                    <img 
                                      src={(product.image.startsWith('http') || product.image.startsWith('data:')) ? product.image : `${API_BASE_URL}${product.image}`}
                                      alt={product.name}
                                      className="w-full h-full object-contain p-1"
                                    />
                                  ) : (
                                    <Package className="w-4 h-4 text-brand" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-heading text-sm font-semibold text-charcoal truncate">{product.name}</span>
                                    {product.status === 'COMING_SOON' && (
                                      <span className="px-1.5 py-0.2 text-[9px] font-bold uppercase bg-brand-50 text-brand rounded-full">Soon</span>
                                    )}
                                  </div>
                                  <p className="text-xs text-slateText truncate mt-0.5">{product.tagline}</p>
                                </div>
                              </Link>
                            ))
                          )}
                        </div>
                        <div className="border-t border-warm-border p-2.5 bg-warm-sand/30">
                          <Link
                            to="/products"
                            className="flex items-center justify-center gap-1.5 w-full py-2 text-xs font-heading font-semibold text-brand hover:text-brand-600 transition-colors"
                          >
                            Explore All Products <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.name}
                    to={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                    className={`text-sm font-heading font-medium transition-colors duration-200 py-2 relative ${
                      isActive(item.href)
                        ? 'text-brand font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-brand after:rounded-full'
                        : 'text-charcoal hover:text-brand'
                    }`}
                  >
                    {item.name}
                  </Link>
                )
              ))}
            </nav>

            {/* Right Controls */}
            <div className="hidden xl:flex items-center space-x-3">
              <ThemeToggle />
              {isAuthenticated ? (
                <div className="relative" ref={profileDropdownRef}>
                  <button 
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="flex items-center space-x-2.5 p-1.5 pr-3 rounded-full border border-warm-border dark:border-gray-700 hover:bg-warm-bg dark:hover:bg-charcoal transition-colors bg-white dark:bg-[#252525]"
                  >
                    <div className="w-7 h-7 rounded-full bg-brand flex items-center justify-center text-white font-heading font-bold text-xs shadow-sm">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs font-heading font-semibold text-[#252525] dark:text-gray-200 max-w-[120px] truncate">
                      {user?.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slateText" />
                  </button>
                  {showProfileDropdown && <UserDropdown />}
                </div>
              ) : (
                <div className="relative" ref={desktopDropdownRef}>
                  <Button size="sm" onClick={() => setShowRegisterDropdown(!showRegisterDropdown)} className="btn-primary py-2 px-4 text-xs">
                    Get Started <ChevronDown className="w-3 h-3 ml-1.5" />
                  </Button>
                  {showRegisterDropdown && <DropdownContent />}
                </div>
              )}
            </div>

            {/* Mobile Controls */}
            <div className="flex xl:hidden items-center gap-1.5 sm:gap-2 shrink-0">
              {!isAuthenticated && (
                <div className="relative hidden min-[375px]:block" ref={mobileDropdownRef}>
                  <Button size="sm" onClick={() => setShowRegisterDropdown(!showRegisterDropdown)} className="btn-primary whitespace-nowrap text-[11px] px-2.5 py-2 sm:text-xs sm:px-3">
                    Get Started
                  </Button>
                  {showRegisterDropdown && <DropdownContent />}
                </div>
              )}
              <button
                type="button"
                ref={mobileMenuButtonRef}
                onClick={() => setIsMenuOpen(open => !open)}
                className="size-10 inline-grid place-items-center rounded-xl text-[#252525] dark:text-gray-200 hover:bg-warm-bg dark:hover:bg-charcoal"
                aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={isMenuOpen}
                aria-controls={isMenuOpen ? "mobile-navigation" : undefined}
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMenuOpen && (
          <div id="mobile-navigation" data-lenis-prevent className="site-header__drawer site-header__panel xl:hidden border-t border-warm-border bg-white shadow-card">
            <div className="px-4 py-4 space-y-2">
              <nav aria-label="Main" className="flex flex-col space-y-1">
                {navigation.map((item) => (
                  <Link 
                    key={item.name} 
                    to={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className={`px-3 py-2.5 rounded-xl text-sm font-heading font-medium transition-colors ${
                      isActive(item.href) 
                        ? 'text-brand bg-brand-50 font-semibold' 
                        : 'text-charcoal hover:bg-warm-sand/30'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
              {!isAuthenticated && (
                <div className="min-[375px]:hidden">
                  <DropdownContent inline />
                </div>
              )}
              <div className="border-t border-warm-border my-3"></div>
              <div className="px-3 py-1 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-semibold text-slateText">Appearance</span>
                  <ThemeToggle />
                </div>
                {isAuthenticated && (
                  <div className="space-y-1 pt-2 border-t border-warm-border">
                    <div className="px-3 py-2.5 bg-warm-sand/30 rounded-xl">
                      <div className="font-heading font-semibold text-sm text-charcoal truncate">{user?.name}</div>
                      <div className="text-xs text-slateText truncate">{user?.email}</div>
                    </div>
                    
                    <Link 
                      to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} 
                      className="flex items-center px-3 py-2 text-sm font-medium text-charcoal hover:bg-brand-50 rounded-xl"
                    >
                      <LayoutDashboard className="w-4 h-4 mr-3 text-slateText" />
                      Dashboard
                    </Link>
                    
                    <button 
                      onClick={handleLogout} 
                      className="w-full flex items-center px-3 py-2 text-sm font-medium text-functional-error hover:bg-red-50 rounded-xl"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        <PageScrollProgress />
      </header>
    </>
  );
}
