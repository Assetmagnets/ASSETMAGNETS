import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, ChevronRight, ShieldCheck } from 'lucide-react';

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [preferences, setPreferences] = useState({
    functional: false,
    analytics: false,
  });
  
  const [openSections, setOpenSections] = useState({
    necessary: false,
    functional: false,
    analytics: false
  });

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('cookieConsent', JSON.stringify({ necessary: true, functional: true, analytics: true }));
    setIsVisible(false);
  };

  const handleRejectAll = () => {
    localStorage.setItem('cookieConsent', JSON.stringify({ necessary: true, functional: false, analytics: false }));
    setIsVisible(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem('cookieConsent', JSON.stringify({ necessary: true, ...preferences }));
    setIsVisible(false);
  };

  const toggleFunctional = () => setPreferences(prev => ({ ...prev, functional: !prev.functional }));
  const toggleAnalytics = () => setPreferences(prev => ({ ...prev, analytics: !prev.analytics }));
  
  const toggleSection = (section: 'necessary' | 'functional' | 'analytics') => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] bg-white dark:bg-[#0f172a] border-t border-gray-200 dark:border-gray-800 shadow-[0_-10px_40px_rgba(0,0,0,0.15)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.6)] font-sans animate-slide-up">
      {/* Tighter padding on mobile: px-3 py-3, standard on sm: px-6 py-5 */}
      <div className="max-w-[1200px] mx-auto px-4 py-3 sm:px-6 sm:py-5">
        
        {/* Top Banner Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-5">
          <div className="flex-1 max-w-3xl">
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-1.5">
               <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 dark:text-orange-500 shrink-0" />
               <h2 className="text-[13px] sm:text-base font-bold text-gray-900 dark:text-white leading-none">Your Privacy at ASSETMAGNETS</h2>
            </div>
            {/* Shorter, tighter text on mobile */}
            <p className="text-[11px] sm:text-sm text-gray-600 dark:text-gray-400 leading-tight sm:leading-relaxed">
              We use cookies to enhance your browsing experience, serve personalised content, and analyse traffic. By clicking "Accept All", you consent to our use of cookies.
            </p>
          </div>
          
          {/* Mobile-optimized button layout */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 shrink-0 w-full md:w-auto mt-1 sm:mt-0">
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex justify-center items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-orange-600 dark:text-orange-400 bg-transparent border border-orange-600 dark:border-orange-500 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
            >
              Customise {isExpanded ? <ChevronUp size={14} className="sm:w-4 sm:h-4" /> : <ChevronDown size={14} className="sm:w-4 sm:h-4" />}
            </button>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                onClick={handleRejectAll}
                className="flex-1 sm:flex-none justify-center px-2 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors whitespace-nowrap"
              >
                Reject All
              </button>
              <button 
                onClick={handleAcceptAll}
                className="flex-1 sm:flex-none justify-center px-2 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-orange-800 rounded-lg shadow-md hover:shadow-orange-500/25 transition-all whitespace-nowrap"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Preferences Section */}
        {isExpanded && (
          <div className="mt-3 sm:mt-5 border-t border-gray-100 dark:border-gray-800 flex flex-col">
            
            {/* Scrollable Area */}
            <div className="pt-3 sm:pt-5 pb-2 max-h-[50vh] sm:max-h-[40vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <h3 className="text-[13px] sm:text-base font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">Manage Preferences</h3>
              <p className="text-[11px] sm:text-sm text-gray-500 dark:text-gray-400 mb-3 sm:mb-5 max-w-3xl leading-tight sm:leading-relaxed">
                Review and select your cookie preferences below. "Necessary" cookies are always active as they are essential for basic site functionality.
              </p>

              <div className="space-y-0 border-t border-gray-100 dark:border-gray-800">
                
                {/* Necessary */}
                <div className="border-b border-gray-100 dark:border-gray-800 py-2.5 sm:py-4">
                  <div className="flex justify-between items-center cursor-pointer select-none" onClick={() => toggleSection('necessary')}>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {openSections.necessary ? <ChevronDown size={14} className="sm:w-4 sm:h-4 text-gray-400" /> : <ChevronRight size={14} className="sm:w-4 sm:h-4 text-gray-400" />}
                      <span className="text-[13px] sm:text-sm font-bold text-gray-800 dark:text-gray-200">Essential Platform Operations</span>
                    </div>
                    <span className="text-[11px] sm:text-sm font-semibold text-orange-600 dark:text-orange-500 pr-1 sm:pr-2">Always Active</span>
                  </div>
                  {openSections.necessary && (
                    <p className="text-[11px] sm:text-sm text-gray-500 dark:text-gray-400 pl-5 sm:pl-7 mt-1.5 sm:mt-2 leading-tight sm:leading-relaxed">
                      Crucial for maintaining your session when logged in as a Student or Candidate, accessing your dashboard, and securely saving these privacy preferences.
                    </p>
                  )}
                </div>

                {/* Functional */}
                <div className="border-b border-gray-100 dark:border-gray-800 py-2.5 sm:py-4">
                  <div className="flex justify-between items-center select-none">
                    <div className="flex items-center gap-1.5 sm:gap-2 cursor-pointer flex-1" onClick={() => toggleSection('functional')}>
                      {openSections.functional ? <ChevronDown size={14} className="sm:w-4 sm:h-4 text-gray-400" /> : <ChevronRight size={14} className="sm:w-4 sm:h-4 text-gray-400" />}
                      <span className="text-[13px] sm:text-sm font-bold text-gray-800 dark:text-gray-200">Personalization & Features</span>
                    </div>
                    {/* Toggle Switch */}
                    <button 
                      onClick={toggleFunctional}
                      className={`relative inline-flex h-5 w-9 sm:h-6 sm:w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none ${preferences.functional ? 'bg-orange-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 sm:h-4 sm:w-4 transform rounded-full bg-white shadow-sm transition-transform ${preferences.functional ? 'translate-x-[18px] sm:translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  {openSections.functional && (
                    <p className="text-[11px] sm:text-sm text-gray-500 dark:text-gray-400 pl-5 sm:pl-7 mt-1.5 sm:mt-2 leading-tight sm:leading-relaxed">
                      Allows us to remember your interface preferences, safely store your in-progress job applications on the Career portal, and track your active course progress.
                    </p>
                  )}
                </div>

                {/* Analytics */}
                <div className="border-b border-gray-100 dark:border-gray-800 py-2.5 sm:py-4">
                  <div className="flex justify-between items-center select-none">
                    <div className="flex items-center gap-1.5 sm:gap-2 cursor-pointer flex-1" onClick={() => toggleSection('analytics')}>
                      {openSections.analytics ? <ChevronDown size={14} className="sm:w-4 sm:h-4 text-gray-400" /> : <ChevronRight size={14} className="sm:w-4 sm:h-4 text-gray-400" />}
                      <span className="text-[13px] sm:text-sm font-bold text-gray-800 dark:text-gray-200">Platform Analytics</span>
                    </div>
                    {/* Toggle Switch */}
                    <button 
                      onClick={toggleAnalytics}
                      className={`relative inline-flex h-5 w-9 sm:h-6 sm:w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none ${preferences.analytics ? 'bg-orange-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 sm:h-4 sm:w-4 transform rounded-full bg-white shadow-sm transition-transform ${preferences.analytics ? 'translate-x-[18px] sm:translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  {openSections.analytics && (
                    <p className="text-[11px] sm:text-sm text-gray-500 dark:text-gray-400 pl-5 sm:pl-7 mt-1.5 sm:mt-2 leading-tight sm:leading-relaxed">
                      Helps us analyze traffic to optimize ASSETMAGNETS. We use this data to understand which Products, Services, or Courses are most popular so we can improve our offerings.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Fixed Footer for Save Button */}
            <div className="pt-3 sm:pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
              <button 
                onClick={handleSavePreferences}
                className="w-full sm:w-auto px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-orange-800 rounded-lg shadow hover:shadow-orange-500/25 transition-all"
              >
                Save My Preferences
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
