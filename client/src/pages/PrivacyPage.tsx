import React from 'react';
import { Card } from '../components/ui';
import SEO from '../components/common/SEO';

export default function PrivacyPage() {
  return (
    <div className="reading-page min-h-screen text-charcoal py-12 md:py-16">
      <SEO
        title="Privacy Policy"
        description="Privacy policy and data protection guidelines of ASSETMAGNETS."
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="reading-header mb-8">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-charcoal tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-slateText mt-2">
            Last updated: {new Date().getFullYear()} • ASSETMAGNETS PVT LTD
          </p>
        </div>

        <Card className="site-card p-8 sm:p-12 space-y-8 bg-white border">
          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">1</span>
              Information We Collect
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              We collect information you provide directly to us when you create an account, enroll in a course, or contact support. This includes your name, email address, phone number, and professional details.
            </p>
          </section>
          
          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">2</span>
              How We Use Your Information
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              Your information is used to deliver and maintain our services, authenticate access, administer verified certificates, process payments via licensed gateways, and communicate critical updates.
            </p>
          </section>

          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">3</span>
              Information Sharing & Third Parties
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              We never sell your personal information. We only share necessary data with trusted service providers strictly required to operate our platform (e.g. PCI-compliant payment gateways, transactional email services).
            </p>
          </section>

          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">4</span>
              Data Security & Retention
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              We implement industry-standard encryption, SSL/TLS data transmission protocols, and role-based access controls to safeguard your information against unauthorized access, disclosure, or destruction.
            </p>
          </section>

          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">5</span>
              Contact Us
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              For any questions or privacy inquiries, contact our Data Protection Team at <a href="mailto:info@assetmagnets.com" className="text-brand font-semibold hover:underline">info@assetmagnets.com</a> or visit our corporate office at DLF Cybercity, IDCO Info Park, Bhubaneswar, Odisha 751024.
            </p>
          </section>
        </Card>
      </div>
    </div>
  );
}
