import React, { useState, Component, type ReactNode } from 'react';
import {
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
      title: "Machine Learning Solutions",
      description: "Custom ML models tailored to your business needs.",
      icon: Brain,
      features: ["Predictive Analytics", "Custom Model Development"],
      price: "Starting at ₹4,999",
      gradient: "from-orange-500 to-red-500",
      delay: "0ms"
    },
    {
      id: 2,
      title: "AI Chatbots & Virtual Assistants",
      description: "Intelligent conversational AI.",
      icon: Bot,
      features: ["NLP", "24/7 Support"],
      price: "Starting at ₹6,999",
      gradient: "from-orange-500 to-amber-500",
      delay: "100ms"
    },
    {
      id: 3,
      title: "Data Analytics",
      description: "Transform data into insights.",
      icon: Database,
      features: ["Real-time Analytics", "Dashboards"],
      price: "Starting at ₹3,999",
      gradient: "from-amber-500 to-yellow-500",
      delay: "200ms"
    },
    {
      id: 4,
      title: "Computer Vision",
      description: "Image and video analysis.",
      icon: Eye,
      features: ["Object Detection", "QC"],
      price: "Starting at ₹3,999",
      gradient: "from-orange-600 to-orange-400",
      delay: "300ms"
    },
    {
      id: 5,
      title: "NLP",
      description: "Text analysis and processing.",
      icon: MessageSquare,
      features: ["Sentiment Analysis", "Content Gen"],
      price: "Starting at ₹4,499",
      gradient: "from-red-500 to-orange-500",
      delay: "400ms"
    },
    {
      id: 6,
      title: "AI Strategy",
      description: "Expert guidance on AI adoption.",
      icon: TrendingUp,
      features: ["Roadmap", "ROI Analysis"],
      price: "Starting at ₹1,999",
      gradient: "from-orange-500 to-yellow-600",
      delay: "500ms"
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
        <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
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
