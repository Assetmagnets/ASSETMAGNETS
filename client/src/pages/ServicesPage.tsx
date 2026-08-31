import React, { Component, type ReactNode } from 'react';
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
  BarChart3
} from 'lucide-react';
import { Link } from 'react-router-dom';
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
  const staticServices = [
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
            <div className="hidden lg:flex absolute top-10 left-20 w-14 h-14 rounded-full border border-white/5 bg-white/5 items-center justify-center animate-bounce backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]" style={{animationDuration: '4s'}}>
              <MessageSquareText className="w-6 h-6 text-purple-400/80" />
            </div>
            <div className="hidden lg:flex absolute top-1/2 left-10 w-12 h-12 rounded-full border border-white/5 bg-white/5 items-center justify-center animate-bounce backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]" style={{animationDuration: '5s', animationDelay: '1s'}}>
              <Share className="w-5 h-5 text-indigo-400/80" />
            </div>
            <div className="hidden lg:flex absolute top-10 right-32 w-16 h-16 rounded-full border border-white/5 bg-white/5 items-center justify-center animate-bounce backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]" style={{animationDuration: '4.5s', animationDelay: '0.5s'}}>
              <BrainCircuit className="w-7 h-7 text-orange-400/80" />
            </div>
            <div className="hidden lg:flex absolute top-2/3 right-20 w-14 h-14 rounded-full border border-white/5 bg-white/5 items-center justify-center animate-bounce backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]" style={{animationDuration: '5.5s', animationDelay: '1.5s'}}>
              <BarChart3 className="w-6 h-6 text-yellow-500/80" />
            </div>

            {/* Pill */}
            <div className="inline-flex items-center px-5 py-2 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 text-sm font-medium mb-8 backdrop-blur-md shadow-lg shadow-orange-500/5">
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></svg>
              AI-Powered Solutions
            </div>
            
            {/* Headlines */}
            <h1 className="text-4xl md:text-6xl lg:text-[4.5rem] font-extrabold text-white mb-6 tracking-tight leading-[1.1]">
              Powerful AI Services <br />
              <span className="text-[#f97316]">for Modern Businesses</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 font-light">
              We deliver intelligent, innovative, and scalable AI solutions<br className="hidden md:block" /> to help your business grow, automate, and lead the future.
            </p>
          </div>
        </section>

        {/* Services Grid Section */}
        <section className="pb-24 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center mb-16">
              <div className="inline-flex items-center text-[#f97316] text-sm font-medium mb-4">
                <div className="h-px w-10 bg-orange-500/30 mr-3"></div>
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></svg>
                Our Services
                <div className="h-px w-10 bg-orange-500/30 ml-3"></div>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                End-to-End AI Solutions to Drive Your Success
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {staticServices.map((service) => {
                const IconComponent = service.icon;
                return (
                  <div
                    key={service.id}
                    className="group bg-[#151d2e] border border-gray-800 rounded-2xl p-6 flex flex-col hover:border-gray-700 hover:bg-[#1a2336] transition-all duration-300"
                  >
                    <div className="flex items-start space-x-4 h-full">
                      <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center ${service.gradient} transition-transform group-hover:scale-110 duration-300`}>
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <div className="flex flex-col h-full">
                        <h3 className="text-base font-semibold text-gray-100 mb-2 leading-snug">
                          {service.title}
                        </h3>
                        <p className="text-sm text-gray-400 mb-4 flex-grow line-clamp-3">
                          {service.description}
                        </p>
                        <Link to="/contact#contact-section" className="inline-flex items-center text-orange-500 text-sm font-medium hover:text-orange-400 transition-colors mt-auto">
                          Contact <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </section>

      </div>
    </PageErrorBoundary>
  );
}
