import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Zap, Shield, Globe, Database, Brain, Rocket, Monitor, Cloud, Star, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, Card } from '../components/ui';
import SEO from '../components/common/SEO';

export default function HomePage() {
  const clientLogos = [
    { name: 'TechFlow', icon: Zap },
    { name: 'GlobalNet', icon: Globe },
    { name: 'Securitas', icon: Shield },
    { name: 'InnovateAI', icon: Brain },
    { name: 'DataSync', icon: Database },
    { name: 'CloudScale', icon: Cloud },
    { name: 'SysMonitor', icon: Monitor },
    { name: 'AeroSpace', icon: Rocket },
  ];



  const [testimonials, setTestimonials] = useState<any[]>([]);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const { databaseService } = await import('../services/httpClient');
        const data = await databaseService.getPublicTestimonials();
        const apiTestimonials = Array.isArray(data) ? data : (data as any)?.data || [];
        
        // If API returns no testimonials, we can fallback to empty or keep the UI gracefully empty
        if (apiTestimonials.length > 0) {
          setTestimonials(apiTestimonials);
        } else {
          // Hardcoded fallback just in case database is empty
          setTestimonials([
            {
              name: "Rajesh Kumar",
              company: "TechFlow Solutions",
              logoUrl: "Zap",
              text: '"ASSETMAGNETS has completely transformed how we manage operations. Our efficiency improved by 40%, and the AI integration was seamless. Best investment we made!"',
              rating: 5
            },
            {
              name: "Priya Sharma",
              company: "GlobalNet Enterprise",
              logoUrl: "Globe",
              text: '"The data analytics dashboard helps me understand trends perfectly. We\'ve increased our revenue by 25% since switching to their platform. Highly recommended!"',
              rating: 5
            },
            {
              name: "Mohammed Ali",
              company: "InnovateAI Tech",
              logoUrl: "Brain",
              text: '"No more operational mix-ups! The precision of their tools changed everything. Our team loves it, and our overall accuracy is now 99%. Thank you ASSETMAGNETS team!"',
              rating: 5
            }
          ]);
        }
      } catch (error) {
        console.error("Error fetching testimonials", error);
      }
    };
    fetchTestimonials();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Home"
        description="Transform your business with ASSETMAGNETS - Expert AI Solutions, Courses, and Consulting."
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "ASSETMAGNETS",
            "url": "https://assetmagnets.com",
            "logo": "https://assetmagnets.com/logo.png",
            "contactPoint": {
              "@type": "ContactPoint",
              "telephone": "+91 9777295707",
              "contactType": "customer service"
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "ASSETMAGNETS",
            "url": "https://assetmagnets.com"
          }
        ]}
      />
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 to-amber-600/10"></div>
          {/* Animated floating elements */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-20 animate-float"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-amber-200 rounded-full opacity-30 animate-float animation-delay-200"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-yellow-200 rounded-full opacity-25 animate-float animation-delay-400"></div>
          <div className="absolute bottom-40 right-1/3 w-18 h-18 bg-orange-300 rounded-full opacity-20 animate-float animation-delay-600"></div>
          
          {/* Watermark Logo (Request 3) */}
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none select-none">
            <span className="text-[40rem] font-black tracking-tighter leading-none">AM</span>
          </div>
        </div>
        {/* Reduced padding from py-24 to py-12/16 to pull content up */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
          <div className="text-center">

            {/* Badge */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-800 text-sm font-medium mb-6 shadow-sm">
              <Sparkles className="w-4 h-4 mr-2" />
              Powered by ASSETMAGNETS AI Technology
            </div>

            {/* Logo */}
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl flex items-center justify-center shadow-2xl animate-glow">
                <span className="text-white font-bold text-3xl">AM</span>
              </div>
            </div>

            {/* Heading */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-4 leading-tight">
              Transform Your Business with{' '}
              <span className="bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent">
                ASSETMAGNETS
              </span>
            </h1>

            {/* Description - Reduced bottom margin slightly */}
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
              Unlock the power of artificial intelligence with our cutting-edge services,
              comprehensive courses, and expert consulting to accelerate your digital transformation.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pb-4">
              <Link to="/courses">
                <Button size="lg" className="bg-gradient-to-r from-orange-600 to-orange-800 text-white hover:from-orange-700 hover:to-orange-900 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                  Explore Courses
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/services">
                <Button variant="outline" size="lg" className="border-2 border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-300">
                  Our Services
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* --- MOUSE SCROLL INDICATOR --- */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 hidden md:flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Scroll</span>
          <div className="w-5 h-8 border-2 border-orange-600/50 rounded-full flex justify-center p-1 bg-white/30 backdrop-blur-sm">
            <div className="w-1 h-2 bg-orange-600 rounded-full animate-ping"></div>
          </div>
        </div>
      </section>



      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-gray-900 transition-colors du  ration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose ASSETMAGNETS?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              We combine cutting-edge AI technology with industry expertise to deliver
              transformative solutions that attract and optimize your digital assets.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* CARD 1 */}
            <div className="group">
              <Card className="p-8 text-center h-full 
          bg-white dark:bg-gray-800 
          shadow-lg hover:shadow-2xl hover:shadow-orange-500/20
          border border-transparent hover:border-orange-500 
          transform hover:scale-105 
          transition-all duration-300">

                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-orange-500/25 transition-all duration-300">
                  <Zap className="w-8 h-8 text-white" />
                </div>

                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Lightning Fast
                </h3>

                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Deploy AI solutions rapidly with our pre-built models and
                  frameworks, reducing time-to-market significantly.
                </p>
              </Card>
            </div>

            {/* CARD 2 */}
            <div className="group">
              <Card className="p-8 text-center h-full 
          bg-white dark:bg-gray-800 
          shadow-lg hover:shadow-2xl hover:shadow-green-500/20
          border border-transparent hover:border-orange-500 
          transform hover:scale-105 
          transition-all duration-300">

                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-emerald-500/25 transition-all duration-300">
                  <Shield className="w-8 h-8 text-white" />
                </div>

                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Enterprise Security
                </h3>

                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Bank-level security with end-to-end encryption, compliance with
                  industry standards, and data privacy protection.
                </p>
              </Card>
            </div>

            {/* CARD 3 */}
            <div className="group">
              <Card className="p-8 text-center h-full 
          bg-white dark:bg-gray-800 
          shadow-lg hover:shadow-2xl hover:shadow-orange-500/20
          border border-transparent hover:border-orange-500 
          transform hover:scale-105 
          transition-all duration-300">

                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-orange-500/25 transition-all duration-300">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>

                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  AI-Powered Innovation
                </h3>

                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Leverage the latest in machine learning, natural language
                  processing, and computer vision technologies.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Combined Stats & Testimonials Section */}
      <section className="py-24 bg-[#0f172a] relative overflow-hidden">
        <style>{`
          @keyframes infiniteScroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-testimonial-carousel {
            display: flex;
            width: max-content;
            animation: infiniteScroll 40s linear infinite;
          }
          .animate-testimonial-carousel:hover {
            animation-play-state: paused;
          }
        `}</style>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* STATS PART */}
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-shadow">
              Trusted by Industry Leaders
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Our AI solutions have helped thousands of companies achieve remarkable results.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24 pb-20 border-b border-gray-800">
            <div className="text-center group">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  100+
                </div>
                <div className="text-gray-600 font-medium">Happy Customers</div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  15+
                </div>
                <div className="text-gray-600 font-medium">AI Projects Completed</div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  99%
                </div>
                <div className="text-gray-600 font-medium">Client Satisfaction</div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  3+
                </div>
                <div className="text-gray-600 font-medium">Countries Served</div>
              </div>
            </div>
          </div>

          {/* TESTIMONIALS PART */}
          <div className="text-center mb-16">
            
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              What Our Partners Say
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Real reviews from business owners who transformed their operations with ASSETMAGNETS
            </p>
          </div>
        </div>

        {/* TESTIMONIAL CAROUSEL */}
        <div className="relative w-full overflow-hidden pb-12">
          {/* Navigation Arrows for visual match to screenshot */}
          <button className="hidden lg:flex absolute left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-gray-700 bg-[#1e293b]/80 backdrop-blur items-center justify-center text-gray-400 hover:text-white hover:border-orange-500 z-20">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button className="hidden lg:flex absolute right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-gray-700 bg-[#1e293b]/80 backdrop-blur items-center justify-center text-gray-400 hover:text-white hover:border-orange-500 z-20">
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Dark fade overlays for ends of marquee */}
          <div className="absolute inset-y-0 left-0 w-16 md:w-48 bg-gradient-to-r from-[#0f172a] to-transparent z-10 pointer-events-none"></div>
          <div className="absolute inset-y-0 right-0 w-16 md:w-48 bg-gradient-to-l from-[#0f172a] to-transparent z-10 pointer-events-none"></div>

          <div className="animate-testimonial-carousel hover:pause  ">
            {/* Duplicating the array multiple times to ensure seamless infinite looping */}
            {testimonials.length > 0 && [...testimonials, ...testimonials, ...testimonials, ...testimonials].map((testimonial, idx) => {
              return (
                <div key={idx} className="w-[350px] shrink-0 mx-4 bg-[#1e293b] rounded-2xl p-8 border border-gray-700/50 hover:border-orange-500/30 transition-all duration-300">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="relative">
                      <div className="w-14 h-14 bg-gradient-to-br from-gray-700 to-gray-800 rounded-full flex items-center justify-center border-2 border-gray-600 shadow-inner overflow-hidden">
                        {testimonial.logoUrl ? (
                          <img src={testimonial.logoUrl} alt={testimonial.company} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl font-bold text-orange-400">
                            {(testimonial.company || testimonial.name || '?').charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-[#1e293b]">
                        <Check className="w-3 h-3 text-white stroke-[3]" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-lg leading-snug">{testimonial.name}</h4>
                      <p className="text-gray-400 text-sm whitespace-nowrap overflow-hidden text-ellipsis w-40">{testimonial.company}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-5">
                    {[...Array(5)].map((_, i) => {
                      const fillValue = Math.min(Math.max(testimonial.rating - i, 0), 1);
                      return (
                        <div key={`star-${idx}-${i}`} className="relative w-4 h-4 shadow-sm">
                          <Star className="absolute inset-0 text-gray-600 w-4 h-4" />
                          <div className="absolute inset-0 overflow-hidden" style={{ width: `${fillValue * 100}%` }}>
                            <Star className="text-orange-500 fill-orange-500 w-4 h-4 transition-all duration-500" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-gray-300 leading-relaxed text-[15px] italic">
                    {testimonial.text}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Pagination Dots */}
          <div className="flex justify-center items-center gap-2 mt-12">
            <div className="w-8 h-2 rounded-full bg-orange-500"></div>
            <div className="w-2 h-2 rounded-full bg-gray-600 cursor-pointer hover:bg-gray-400 transition-colors"></div>
            <div className="w-2 h-2 rounded-full bg-gray-600 cursor-pointer hover:bg-gray-400 transition-colors"></div>
            <div className="w-2 h-2 rounded-full bg-gray-600 cursor-pointer hover:bg-gray-400 transition-colors"></div>
            <div className="w-2 h-2 rounded-full bg-gray-600 cursor-pointer hover:bg-gray-400 transition-colors"></div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-orange-600 to-orange-800 relative overflow-hidden">
        {/* Updated overlays to match the orange theme */}
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-orange-600/20 to-red-600/20"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
              Ready to Transform Your Business?
            </h2>

            {/* Changed text-blue-100 to text-orange-50 for better contrast on orange */}
            <p className="text-xl md:text-2xl text-orange-50 mb-10 leading-relaxed">
              Join thousands of companies already using our AI solutions to drive growth and innovation.
            </p>

            <Link to="/contact">
              {/* Changed text-blue-600 to text-orange-600 */}
              <Button className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-4 text-lg font-semibold shadow-2xl hover:shadow-white/25 transform hover:scale-105 transition-all duration-300">
                Get Started Today
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
