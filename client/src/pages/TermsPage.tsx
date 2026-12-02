import React from 'react';
import { Card } from '../components/ui';
import SEO from '../components/common/SEO';

export default function TermsPage() {
  return (
    <div className="reading-page min-h-screen text-charcoal py-12 md:py-16">
      <SEO
        title="Terms of Service"
        description="Terms and conditions for utilizing ASSETMAGNETS enterprise platforms, educational services, and digital solutions."
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="reading-header mb-8">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-charcoal tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm text-slateText mt-2">
            Last updated: {new Date().getFullYear()} • ASSETMAGNETS PVT LTD
          </p>
        </div>

        <Card className="site-card p-8 sm:p-12 space-y-8 bg-white border">
          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">1</span>
              Acceptance of Terms
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              By accessing and using ASSETMAGNETS services, platforms, and educational portals, you agree to be bound by these Terms of Service and all applicable regional laws. If you disagree with any portion, please discontinue platform use immediately.
            </p>
          </section>
          
          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">2</span>
              User Accounts & Security
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              Users are strictly responsible for maintaining credential confidentiality. Any unauthorized activity originating from your account must be reported to our security office at <a href="mailto:info@assetmagnets.com" className="text-brand font-semibold hover:underline">info@assetmagnets.com</a> promptly.
            </p>
          </section>

          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">3</span>
              Intellectual Property & Proprietary Rights
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              All curricula, documentation, video lectures, source repositories, and technical frameworks provided on ASSETMAGNETS are protected under copyright and intellectual property legislation. Unauthorized redistribution or scraping is strictly prohibited.
            </p>
          </section>

          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">4</span>
              Payments, Refunds & Cancellations
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              Course enrollments and digital services are processed securely via authorized payment gateways. Refund requests are subject to the specific course eligibility window specified during enrollment.
            </p>
          </section>

          <section data-reveal>
            <h2 className="text-xl font-heading font-bold text-charcoal mb-3 flex items-center">
              <span className="bg-brand-50 text-brand border border-brand-200/50 w-7 h-7 rounded-lg flex items-center justify-center mr-3 text-xs font-bold">5</span>
              Governing Law & Jurisdiction
            </h2>
            <p className="text-slateText text-sm sm:text-base leading-relaxed">
              These terms are governed by and construed in accordance with the laws of India. Any disputes arising in connection with these terms shall be subject to the exclusive jurisdiction of the competent courts in Bhubaneswar, Odisha.
            </p>
          </section>
        </Card>
      </div>
    </div>
  );
}
