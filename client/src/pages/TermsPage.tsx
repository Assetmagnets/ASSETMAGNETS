import React from 'react';
import { Card } from '../components/ui';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in-up">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-8 text-center">Terms of Service</h1>
        <Card className="p-8 md:p-12 space-y-8 bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl">
          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">1</span>
              Acceptance of Terms
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              By accessing and using ASSETMAGNETS, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>
          </section>
          
          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">2</span>
              User Accounts
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              You are responsible for maintaining the confidentiality of your account credentials. Any activities that occur under your account are your responsibility.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">3</span>
              Content and Copyright
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              All materials provided on this platform, including courses, videos, and documentation, are the property of ASSETMAGNETS. They may not be reproduced without explicit permission.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">4</span>
              Refunds and Cancellations
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              Refund policies for courses are strictly subject to our designated refund window. Please refer to individual course terms for specific cancellation policies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-4 flex items-center">
              <span className="bg-orange-100 dark:bg-orange-900/30 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">5</span>
              Modifications to Service
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              We reserve the right to modify or discontinue any part of our service at any time without prior notice.
            </p>
          </section>
        </Card>
      </div>
    </div>
  );
}
