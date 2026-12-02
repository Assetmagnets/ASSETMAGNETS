import PageHero from '../components/layout/PageHero';
import SiteCallout from '../components/layout/SiteCallout';
import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Calendar,
  Sparkles,
  Copy
} from 'lucide-react';
import { databaseService } from '../services/httpClient';
import SEO from '../components/common/SEO';
import ReCAPTCHA from 'react-google-recaptcha';

interface ContactInfo {
  id: string;
  type: 'address' | 'phone' | 'email' | 'hours';
  title: string;
  value: string;
  icon: string;
  isActive: boolean;
  order: number;
}

const INQUIRY_TYPES = [
  { id: 'project', label: 'Project Consultation' },
  { id: 'training', label: 'Courses / Training' },
  { id: 'partnership', label: 'Partnership' },
  { id: 'product', label: 'Product Inquiry' },
  { id: 'general', label: 'General Question' },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    inquiryType: 'Project Consultation',
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
    message: ''
  });

  const [contactInfo, setContactInfo] = useState<ContactInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const dbContactInfo = await databaseService.getContactInfo();
        const activeContactInfo = dbContactInfo.filter(info => info.isActive);
        setContactInfo(activeContactInfo.length > 0 ? activeContactInfo : getDefaultContactInfo());
      } catch (error) {
        console.error('Error loading data:', error);
        setContactInfo(getDefaultContactInfo());
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const getDefaultContactInfo = (): ContactInfo[] => [
    {
      id: '1',
      type: 'address',
      title: 'Our Location',
      value: '7th Floor, DLF Cybercity, Patia, Bhubaneswar, Odisha',
      icon: '📍',
      isActive: true,
      order: 1
    },
    {
      id: '2',
      type: 'phone',
      title: 'Phone Consultation',
      value: '+91 9777295707',
      icon: '📞',
      isActive: true,
      order: 2
    },
    {
      id: '3',
      type: 'email',
      title: 'Email Us',
      value: 'info@assetmagnets.com',
      icon: '✉️',
      isActive: true,
      order: 3
    },
    {
      id: '4',
      type: 'hours',
      title: 'Business Hours',
      value: 'Mon – Fri: 9:30 AM – 6:30 PM IST',
      icon: '🕒',
      isActive: true,
      order: 4
    }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleInquiryTypeSelect = (typeLabel: string) => {
    setFormData(prev => ({
      ...prev,
      inquiryType: typeLabel
    }));
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!captchaToken) {
      alert('Please complete the verification check.');
      return;
    }

    setIsSubmitting(true);

    try {
      const enrichedMessage = `Inquiry Type: ${formData.inquiryType}
Company / Organization: ${formData.company || 'N/A'}
Phone Number: ${formData.phone || 'N/A'}
--------------------------------
${formData.message}`;

      await databaseService.createContactMessage({
        name: formData.name,
        email: formData.email,
        subject: formData.subject || `${formData.inquiryType} Inquiry - ${formData.name}`,
        message: enrichedMessage,
        recaptchaToken: captchaToken
      });

      setIsSubmitted(true);

      setTimeout(() => {
        setIsSubmitted(false);
        setFormData({
          inquiryType: 'Project Consultation',
          name: '',
          email: '',
          phone: '',
          company: '',
          subject: '',
          message: ''
        });
        setCaptchaToken(null);
        recaptchaRef.current?.reset();
      }, 5000);
    } catch (error) {
      console.error('Error submitting contact form:', error);
      alert('There was an error submitting your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToInquiry = () => {
    const el = document.getElementById('inquiry-form-section');
    if (el) {
      el.scrollIntoView({ block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-charcoal selection:bg-brand selection:text-white">
      <SEO
        title="Contact Us & Inquiries | ASSETMAGNETS"
        description="Connect with ASSETMAGNETS engineering leadership at DLF Cybercity, Bhubaneswar. Submit your enterprise inquiry for software, AI, or corporate consulting."
      />

      {/* ================================================================= */}
      {/* 1. HERO SECTION: WORKSPACE ILLUSTRATION & INVITATION */}
      {/* ================================================================= */}
      <PageHero
        label="Contact"
        title="Tell us what you’re working on."
        description="Have a project, a training question, or a partnership in mind? Tell us what you need and we’ll help you find the right next step."
        scene="contact"

        actions={
          <>
            <button type="button" onClick={scrollToInquiry} className="btn-primary">Send an inquiry <Send size={16} /></button>
            <a href="tel:+919777295707" className="btn-outline"><Phone size={16} /> +91 9777295707</a>
          </>
        }
      />

      {/* ================================================================= */}
      {/* 2. CONTACT INFORMATION CARDS (4 ALIGNED CARDS) */}
      {/* ================================================================= */}
      <section data-reveal className="site-section">
        <div className="site-wrap">
          <div className="site-intro"><h2>Ways to reach us</h2></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Card 1: Our Location */}
            <div className="site-card p-6 bg-white border hover:border-brand/40 transition-colors flex flex-col justify-between group">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#FAF0E6] border border-[#F3E5D8] flex items-center justify-center text-[#D98F4B] mb-4 group-hover:scale-105 transition-transform duration-300">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-sm font-bold text-charcoal mb-1.5">
                  Our Location
                </h3>
                <p className="font-sans text-xs text-slateText leading-relaxed">
                  7th Floor, DLF Cybercity, Patia, Bhubaneswar, Odisha
                </p>
              </div>
              <div className="pt-4 mt-2 border-t border-[#E8E2DA]/60">
                <a
                  href="https://maps.google.com/?q=DLF+Cyber+City+Bhubaneswar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-heading font-semibold text-brand hover:underline inline-flex items-center gap-1"
                >
                  <span>View on Map</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Card 2: Phone Consultation */}
            <div className="site-card p-6 bg-white border hover:border-brand/40 transition-colors flex flex-col justify-between group">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#FAF0E6] border border-[#F3E5D8] flex items-center justify-center text-[#D98F4B] mb-4 group-hover:scale-105 transition-transform duration-300">
                  <Phone className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-sm font-bold text-charcoal mb-1.5">
                  Phone Consultation
                </h3>
                <a
                  href="tel:+919777295707"
                  className="font-heading text-xs font-semibold text-brand hover:underline block mb-1"
                >
                  +91 9777295707
                </a>
                <p className="font-sans text-[11px] text-slateText">Direct line to enterprise advisors</p>
              </div>
              <div className="pt-4 mt-2 border-t border-[#E8E2DA]/60 flex items-center justify-between">
                <a
                  href="tel:+919777295707"
                  className="text-xs font-heading font-semibold text-brand hover:underline"
                >
                  Call Now
                </a>
                <button
                  type="button"
                  onClick={() => copyToClipboard('+919777295707', 'phone')}
                  className="p-1 text-slateText hover:text-brand transition-colors cursor-pointer"
                  title="Copy Phone Number"
                  aria-label="Copy Phone Number"
                >
                  {copiedField === 'phone' ? (
                    <Check className="w-3.5 h-3.5 text-functional-success" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Card 3: Email Us */}
            <div className="site-card p-6 bg-white border hover:border-brand/40 transition-colors flex flex-col justify-between group">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#FAF0E6] border border-[#F3E5D8] flex items-center justify-center text-[#D98F4B] mb-4 group-hover:scale-105 transition-transform duration-300">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-sm font-bold text-charcoal mb-1.5">
                  Email Us
                </h3>
                <a
                  href="mailto:info@assetmagnets.com"
                  className="font-heading text-xs font-semibold text-brand hover:underline block truncate mb-1"
                >
                  info@assetmagnets.com
                </a>
                <p className="font-sans text-[11px] text-slateText">Typically responds within 24 hours</p>
              </div>
              <div className="pt-4 mt-2 border-t border-[#E8E2DA]/60 flex items-center justify-between">
                <a
                  href="mailto:info@assetmagnets.com"
                  className="text-xs font-heading font-semibold text-brand hover:underline"
                >
                  Send Email
                </a>
                <button
                  type="button"
                  onClick={() => copyToClipboard('info@assetmagnets.com', 'email')}
                  className="p-1 text-slateText hover:text-brand transition-colors cursor-pointer"
                  title="Copy Email Address"
                  aria-label="Copy Email Address"
                >
                  {copiedField === 'email' ? (
                    <Check className="w-3.5 h-3.5 text-functional-success" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Card 4: Business Hours */}
            <div className="site-card p-6 bg-white border hover:border-brand/40 transition-colors flex flex-col justify-between group">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#FAF0E6] border border-[#F3E5D8] flex items-center justify-center text-[#D98F4B] mb-4 group-hover:scale-105 transition-transform duration-300">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-sm font-bold text-charcoal mb-1.5">
                  Business Hours
                </h3>
                <p className="font-sans text-xs text-charcoal font-medium leading-relaxed">
                  Mon – Fri: 9:30 AM – 6:30 PM IST
                </p>
                <p className="font-sans text-[11px] text-slateText mt-1">Saturday – Sunday: Closed</p>
              </div>
              <div className="pt-4 mt-2 border-t border-[#E8E2DA]/60">
                <span className="inline-flex items-center gap-1.5 text-xs font-heading font-medium text-functional-success">
                  <span className="w-1.5 h-1.5 rounded-full bg-functional-success animate-pulse" />
                  <span>Support Online</span>
                </span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. INQUIRY FORM & CAMPUS INFORMATION (2-COLUMN LAYOUT) */}
      {/* ================================================================= */}
      <section data-reveal className="site-section" data-surface="paper" id="inquiry-form-section">
        <span id="contact-section" aria-hidden="true" />
        <div className="site-wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            
            {/* ------------------------------------------------------------- */}
            {/* LEFT COLUMN: INQUIRY FORM CARD */}
            {/* ------------------------------------------------------------- */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-[#E8E2DA] rounded-3xl p-6 sm:p-8 lg:p-9 shadow-card">
                
                {/* Form Header */}
                <div className="flex items-start gap-4 mb-7">
                  <div className="w-12 h-12 rounded-2xl bg-[#FAF0E6] border border-[#F3E5D8] flex items-center justify-center text-[#D98F4B] shrink-0">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="site-heading">
                      Send Us an Inquiry
                    </h2>
                    <p className="text-xs sm:text-sm text-slateText mt-1">
                      Tell us about your requirements. We typically respond within 24 hours.
                    </p>
                  </div>
                </div>

                {isSubmitted ? (
                  <div className="text-center py-14 px-4 bg-[#FAF9F7] border border-[#E8E2DA] rounded-2xl animate-fade-in">
                    <div className="w-14 h-14 bg-functional-success/15 text-functional-success rounded-full flex items-center justify-center mx-auto mb-3 shadow-xs">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="font-heading text-xl font-extrabold text-charcoal mb-1">
                      Inquiry Dispatched Successfully!
                    </h3>
                    <p className="text-xs sm:text-sm text-slateText max-w-sm mx-auto leading-relaxed">
                      Thank you for reaching out. Our solutions architecture team at DLF Cybercity has received your requirements and will connect with you promptly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    
                    {/* Inquiry Type Pills */}
                    <div>
                      <label className="block text-xs font-heading font-bold text-charcoal mb-2.5">
                        Inquiry Type
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {INQUIRY_TYPES.map(type => {
                          const isSelected = formData.inquiryType === type.label;
                          return (
                            <button
                              key={type.id}
                              type="button"
                              onClick={() => handleInquiryTypeSelect(type.label)}
                              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-heading font-semibold transition-all duration-200 border cursor-pointer ${
                                isSelected
                                  ? 'bg-[#D98F4B] text-white border-[#D98F4B] shadow-xs'
                                  : 'bg-white text-charcoal border-[#E8E2DA] hover:border-[#D98F4B]/50 hover:bg-[#FAF9F7]'
                              }`}
                            >
                              {isSelected ? (
                                <Check className="w-3.5 h-3.5 text-white" />
                              ) : (
                                <span className="w-2.5 h-2.5 rounded-full border border-gray-400 inline-block" />
                              )}
                              <span>{type.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Row 1: Full Name & Work Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-heading font-semibold text-charcoal mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          placeholder="Jane Doe"
                          className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-[#E8E2DA] bg-[#FAF9F7]/60 hover:bg-white focus:bg-white text-charcoal focus:border-[#D98F4B] focus:ring-4 focus:ring-[#D98F4B]/15 outline-none transition-all shadow-2xs placeholder:text-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-heading font-semibold text-charcoal mb-1.5">
                          Work Email Address *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                          placeholder="jane@company.com"
                          className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-[#E8E2DA] bg-[#FAF9F7]/60 hover:bg-white focus:bg-white text-charcoal focus:border-[#D98F4B] focus:ring-4 focus:ring-[#D98F4B]/15 outline-none transition-all shadow-2xs placeholder:text-gray-400"
                        />
                      </div>
                    </div>

                    {/* Row 2: Phone Number & Company */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-heading font-semibold text-charcoal mb-1.5">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+91 98765 43210"
                          className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-[#E8E2DA] bg-[#FAF9F7]/60 hover:bg-white focus:bg-white text-charcoal focus:border-[#D98F4B] focus:ring-4 focus:ring-[#D98F4B]/15 outline-none transition-all shadow-2xs placeholder:text-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-heading font-semibold text-charcoal mb-1.5">
                          Company / Organization
                        </label>
                        <input
                          type="text"
                          name="company"
                          value={formData.company}
                          onChange={handleInputChange}
                          placeholder="Acme Technologies"
                          className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-[#E8E2DA] bg-[#FAF9F7]/60 hover:bg-white focus:bg-white text-charcoal focus:border-[#D98F4B] focus:ring-4 focus:ring-[#D98F4B]/15 outline-none transition-all shadow-2xs placeholder:text-gray-400"
                        />
                      </div>
                    </div>

                    {/* Row 3: Subject */}
                    <div>
                      <label className="block text-xs font-heading font-semibold text-charcoal mb-1.5">
                        Subject *
                      </label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., AI-driven solution, training, or collaboration"
                        className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-[#E8E2DA] bg-[#FAF9F7]/60 hover:bg-white focus:bg-white text-charcoal focus:border-[#D98F4B] focus:ring-4 focus:ring-[#D98F4B]/15 outline-none transition-all shadow-2xs placeholder:text-gray-400"
                      />
                    </div>

                    {/* Row 4: Message */}
                    <div>
                      <label className="block text-xs font-heading font-semibold text-charcoal mb-1.5">
                        Message *
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        required
                        rows={4}
                        placeholder="Write your requirements, goals, or any details that can help us assist you better..."
                        className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-[#E8E2DA] bg-[#FAF9F7]/60 hover:bg-white focus:bg-white text-charcoal focus:border-[#D98F4B] focus:ring-4 focus:ring-[#D98F4B]/15 outline-none transition-all shadow-2xs placeholder:text-gray-400 resize-none min-h-[110px]"
                      />
                    </div>

                    {/* ReCAPTCHA Verification */}
                    <div className="flex justify-center pt-2">
                      <div className="scale-[0.85] sm:scale-95 origin-center">
                        <ReCAPTCHA
                          ref={recaptchaRef}
                          sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY || "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"} 
                          onChange={(token) => setCaptchaToken(token)}
                        />
                      </div>
                    </div>

                    {/* Submit Button: Full-width orange gradient pill with send icon */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary w-full gap-2 disabled:opacity-60 disabled:cursor-not-allowed group"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Sending Message...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <Send className="w-4 h-4 text-white transition-transform duration-200 group-hover:translate-x-1" />
                        </>
                      )}
                    </button>

                  </form>
                )}

              </div>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* RIGHT COLUMN: CAMPUS CARD & WHAT TO EXPECT CARD */}
            {/* ------------------------------------------------------------- */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Card 1: Global Engineering Campus */}
              <div className="bg-white border border-[#E8E2DA] rounded-3xl p-6 sm:p-7 shadow-card">
                
                {/* Eyebrow badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF9F7] border border-[#E8E2DA] text-[11px] font-heading font-bold text-charcoal mb-4">
                  <span className="w-2 h-2 rounded-full bg-functional-success animate-pulse" />
                  <span>Bhubaneswar Campus</span>
                </div>

                <h3 className="font-heading text-lg sm:text-xl font-extrabold text-charcoal mb-1">
                  Global Engineering Campus
                </h3>
                <p className="text-xs sm:text-sm text-slateText mb-4 leading-relaxed">
                  7th Floor, DLF Cybercity, Technology Corridor, Patia, Bhubaneswar, Odisha 751024
                </p>

                {/* Map Embed */}
                <div className="rounded-2xl overflow-hidden border border-[#E8E2DA] h-[190px] w-full bg-[#FAF9F7] mb-4">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7147.139000915056!2d85.80523933161498!3d20.349830128129!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a1908e025984c55%3A0xee1fcd1f11e55141!2sDLF%20Cyber%20City!5e0!3m2!1sen!2sin!4v1767003303922!5m2!1sen!2sin" 
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="ASSETMAGNETS Office Map at DLF Cyber City"
                  />
                </div>

                {/* Open in Maps Button */}
                <a
                  href="https://maps.google.com/?q=DLF+Cyber+City+Bhubaneswar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl border border-[#E8E2DA] bg-[#FAF9F7] hover:bg-white text-xs font-heading font-semibold text-charcoal hover:text-brand flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                >
                  <MapPin className="w-3.5 h-3.5 text-brand" />
                  <span>Open in Maps</span>
                </a>

              </div>

              {/* Card 2: What to Expect After You Contact Us */}
              <div className="bg-white border border-[#E8E2DA] rounded-3xl p-6 sm:p-7 shadow-card">
                <h4 className="font-heading text-base font-extrabold text-charcoal mb-5">
                  What to Expect After You Contact Us
                </h4>

                <div className="space-y-4">
                  
                  {/* Step 1 */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-7 h-7 rounded-full bg-[#FAF0E6] text-[#D98F4B] font-heading text-xs font-bold flex items-center justify-center shrink-0 border border-[#F3E5D8] mt-0.5">
                      1
                    </div>
                    <div>
                      <h5 className="font-heading text-xs font-bold text-charcoal">Quick Acknowledgment</h5>
                      <p className="text-[11px] text-slateText leading-relaxed mt-0.5">
                        We'll confirm your inquiry within a few hours.
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-7 h-7 rounded-full bg-[#FAF0E6] text-[#D98F4B] font-heading text-xs font-bold flex items-center justify-center shrink-0 border border-[#F3E5D8] mt-0.5">
                      2
                    </div>
                    <div>
                      <h5 className="font-heading text-xs font-bold text-charcoal">Requirement Discussion</h5>
                      <p className="text-[11px] text-slateText leading-relaxed mt-0.5">
                        Our team will connect to understand your goals and explore the best approach.
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-7 h-7 rounded-full bg-[#FAF0E6] text-[#D98F4B] font-heading text-xs font-bold flex items-center justify-center shrink-0 border border-[#F3E5D8] mt-0.5">
                      3
                    </div>
                    <div>
                      <h5 className="font-heading text-xs font-bold text-charcoal">Next Steps</h5>
                      <p className="text-[11px] text-slateText leading-relaxed mt-0.5">
                        You'll receive a clear plan, timeline, and way forward for your project or collaboration.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. PROCESS SECTION: A SIMPLE & EFFICIENT WAY TO CONNECT */}
      {/* ================================================================= */}
      <section data-reveal className="site-section">
        <div className="site-wrap">
          <div className="site-intro"><h2>What happens after your inquiry</h2></div>
          <ol className="inquiry-stages">
            {['Send your inquiry', 'Discuss the project', 'Review the proposal', 'Get started'].map((stage, index) => (
              <li key={stage}><span aria-hidden="true">0{index + 1}</span>{stage}</li>
            ))}
          </ol>
        </div>
      </section>

      <SiteCallout
        title="Have a project in mind?"
        description="Tell us what you’re working on and where you need help."
      >
        <button type="button" onClick={scrollToInquiry} className="btn-primary gap-2">
          Send an inquiry <Send size={17} />
        </button>
      </SiteCallout>

    </div>
  );
}
