import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Zap, Shield, Globe, Database, Brain, Rocket, Monitor, Cloud, Star, Check, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react';
import { Button, Card } from '../components/ui';
import SEO from '../components/common/SEO';
import ChatWidget from '../components/chatbot/ChatWidget';
import landingVideo from '../assets/landing_video.mp4';

export default function HomePage() {
  const navigate = useNavigate();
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
        
        setTestimonials(apiTestimonials);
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
      {/* Hero Section - Always Dark for Premium Video Presentation */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center justify-center bg-black">
        <div className="absolute inset-0 z-0 bg-black">
          <video 
            autoPlay 
            loop 
            muted 
            playsInline
            preload="auto"
            className="w-full h-full object-cover opacity-80"
          >
            <source src={landingVideo} type="video/mp4" />
          </video>
          {/* Subtle dark overlay so the video shines while keeping text readable */}
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-transparent to-orange-900/20 mix-blend-overlay"></div>
          
          {/* Subtle floating elements for extra aesthetic */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-orange-500 rounded-full opacity-20 animate-float blur-3xl"></div>
          <div className="absolute bottom-20 right-1/4 w-32 h-32 bg-amber-500 rounded-full opacity-20 animate-float animation-delay-400 blur-3xl"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20 w-full">
          <div className="text-center">

            {/* Badge */}
            <div className="inline-flex items-center px-5 py-2 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-orange-400 text-sm font-medium mb-8 shadow-lg">
              <Sparkles className="w-4 h-4 mr-2 text-orange-400" />
              Powered by ASSETMAGNETS AI Technology
            </div>

            {/* Heading */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight tracking-tight drop-shadow-md">
              Transform Your Business with<br/>
              <span className="bg-gradient-to-r from-orange-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent drop-shadow-lg">
                ASSETMAGNETS
              </span>
            </h1>

            {/* Description - Reduced bottom margin slightly */}
            <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-3xl mx-auto leading-relaxed font-medium drop-shadow-md">
              Unlock the power of artificial intelligence with our cutting-edge services,
              comprehensive courses, and expert consulting to accelerate your digital
              transformation.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pb-8">
              <Button
                onClick={() => navigate('/services')}
                size="lg"
                className="w-full sm:w-auto min-w-[200px] bg-gradient-to-r from-orange-600 to-orange-700 text-white hover:from-orange-700 hover:to-orange-800 border-none shadow-[0_4px_14px_0_rgba(234,88,12,0.39)] hover:shadow-[0_6px_20px_rgba(234,88,12,0.23)] px-8 py-4 rounded-xl font-bold text-base transform hover:-translate-y-1 transition-all duration-300"
              >
                Explore Services
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                onClick={() => navigate('/courses')}
                variant="outline"
                size="lg"
                className="w-full sm:w-auto min-w-[200px] bg-transparent backdrop-blur-sm border-2 border-orange-500/50 text-white hover:bg-orange-500/20 hover:border-orange-500 px-8 py-4 rounded-xl font-bold text-base flex items-center justify-center transform hover:-translate-y-1 transition-all duration-300"
              >
                <GraduationCap className="w-5 h-5 text-orange-400 mr-2" />
                View Courses
              </Button>
            </div>
          </div>
        </div>

        {/* --- MOUSE SCROLL INDICATOR --- */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 hidden md:flex flex-col items-center gap-2 animate-bounce z-20">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest drop-shadow-md">Scroll</span>
          <div className="w-5 h-8 border-2 border-gray-500 rounded-full flex justify-center p-1 bg-black/20 backdrop-blur-sm">
            <div className="w-1 h-2 bg-orange-500 rounded-full animate-ping"></div>
          </div>
        </div>
      </section>



      {/* Features Section */}
      <section className="py-24 bg-gray-50 dark:bg-gray-950 transition-colors duration-300 relative border-t border-gray-200 dark:border-gray-900">
        <div className="absolute inset-0 bg-gradient-to-b from-white/50 dark:from-gray-900/50 to-transparent pointer-events-none transition-colors duration-300"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 drop-shadow-sm dark:drop-shadow-md transition-colors duration-300">
              Why Choose ASSETMAGNETS?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto font-medium transition-colors duration-300">
              We combine cutting-edge AI technology with industry expertise to deliver
              transformative solutions that attract and optimize your digital assets.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* CARD 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="group"
            >
              <Card className="p-8 text-center h-full bg-white/70 dark:bg-gray-900/40 backdrop-blur-xl shadow-lg border border-gray-200 dark:border-gray-800 hover:border-orange-500/50 dark:hover:border-orange-500/50 transform hover:-translate-y-2 transition-all duration-500">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_15px_rgba(249,115,22,0.3)] group-hover:shadow-[0_0_25px_rgba(249,115,22,0.6)] transition-all duration-300">
                  <Zap className="w-8 h-8 text-white drop-shadow-sm" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">
                  Lightning Fast
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed font-medium transition-colors duration-300">
                  Deploy AI solutions rapidly with our pre-built models and
                  frameworks, reducing time-to-market significantly.
                </p>
              </Card>
            </motion.div>

            {/* CARD 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="group"
            >
              <Card className="p-8 text-center h-full bg-white/70 dark:bg-gray-900/40 backdrop-blur-xl shadow-lg border border-gray-200 dark:border-gray-800 hover:border-amber-500/50 dark:hover:border-amber-500/50 transform hover:-translate-y-2 transition-all duration-500">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_15px_rgba(245,158,11,0.3)] group-hover:shadow-[0_0_25px_rgba(245,158,11,0.6)] transition-all duration-300">
                  <Shield className="w-8 h-8 text-white drop-shadow-sm" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">
                  Enterprise Security
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed font-medium transition-colors duration-300">
                  Bank-level security with end-to-end encryption, compliance with
                  industry standards, and data privacy protection.
                </p>
              </Card>
            </motion.div>

            {/* CARD 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="group"
            >
              <Card className="p-8 text-center h-full bg-white/70 dark:bg-gray-900/40 backdrop-blur-xl shadow-lg border border-gray-200 dark:border-gray-800 hover:border-orange-500/50 dark:hover:border-orange-500/50 transform hover:-translate-y-2 transition-all duration-500">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_15px_rgba(249,115,22,0.3)] group-hover:shadow-[0_0_25px_rgba(249,115,22,0.6)] transition-all duration-300">
                  <Sparkles className="w-8 h-8 text-white drop-shadow-sm" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">
                  AI-Powered Innovation
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed font-medium transition-colors duration-300">
                  Leverage the latest in machine learning, natural language
                  processing, and computer vision technologies.
                </p>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Combined Stats & Testimonials Section */}
      <section className="py-24 bg-gray-100 dark:bg-gray-950 relative overflow-hidden transition-colors duration-300">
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
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 text-shadow-sm dark:text-shadow transition-colors duration-300">
              Trusted by Industry Leaders
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed transition-colors duration-300">
              Our AI solutions have helped thousands of companies achieve remarkable results.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24 pb-20 border-b border-gray-300 dark:border-gray-900 transition-colors duration-300">
            <div className="text-center group">
              <div className="bg-white/60 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 backdrop-blur-md rounded-2xl p-6 shadow-lg hover:shadow-[0_0_20px_rgba(249,115,22,0.15)] transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent mb-2 drop-shadow-sm">
                  100+
                </div>
                <div className="text-gray-600 dark:text-gray-400 font-semibold tracking-wide transition-colors duration-300">Happy Customers</div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white/60 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 backdrop-blur-md rounded-2xl p-6 shadow-lg hover:shadow-[0_0_20px_rgba(249,115,22,0.15)] transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent mb-2 drop-shadow-sm">
                  15+
                </div>
                <div className="text-gray-600 dark:text-gray-400 font-semibold tracking-wide transition-colors duration-300">AI Projects</div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white/60 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 backdrop-blur-md rounded-2xl p-6 shadow-lg hover:shadow-[0_0_20px_rgba(249,115,22,0.15)] transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent mb-2 drop-shadow-sm">
                  99%
                </div>
                <div className="text-gray-600 dark:text-gray-400 font-semibold tracking-wide transition-colors duration-300">Client Satisfaction</div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white/60 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 backdrop-blur-md rounded-2xl p-6 shadow-lg hover:shadow-[0_0_20px_rgba(249,115,22,0.15)] transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent mb-2 drop-shadow-sm">
                  3+
                </div>
                <div className="text-gray-600 dark:text-gray-400 font-semibold tracking-wide transition-colors duration-300">Countries Served</div>
              </div>
            </div>
          </div>

          {/* TESTIMONIALS PART - Only shown when testimonials exist in database */}
          {testimonials.length > 0 && (
          <div className="text-center mb-16">
            
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">
              What Our Partners Say
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto transition-colors duration-300">
              Real reviews from business owners who transformed their operations with ASSETMAGNETS
            </p>
          </div>
          )}
        </div>

        {/* TESTIMONIAL CAROUSEL - Only shown when testimonials exist */}
        {testimonials.length > 0 && (
        <div className="relative w-full overflow-hidden pb-12">
          {/* Navigation Arrows for visual match to screenshot */}
          <button className="hidden lg:flex absolute left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-gray-700 bg-[#1e293b]/80 backdrop-blur items-center justify-center text-gray-400 hover:text-white hover:border-orange-500 z-20">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button className="hidden lg:flex absolute right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-gray-700 bg-[#1e293b]/80 backdrop-blur items-center justify-center text-gray-400 hover:text-white hover:border-orange-500 z-20">
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Dark fade overlays for ends of marquee */}
          <div className="absolute inset-y-0 left-0 w-16 md:w-48 bg-gradient-to-r from-gray-100 dark:from-gray-950 to-transparent z-10 pointer-events-none transition-colors duration-300"></div>
          <div className="absolute inset-y-0 right-0 w-16 md:w-48 bg-gradient-to-l from-gray-100 dark:from-gray-950 to-transparent z-10 pointer-events-none transition-colors duration-300"></div>

          <div className="animate-testimonial-carousel hover:pause  ">
            {/* Duplicating the array multiple times to ensure seamless infinite looping */}
            {[...testimonials, ...testimonials, ...testimonials, ...testimonials].map((testimonial, idx) => {
              return (
                <div key={idx} className="w-[350px] shrink-0 mx-4 bg-white dark:bg-[#1e293b] rounded-2xl p-8 border border-gray-200 dark:border-gray-700/50 hover:border-orange-500/30 transition-all duration-300 shadow-md dark:shadow-none">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="relative">
                      <div className="w-14 h-14 bg-gradient-to-br from-gray-100 dark:from-gray-700 to-gray-200 dark:to-gray-800 rounded-full flex items-center justify-center border-2 border-gray-300 dark:border-gray-600 shadow-inner overflow-hidden">
                        {testimonial.logoUrl ? (
                          <img src={testimonial.logoUrl} alt={testimonial.company} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl font-bold text-orange-500 dark:text-orange-400">
                            {(testimonial.company || testimonial.name || '?').charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white dark:border-[#1e293b]">
                        <Check className="w-3 h-3 text-white stroke-[3]" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-gray-900 dark:text-white font-semibold text-lg leading-snug transition-colors duration-300">{testimonial.name}</h4>
                      <p className="text-gray-500 dark:text-gray-400 text-sm whitespace-nowrap overflow-hidden text-ellipsis w-40 transition-colors duration-300">{testimonial.company}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-5">
                    {[...Array(5)].map((_, i) => {
                      const fillValue = Math.min(Math.max(testimonial.rating - i, 0), 1);
                      return (
                        <div key={`star-${idx}-${i}`} className="relative w-4 h-4 shadow-sm">
                          <Star className="absolute inset-0 text-gray-300 dark:text-gray-600 w-4 h-4 transition-colors duration-300" />
                          <div className="absolute inset-0 overflow-hidden" style={{ width: `${fillValue * 100}%` }}>
                            <Star className="text-orange-500 fill-orange-500 w-4 h-4 transition-all duration-500" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-[15px] italic transition-colors duration-300">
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
        )}
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gray-50 dark:bg-gray-950 relative overflow-hidden border-t border-gray-200 dark:border-gray-900 transition-colors duration-300">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center opacity-10 mix-blend-multiply dark:mix-blend-screen transition-all duration-300"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-gray-50 dark:from-gray-950 via-gray-50/80 dark:via-gray-950/80 to-transparent transition-colors duration-300"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 via-transparent to-amber-500/10"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-6 leading-tight drop-shadow-sm dark:drop-shadow-lg transition-colors duration-300">
              Ready to <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500 dark:from-orange-400 dark:to-yellow-400">Transform</span> Your Business?
            </h2>

            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed font-medium transition-colors duration-300">
              Join thousands of companies already using our AI solutions to drive growth and innovation.
            </p>

            <Link to="/contact">
              <Button className="bg-gradient-to-r from-orange-600 to-orange-700 text-white border-none shadow-[0_0_20px_rgba(234,88,12,0.4)] hover:shadow-[0_0_30px_rgba(234,88,12,0.6)] px-10 py-5 text-lg font-bold rounded-xl transform hover:scale-105 transition-all duration-300">
                Get Started Today
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      <ChatWidget />
    </div>
  );
}
