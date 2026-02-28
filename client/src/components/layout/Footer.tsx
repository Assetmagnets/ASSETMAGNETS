import React from 'react';
import { Mail, Phone, MapPin, ChevronRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-800 dark:bg-gray-900 text-white border-t border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          
          {/* Company Info */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                <span className="text-white font-bold text-base">AM</span>
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                ASSET<span className="text-orange-400">MAGNETS</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
              Empowering businesses with cutting-edge AI solutions and comprehensive training programs designed to accelerate digital transformation.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-orange-400 mb-6">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {['About', 'Services', 'Courses', 'Career'].map((item) => (
                <li key={item}>
                  <a 
                    href={`/${item.toLowerCase().replace(' ', '-')}`} 
                    className="group flex items-center text-sm text-gray-300 hover:text-white transition-all duration-300"
                  >
                    <ChevronRight className="w-3 h-3 text-orange-500 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 mr-2" />
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-orange-400 mb-6">
              Contact Us
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3 text-gray-300 group">
                <Mail className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm group-hover:text-white transition-colors">assetmagnets@gmail.com</span>
              </li>
              <li className="flex items-start space-x-3 text-gray-300 group">
                <Phone className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm group-hover:text-white transition-colors">+91 9777295707</span>
              </li>
              <li className="flex items-start space-x-3 text-gray-300 group">
                <MapPin className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm leading-relaxed group-hover:text-white transition-colors">
                  7th Floor, DLF Cybercity,<br />Bhubaneswar
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700/50 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} ASSETMAGNETS. All rights reserved.
          </p>
          
          {/* Optional: Privacy Links Placeholder */}
          <div className="flex space-x-6 text-sm text-gray-500">
            <a href="#" className="hover:text-orange-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-orange-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
