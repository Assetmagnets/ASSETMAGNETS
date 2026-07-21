import React from 'react';
import { Card } from '../components/ui';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in-up">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-8 text-center">Privacy Policy</h1>
        <Card className="p-8 md:p-12 space-y-8 bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl">
          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">1</span>
              Information We Collect
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              We collect information you provide directly to us when you create an account, enroll in a course, or contact support. This includes your name, email address, and phone number.
            </p>
          </section>
          
          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">2</span>
              How We Use Your Information
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              Your information is used to provide, maintain, and improve our services, process transactions, and communicate with you about your account and our offerings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">3</span>
              Information Sharing
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              We do not sell your personal information. We may share your information with third-party service providers that help us operate our platform (e.g., payment processors).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">4</span>
              Data Security
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              We implement industry-standard security measures to protect your personal data from unauthorized access, disclosure, alteration, and destruction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">5</span>
              Contact Us
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              If you have any questions about this Privacy Policy, please contact us at info@assetmagnets.com.
            </p>
          </section>
        </Card>
      </div>
    </div>
  );
}
