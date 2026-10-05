import React, { Component, type ReactNode, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Monitor,
  Palette,
  Utensils,
  Share2,
  Heart,
  Facebook,
  Users,
  Youtube,
  Bot,
  Camera,
  Database,
  Eye,
  MessageSquareText,
  LineChart,
  ArrowRight,
  Share,
  BrainCircuit,
  BarChart3,
  Building2,
  Briefcase,
  Handshake,
  UserCheck,
  User,
  Tag,
  Key,
  FileText,
  FileSignature,
  ShieldCheck,
  UserPlus,
  PieChart
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import SEO from '../components/common/SEO';

// Local Error Boundary for safe debugging
class PageErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error: Error) { return { hasError: true, error }; }
  render() {
    if (this.state.hasError) {
      return <div className="p-10 text-center text-red-600"><h2>Service Page Crash</h2><p>{(this.state.error as any)?.message}</p></div>;
    }
    return this.props.children;
  }
}

export default function ServicesPage() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        // Small delay ensures the page is fully rendered before scrolling
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  const itServices = [
    {
      id: 1,
      title: "Full-Stack Website Development",
      description: "Custom, scalable websites built for performance.",
      icon: Monitor,
      gradient: "bg-blue-500/20 text-blue-400",
    },
    {
      id: 2,
      title: "Graphic Designing Services",
      description: "Visually stunning designs that build your brand.",
      icon: Palette,
      gradient: "bg-purple-500/20 text-purple-400",
    },
    {
      id: 3,
      title: "Restaurant Billing Software",
      description: "Smart billing solution for restaurants & cafes.",
      icon: Utensils,
      gradient: "bg-orange-500/20 text-orange-400",
    },
    {
      id: 4,
      title: "Social Media Marketing",
      description: "Grow your brand and engage your audience.",
      icon: Share2,
      gradient: "bg-emerald-500/20 text-emerald-400",
    },
    {
      id: 5,
      title: "NGO Website Designing Services",
      description: "Creative websites with impactful functionality.",
      icon: Heart,
      gradient: "bg-pink-500/20 text-pink-400",
    },
    {
      id: 6,
      title: "Facebook Marketing Service",
      description: "Boost reach and drive results with Facebook ads.",
      icon: Facebook,
      gradient: "bg-blue-600/20 text-blue-500",
    },
    {
      id: 7,
      title: "Multi User ERP Software Services",
      description: "Powerful ERP solutions for multiple users & roles.",
      icon: Users,
      gradient: "bg-indigo-500/20 text-indigo-400",
    },
    {
      id: 8,
      title: "YouTube Thumbnail Design Service",
      description: "Eye-catching thumbnails that get more clicks.",
      icon: Youtube,
      gradient: "bg-red-500/20 text-red-400",
    },
    {
      id: 9,
      title: "Machine Learning Solutions",
      description: "Custom ML models to solve real-world problems.",
      icon: Bot,
      gradient: "bg-orange-600/20 text-orange-500",
    },
    {
      id: 10,
      title: "AI Chatbots & Virtual Assistants",
      description: "Intelligent chatbots for better customer support.",
      icon: Camera,
      gradient: "bg-amber-500/20 text-amber-400",
    },
    {
      id: 11,
      title: "Data Analytics Services",
      description: "Transform data into insightful decisions.",
      icon: Database,
      gradient: "bg-purple-600/20 text-purple-400",
    },
    {
      id: 12,
      title: "Computer Vision Solutions",
      description: "Image & video analysis powered by AI.",
      icon: Eye,
      gradient: "bg-orange-500/20 text-orange-400",
    },
    {
      id: 13,
      title: "NLP Services",
      description: "Text analysis and processing for smarter interactions.",
      icon: MessageSquareText,
      gradient: "bg-rose-500/20 text-rose-400",
    },
    {
      id: 14,
      title: "AI Strategy Consulting",
      description: "Expert guidance to adopt AI the right way.",
      icon: LineChart,
      gradient: "bg-orange-500/20 text-orange-400",
    }
  ];

  const legalServices = [
    { id: 1, title: "Private Limited Company Incorporation", description: "Expert assistance in incorporating your Private Limited Company.", icon: Building2, gradient: "bg-blue-500/20 text-blue-400" },
    { id: 2, title: "LLP Registration", description: "Quick and hassle-free Limited Liability Partnership registration.", icon: Briefcase, gradient: "bg-purple-500/20 text-purple-400" },
    { id: 3, title: "Partnership Firm Registration", description: "Drafting partnership deeds and registering your firm securely.", icon: Handshake, gradient: "bg-orange-500/20 text-orange-400" },
    { id: 4, title: "OPC Registration", description: "Set up a One Person Company with complete legal compliance.", icon: UserCheck, gradient: "bg-emerald-500/20 text-emerald-400" },
    { id: 5, title: "Sole Proprietorship Setup", description: "Start your independent business with the right registrations.", icon: User, gradient: "bg-pink-500/20 text-pink-400" },
    { id: 6, title: "Company Name Reservation", description: "Check availability and reserve your unique company name.", icon: Tag, gradient: "bg-blue-600/20 text-blue-500" },
    { id: 7, title: "DIN & DSC Assistance", description: "Get Director Identification Number and Digital Signature Certificates.", icon: Key, gradient: "bg-indigo-500/20 text-indigo-400" },
    { id: 8, title: "PAN & TAN Application", description: "Seamless processing of corporate PAN and TAN applications.", icon: FileText, gradient: "bg-red-500/20 text-red-400" },
    { id: 9, title: "MOA & AOA Preparation", description: "Drafting Memorandum and Articles of Association professionally.", icon: FileSignature, gradient: "bg-amber-500/20 text-amber-400" },
    { id: 10, title: "Registered Office Compliance", description: "Ensure your registered office meets all statutory requirements.", icon: ShieldCheck, gradient: "bg-cyan-500/20 text-cyan-400" },
    { id: 11, title: "Director Appointment/Resignation", description: "Handle legal filings for changing company directors.", icon: UserPlus, gradient: "bg-rose-500/20 text-rose-400" },
    { id: 12, title: "Shareholding & Documentation", description: "Support for share transfers, equity changes, and documentation.", icon: PieChart, gradient: "bg-orange-500/20 text-orange-400" },
    { id: 13, title: "GST Registration & Filing", description: "Complete GST registration and regular return filing services.", icon: FileText, gradient: "bg-green-500/20 text-green-400" },
    { id: 14, title: "DSC (Digital Signature)", description: "Quick issuance of Class 3 Digital Signature Certificates.", icon: Key, gradient: "bg-yellow-500/20 text-yellow-400" },
    { id: 15, title: "Startup India Registration", description: "Get recognized under the Startup India initiative for tax benefits.", icon: Building2, gradient: "bg-pink-500/20 text-pink-400" },
    { id: 16, title: "Trademark Registration", description: "Protect your brand identity with Trademark and IP registration.", icon: Tag, gradient: "bg-purple-500/20 text-purple-400" }
  ];

  return (
    <PageErrorBoundary>
      <div className="min-h-screen bg-[#0f1523] font-sans selection:bg-orange-500/30">
        <SEO
          title="Our Services"
          description="Explore ASSETMAGNETS' AI services: Machine Learning, Chatbots, Data Analytics, and more."
        />

        {/* Hero Section */}
        <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-28">
          {/* Abstract Backgrounds */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-40 -left-40 w-[800px] h-[800px] bg-indigo-900/20 rounded-full blur-[120px] mix-blend-screen"></div>
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[120px] mix-blend-screen"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-900/10 rounded-full blur-[120px] mix-blend-screen"></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            {/* Floating Icons */}
            <motion.div 
              initial={{ opacity: 0, scale: 0 }} 
              animate={{ opacity: 1, scale: 1, y: [0, -20, 0] }} 
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden lg:flex absolute top-10 left-20 w-14 h-14 rounded-full border border-white/5 bg-white/5 items-center justify-center backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]"
            >
              <MessageSquareText className="w-6 h-6 text-purple-400/80" />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0 }} 
              animate={{ opacity: 1, scale: 1, y: [0, 20, 0] }} 
              transition={{ duration: 6, delay: 1, repeat: Infinity, ease: "easeInOut" }}
              className="hidden lg:flex absolute top-1/2 left-10 w-12 h-12 rounded-full border border-white/5 bg-white/5 items-center justify-center backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]"
            >
              <Share className="w-5 h-5 text-indigo-400/80" />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0 }} 
              animate={{ opacity: 1, scale: 1, y: [0, -25, 0] }} 
              transition={{ duration: 4.5, delay: 0.5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden lg:flex absolute top-10 right-32 w-16 h-16 rounded-full border border-white/5 bg-white/5 items-center justify-center backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]"
            >
              <BrainCircuit className="w-7 h-7 text-orange-400/80" />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0 }} 
              animate={{ opacity: 1, scale: 1, y: [0, 15, 0] }} 
              transition={{ duration: 5.5, delay: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden lg:flex absolute top-2/3 right-20 w-14 h-14 rounded-full border border-white/5 bg-white/5 items-center justify-center backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]"
            >
              <BarChart3 className="w-6 h-6 text-yellow-500/80" />
            </motion.div>

            {/* Pill */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="inline-flex items-center px-5 py-2 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 text-sm font-medium mb-8 backdrop-blur-md shadow-lg shadow-orange-500/5"
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></svg>
              AI-Powered Solutions
            </motion.div>

            {/* Headlines */}
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="text-4xl md:text-6xl lg:text-[4.5rem] font-extrabold text-white mb-6 tracking-tight leading-[1.1]"
            >
              Powerful AI Services <br />
              <span className="text-[#f97316]">for Modern Businesses</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 font-light"
            >
              We deliver intelligent, innovative, and scalable AI solutions<br className="hidden md:block" /> to help your business grow, automate, and lead the future.
            </motion.p>
          </div>
        </section>

        {/* Services Grid Section */}
        <section className="pb-24 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <div className="inline-flex items-center text-[#f97316] text-sm font-medium mb-4">
                <div className="h-px w-10 bg-orange-500/30 mr-3"></div>
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></svg>
                Our Services
                <div className="h-px w-10 bg-orange-500/30 ml-3"></div>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                End-to-End AI Solutions to Drive Your Success
              </h2>
            </motion.div>

            {/* IT Services Section */}
            <div id="it-services" className="mb-20 pt-20 -mt-20">
              <motion.h3 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
                className="text-2xl font-bold text-white mb-8 border-l-4 border-orange-500 pl-4"
              >
                IT Services
              </motion.h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {itServices.map((service, index) => {
                  const IconComponent = service.icon;
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-50px" }}
                      transition={{ duration: 0.5, delay: (index % 4) * 0.1 }}
                      key={service.id}
                      className="h-full"
                    >
                      <Link
                        to="/contact#contact-section"
                        className="group relative bg-[#151d2e] border border-gray-800 rounded-2xl p-6 flex flex-col hover:border-gray-700 hover:bg-[#1a2336] transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-orange-500/20 overflow-hidden cursor-pointer h-full"
                      >
                        {/* Glow effect on hover */}
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"></div>

                        <div className="relative z-10 flex items-start space-x-4 h-full">
                          <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center ${service.gradient} transition-transform group-hover:scale-110 group-hover:rotate-3 duration-500 shadow-lg`}>
                            <IconComponent className="w-6 h-6" />
                          </div>
                          <div className="flex flex-col h-full">
                            <h3 className="text-base font-semibold text-gray-100 mb-2 leading-snug group-hover:text-orange-400 transition-colors duration-300">
                              {service.title}
                            </h3>
                            <p className="text-sm text-gray-400 mb-4 flex-grow line-clamp-3">
                              {service.description}
                            </p>
                            <span className="inline-flex items-center text-orange-500 text-sm font-medium group-hover:text-orange-400 transition-colors mt-auto">
                              Contact <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-2 duration-300" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Legal Services Section */}
            <div id="legal-services" className="pt-20 -mt-20">
              <motion.h3 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
                className="text-2xl font-bold text-white mb-8 border-l-4 border-orange-500 pl-4"
              >
                Legal Services
              </motion.h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {legalServices.map((service, index) => {
                  const IconComponent = service.icon;
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-50px" }}
                      transition={{ duration: 0.5, delay: (index % 4) * 0.1 }}
                      key={service.id}
                      className="h-full"
                    >
                      <Link
                        to="/contact#contact-section"
                        className="group relative bg-[#151d2e] border border-gray-800 rounded-2xl p-6 flex flex-col hover:border-gray-700 hover:bg-[#1a2336] transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-orange-500/20 overflow-hidden cursor-pointer h-full"
                      >
                        {/* Glow effect on hover */}
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"></div>

                        <div className="relative z-10 flex items-start space-x-4 h-full">
                          <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center ${service.gradient} transition-transform group-hover:scale-110 group-hover:rotate-3 duration-500 shadow-lg`}>
                            <IconComponent className="w-6 h-6" />
                          </div>
                          <div className="flex flex-col h-full">
                            <h3 className="text-base font-semibold text-gray-100 mb-2 leading-snug group-hover:text-orange-400 transition-colors duration-300">
                              {service.title}
                            </h3>
                            <p className="text-sm text-gray-400 mb-4 flex-grow line-clamp-3">
                              {service.description}
                            </p>
                            <span className="inline-flex items-center text-orange-500 text-sm font-medium group-hover:text-orange-400 transition-colors mt-auto">
                              Contact <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-2 duration-300" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

          </div>
        </section>

      </div>
    </PageErrorBoundary>
  );
}
