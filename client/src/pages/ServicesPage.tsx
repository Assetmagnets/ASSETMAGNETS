import React, { useState, Component, type ReactNode } from 'react';
import {
  Laptop,
  Palette,
  Utensils,
  Share2,
  HeartHandshake,
  Facebook,
  Users,
  Video,
  Brain,
  Bot,
  Database,
  Eye,
  MessageSquare,
  TrendingUp,
  Zap,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import { Card, Button } from '../components/ui';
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
  const [hoveredService, setHoveredService] = useState<number | null>(null);
  const isLoading = false;

  const staticServices = [
    {
      id: 1,
      title: "Real-Estate Website Development",
      description: "Custom digital solutions bridging the property market.",
      icon: Laptop,
      features: ["Web Designing Solution Service", "Online Shopping System"],
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      id: 2,
      title: "Graphic Designing Services",
      description: "Visually stunning brand and aesthetic designs.",
      icon: Palette,
      features: ["Creative Webdesign Services", "Design And Creative Services"],
      gradient: "from-purple-500 to-pink-500",
    },
    {
      id: 3,
      title: "Restaurant Billing Software",
      description: "Robust POS mapping for flawless restaurant service.",
      icon: Utensils,
      features: ["Restaurant POS Software", "Restaurant Billing Software"],
      gradient: "from-orange-500 to-red-500",
    },
    {
      id: 4,
      title: "Social Media Marketing",
      description: "Empowering your brand's digital identity.",
      icon: Share2,
      features: ["Social Media Management for Hospital", "E-Commerce Marketing Services"],
      gradient: "from-emerald-500 to-teal-500",
    },
    {
      id: 5,
      title: "Ngo Website Designing Service",
      description: "Connecting hearts with impactful interfaces.",
      icon: HeartHandshake,
      features: ["Dynamic Web Designing Services", "Static Website Designing Services"],
      gradient: "from-rose-400 to-red-500",
    },
    {
      id: 6,
      title: "Facebook Marketing Service",
      description: "Master level ad-targeting frameworks.",
      icon: Facebook,
      features: ["Instagram Marketing Service"],
      gradient: "from-blue-600 to-blue-800",
    },
    {
      id: 7,
      title: "Multi User ERP Software Services",
      description: "Scalable enterprise architectures.",
      icon: Users,
      features: ["Software Development Services"],
      gradient: "from-indigo-500 to-purple-600",
    },
    {
      id: 8,
      title: "YouTube Thumbnail Design Service",
      description: "High CTR magnetic visuals.",
      icon: Video,
      features: ["Custom Thumbnail Strategy", "Analytics Review"],
      gradient: "from-red-500 to-red-700",
    },
    {
      id: 9,
      title: "Machine Learning Solutions",
      description: "Custom ML models tailored to your business needs.",
      icon: Brain,
      features: ["Predictive Analytics", "Custom Model Gen"],
      gradient: "from-orange-500 to-red-500",
    },
    {
      id: 10,
      title: "AI Chatbots & Virtual Assistants",
      description: "Intelligent conversational AI.",
      icon: Bot,
      features: ["NLP", "24/7 Support"],
      gradient: "from-orange-500 to-amber-500",
    },
    {
      id: 11,
      title: "Data Analytics",
      description: "Transform data into insights.",
      icon: Database,
      features: ["Real-time Analytics", "Dashboards"],
      gradient: "from-amber-500 to-yellow-500",
    },
    {
      id: 12,
      title: "Computer Vision",
      description: "Image and video analysis.",
      icon: Eye,
      features: ["Object Detection", "Quality Control"],
      gradient: "from-orange-600 to-orange-400",
    },
    {
      id: 13,
      title: "NLP Services",
      description: "Text analysis and processing.",
      icon: MessageSquare,
      features: ["Sentiment Analysis", "Content Gen"],
      gradient: "from-red-500 to-orange-500",
    },
    {
      id: 14,
      title: "AI Strategy",
      description: "Expert guidance on AI adoption.",
      icon: TrendingUp,
      features: ["Roadmap Planning", "ROI Analysis"],
      gradient: "from-orange-500 to-yellow-600",
    }
  ];

  return (
    <PageErrorBoundary>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* SEO Commented out for debug
        <SEO
          title="Our Services"
          description="Explore ASSETMAGNETS' AI services: Machine Learning, Chatbots, Data Analytics, and more."
        /> */}

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 min-h-[calc(100vh-4rem)] flex flex-col justify-center py-24">
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 to-amber-600/10"></div>
            {/* Animated floating elements */}
            <div className="absolute top-20 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-20 animate-float"></div>
            <div className="absolute top-40 right-20 w-16 h-16 bg-amber-200 rounded-full opacity-30 animate-float animation-delay-200"></div>
            <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-yellow-200 rounded-full opacity-25 animate-float animation-delay-400"></div>
            <div className="absolute bottom-40 right-1/3 w-18 h-18 bg-orange-300 rounded-full opacity-20 animate-float animation-delay-600"></div>
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-800 text-sm font-medium mb-8">
              <Zap className="w-4 h-4 mr-2" />
              AI-Powered Solutions
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Transform Your Business with <span className="text-orange-600">AI Services</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-12">
              Accelerate growth with our expert AI solutions.
            </p>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-24 bg-white dark:bg-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {staticServices.map((service, index) => {
                const IconComponent = service.icon;
                return (
                  <div
                    key={service.id}
                    className="group"
                    onMouseEnter={() => setHoveredService(index)}
                    onMouseLeave={() => setHoveredService(null)}
                  >
                    <Card className="p-8 h-full bg-white dark:bg-gray-700 shadow-lg border-0 relative overflow-hidden">
                      <div className={`w-16 h-16 bg-gradient-to-br ${service.gradient} rounded-2xl flex items-center justify-center mb-6`}>
                        <IconComponent className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                        {service.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-6">
                        {service.description}
                      </p>
                      <ul className="space-y-2 mb-6">
                        {service.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                            <CheckCircle className="w-4 h-4 text-orange-500 mr-2" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Link to="/contact">
                        <Button size="sm" className="w-full">Learn More</Button>
                      </Link>
                    </Card>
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
