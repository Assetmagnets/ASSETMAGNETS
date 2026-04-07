import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Zap, Shield } from 'lucide-react';
import { Button, Card } from '../components/ui';
import SEO from '../components/common/SEO';

export default function HomePage() {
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
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-200 via-amber-50 to-yellow-50">
        <div className="absolute inset-0 bg-white/50"></div>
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

      {/* Stats Section */}
      <section className="py-24 bg-gradient-to-br dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 text-shadow">
              Trusted by Industry Leaders
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Our AI solutions have helped thousands of companies achieve remarkable results.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center group">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  100+
                </div>
                <div className="text-gray-600 font-medium">
                  Happy Customers
                </div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  15+
                </div>
                <div className="text-gray-600 font-medium">
                  AI Projects Completed
                </div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  99%
                </div>
                <div className="text-gray-600 font-medium">
                  Client Satisfaction
                </div>
              </div>
            </div>

            <div className="text-center group">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                  3+
                </div>
                <div className="text-gray-600 font-medium">
                  Countries Served
                </div>
              </div>
            </div>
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
