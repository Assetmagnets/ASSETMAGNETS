import PageHero from '../components/layout/PageHero';
import SiteCallout from '../components/layout/SiteCallout';
import { useEffect, useState } from 'react';
import {
  Briefcase,
  MapPin,
  Clock,
  Users,
  TrendingUp,
  Brain,
  Code,
  Database,
  Zap,
  ArrowRight,
  Award,
  Globe,
  Heart,
  Coffee,
  Building,
  Calendar,
  ArrowDown,
  ArrowUp,
  Search
} from 'lucide-react';
import { Card, Button } from '../components/ui';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/common/SEO';
import { API_BASE_URL } from '../config';

interface Job {
  id: string;
  title: string;
  company?: string;
  location: string;
  type: string;
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  requirements: string[] | string;
  responsibilities?: string[] | string;
  category?: string;
  deadline?: string;
  department: string;
  isActive?: boolean;
  applications?: number;
  createdAt: string;
  experience?: string;
}

export default function CareerPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [hoveredJob, setHoveredJob] = useState<string | null>(null);
  const [expandedJobs, setExpandedJobs] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/jobs`);
        const json = await res.json();

        const normalizedJobs: Job[] = (json.data || []).map((job: any) => ({
          id: job.id,
          title: job.title,
          company: job.company || 'ASSETMAGNETS',
          location: job.location,
          type: job.type,
          salaryMin: job.salaryMin ?? undefined,
          salaryMax: job.salaryMax ?? undefined,
          description: job.description,
          requirements: job.requirements ?? [],
          responsibilities: job.responsibilities ?? [],
          category: job.category,
          deadline: job.deadline,
          department: job.department,
          isActive: job.isActive,
          createdAt: job.createdAt,
          experience: job.experience,
          applications: job.applications ?? 0
        }));

        setJobs(normalizedJobs);
      } catch (error) {
        console.error('Failed to fetch jobs', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const deptCounts: Record<string, number> = {};
  jobs.forEach(job => {
    const dept = job.department?.toLowerCase() || 'other';
    deptCounts[dept] = (deptCounts[dept] || 0) + 1;
  });

  const departments = [
    { id: 'all', name: 'All Positions', count: jobs.length },
    ...Object.entries(deptCounts).map(([dept, count]) => ({
      id: dept,
      name: dept.charAt(0).toUpperCase() + dept.slice(1),
      count
    }))
  ];

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.description && job.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesDept = selectedDepartment === 'all' || job.department?.toLowerCase() === selectedDepartment;

    return matchesSearch && matchesDept;
  });

  const getJobIcon = (department: string) => {
    switch (department?.toLowerCase()) {
      case 'engineering': return Code;
      case 'research': return Database;
      case 'business': return TrendingUp;
      case 'design': return Zap;
      case 'ai': return Brain;
      default: return Briefcase;
    }
  };

  const benefits = [
    { icon: Heart, title: "Health & Wellness", description: "Comprehensive health coverage and wellness allowances for all full-time members." },
    { icon: TrendingUp, title: "Accelerated Career Growth", description: "Structured engineering mentorship, hackathons, and executive career progression." },
    { icon: Globe, title: "Hybrid & Remote Flexibility", description: "Balanced work environment with modern workspace at DLF Cybercity Bhubaneswar." },
    { icon: Coffee, title: "Premier Work Perks", description: "High-spec workstations, AI tool credits, tech allowances, and collaborative retreats." }
  ];

  const team = [
    {
      name: "Mr. Pritam Pattanaik",
      role: "Founder, CEO and Head of Applied R&D",
      image: "/pritam-pattanaik.png",
      quote: "Bridging the gap between cutting-edge AI breakthroughs and dependable production systems.",
    }
  ];

  const scrollToPositions = () => {
    const section = document.getElementById("open-positions-section");
    if (section) {
      section.scrollIntoView({ block: 'start' });
    }
  };

  const scrollToTeam = () => {
    const section = document.getElementById("team-section");
    if (section) {
      section.scrollIntoView({ block: 'start' });
    }
  };

  const scrollToBenefits = () => {
    const section = document.getElementById("benefits-section");
    if (section) {
      section.scrollIntoView({ block: 'start' });
    }
  };

  const jobSchema = jobs.map(job => ({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": job.title,
    "description": job.description,
    "datePosted": job.createdAt,
    "hiringOrganization": {
      "@type": "Organization",
      "name": job.company || "ASSETMAGNETS",
      "sameAs": "https://assetmagnets.com"
    },
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": job.location
      }
    }
  }));

  return (
    <div className="min-h-screen bg-white transition-colors duration-200">
      <SEO
        title="Careers"
        description="Join the ASSETMAGNETS team. View open positions in AI, Full-Stack Engineering, and Technology Consulting."
        jsonLd={jobSchema}
      />

      {/* Hero Section — White-Primary Aesthetic */}
      <PageHero
        label="Careers"
        title="Build what’s next with AssetMagnets."
        description="Join engineers, designers, and AI researchers working on software and AI projects for businesses."
        scene="careers"
        actions={
          <>
            <button type="button" onClick={scrollToPositions} className="btn-primary">View open positions <ArrowRight size={17} /></button>
            <button type="button" onClick={scrollToBenefits} className="btn-outline">Life at AssetMagnets</button>
          </>
        }
      />

      {/* Impact in Numbers */}
      <section data-reveal className="py-16 md:py-20 bg-[#F7F6F3] border-b border-warm-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-charcoal mb-2">Our Impact in Numbers</h2>
          <p className="text-xs md:text-sm text-slateText mb-12 max-w-xl mx-auto">
            Measurable results that speak to our commitment to engineering excellence and client satisfaction.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-warm-border text-center shadow-card">
              <div className="w-10 h-10 bg-brand-50 text-brand rounded-xl flex items-center justify-center mx-auto mb-3 border border-brand-100">
                <Globe className="w-5 h-5" />
              </div>
              <div className="font-heading text-3xl md:text-4xl font-extrabold text-brand mb-1">100+</div>
              <div className="text-xs font-heading font-medium text-slateText">Businesses Transformed</div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-warm-border text-center shadow-card">
              <div className="w-10 h-10 bg-brand-50 text-brand rounded-xl flex items-center justify-center mx-auto mb-3 border border-brand-100">
                <Users className="w-5 h-5" />
              </div>
              <div className="font-heading text-3xl md:text-4xl font-extrabold text-brand mb-1">3+</div>
              <div className="text-xs font-heading font-medium text-slateText">Countries Served</div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-warm-border text-center shadow-card">
              <div className="w-10 h-10 bg-brand-50 text-brand rounded-xl flex items-center justify-center mx-auto mb-3 border border-brand-100">
                <Heart className="w-5 h-5" />
              </div>
              <div className="font-heading text-3xl md:text-4xl font-extrabold text-brand mb-1">99%</div>
              <div className="text-xs font-heading font-medium text-slateText">Client Satisfaction</div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-warm-border text-center shadow-card">
              <div className="w-10 h-10 bg-brand-50 text-brand rounded-xl flex items-center justify-center mx-auto mb-3 border border-brand-100">
                <Zap className="w-5 h-5" />
              </div>
              <div className="font-heading text-3xl md:text-4xl font-extrabold text-brand mb-1">24/7</div>
              <div className="text-xs font-heading font-medium text-slateText">AI-Powered Support</div>
            </div>
          </div>
        </div>
      </section>

      <section data-reveal className="site-section" data-surface="paper" id="open-positions-section">
        <div className="site-wrap">
          <div className="site-intro">
            <h2>Open positions</h2>
            <p>Find a role on our engineering, design, or consulting teams.</p>
          </div>

          <div id="department-filter-section" className="career-filters">
            {/* Search Bar */}
            <div className="relative mb-6">
              <div className="bg-white rounded-2xl shadow-card border border-warm-border p-2 flex flex-col md:flex-row items-center gap-3">
                <div className="flex-1 flex items-center w-full px-3 py-2 md:py-1">
                  <Search className="w-4 h-4 text-brand mr-2.5 shrink-0" />
                  <input
                    type="text"
                    aria-label="Search open positions"
                    placeholder="Search by title, keyword, or technology"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                    className="w-full bg-transparent border-none text-charcoal placeholder-slateText text-sm outline-none font-sans"
                  />
                </div>

                <div className="hidden md:flex items-center border-l border-warm-border pl-4 pr-4 h-8 shrink-0 text-xs text-slateText">
                  <MapPin className="w-3.5 h-3.5 text-brand mr-1.5" />
                  <span>Bhubaneswar (DLF Cybercity)</span>
                </div>

                <button
                  type="button"
                  className="w-full md:w-auto btn-primary py-2 px-6 text-xs"
                  onClick={() => {
                    setIsSearchFocused(false);
                    document.getElementById('career-results')?.scrollIntoView({ block: 'start' });
                  }}
                >
                  Search roles
                </button>
              </div>

              {/* Auto Suggest Dropdown */}
              {isSearchFocused && searchQuery && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-card border border-warm-border max-h-60 overflow-y-auto z-50 py-2" data-lenis-prevent>
                  {jobs.filter(job => job.title.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 ? (
                    jobs.filter(job => job.title.toLowerCase().includes(searchQuery.toLowerCase())).map((job) => (
                      <div
                        key={job.id}
                        className="px-4 py-2 hover:bg-brand-50 cursor-pointer text-xs transition-colors flex items-center justify-between"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSearchQuery(job.title);
                          setIsSearchFocused(false);
                        }}
                      >
                        <span className="font-heading font-semibold text-charcoal">{job.title}</span>
                        <span className="text-slateText text-[10px] uppercase">{job.department}</span>
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-slateText text-xs text-center">
                      No matching roles found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Department Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {departments.map((dept) => (
                <button
                  key={dept.id}
                  onClick={() => setSelectedDepartment(dept.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-heading font-semibold transition-all duration-200 ${
                    selectedDepartment === dept.id
                      ? 'bg-brand text-white shadow-brand-sm'
                      : 'bg-[#F7F6F3] text-slateText hover:text-brand border border-warm-border'
                  }`}
                >
                  <span>{dept.name}</span>
                  <span className="ml-1.5 opacity-70 text-[10px]">({dept.count})</span>
                </button>
              ))}
            </div>
          </div>

          <div id="career-results" className="space-y-4">
            {isLoading ? (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand mx-auto"></div>
                <p className="mt-4 text-xs font-heading font-semibold text-slateText">Loading open positions...</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-warm-border shadow-card p-8">
                <Briefcase className="w-12 h-12 text-slateText mx-auto mb-3" />
                <h3 className="font-heading text-base font-bold text-charcoal mb-1">No matching positions</h3>
                <p className="text-sm text-slateText">Try a different search or choose another department.</p>
              </div>
            ) : (
              filteredJobs.map((job) => {
                const IconComponent = getJobIcon(job.department);
                return (
                  <Card
                    key={job.id}
                    hover
                    className="p-6 bg-white border border-warm-border rounded-2xl shadow-card transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 bg-brand-50 text-brand rounded-xl flex items-center justify-center shrink-0 border border-brand-100">
                            <IconComponent className="w-5 h-5" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                              <h3 className="font-heading text-lg font-bold text-charcoal hover:text-brand transition-colors">
                                {job.title}
                              </h3>
                              <span className="text-[11px] text-slateText flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-brand" />
                                {new Date(job.createdAt).toLocaleDateString()}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3.5 text-xs text-slateText mb-3">
                              <div className="flex items-center gap-1">
                                <Building className="w-3.5 h-3.5 text-brand" />
                                <span>{job.company || 'ASSETMAGNETS'}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-brand" />
                                <span>{job.location}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-brand" />
                                <span>{job.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                              </div>
                              {job.salaryMin && job.salaryMax && (
                                <div className="text-xs font-semibold text-charcoal">
                                  ₹{job.salaryMin.toLocaleString()} - ₹{job.salaryMax.toLocaleString()}
                                </div>
                              )}
                              {job.experience && (
                                <div className="flex items-center gap-1">
                                  <Award className="w-3.5 h-3.5 text-brand" />
                                  <span>{job.experience}</span>
                                </div>
                              )}
                            </div>

                            <div>
                              <p className={`text-xs text-slateText leading-relaxed ${expandedJobs[job.id] ? 'mb-3' : 'line-clamp-2'}`}>
                                {job.description}
                              </p>

                              {expandedJobs[job.id] && (
                                <div className="space-y-3 pt-3 border-t border-warm-border text-xs animate-fade-in">
                                  {job.responsibilities && (
                                    <div>
                                      <h4 className="font-heading font-semibold text-charcoal mb-1.5">Responsibilities:</h4>
                                      <div className="flex flex-wrap gap-1.5">
                                        {(Array.isArray(job.responsibilities) ? job.responsibilities : String(job.responsibilities).split(',')).map((resp: string, idx: number) => (
                                          <span key={idx} className="px-2.5 py-1 bg-[#F7F6F3] text-slateText rounded-lg text-[11px] border border-warm-border">
                                            {resp.trim()}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {job.requirements && (
                                    <div>
                                      <h4 className="font-heading font-semibold text-charcoal mb-1.5">Requirements:</h4>
                                      <div className="flex flex-wrap gap-1.5">
                                        {(Array.isArray(job.requirements) ? job.requirements : String(job.requirements).split(',')).map((req: string, idx: number) => (
                                          <span key={idx} className="px-2.5 py-1 bg-brand-50 text-brand rounded-lg text-[11px] border border-brand/20">
                                            {req.trim()}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              <button
                                onClick={() => setExpandedJobs(prev => ({ ...prev, [job.id]: !prev[job.id] }))}
                                className="text-brand hover:text-brand-600 text-xs font-heading font-semibold mt-2 inline-flex items-center gap-1"
                              >
                                {expandedJobs[job.id] ? (
                                  <>Show Less <ArrowUp className="w-3 h-3" /></>
                                ) : (
                                  <>Read Full Role Details <ArrowDown className="w-3 h-3" /></>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 pt-2 lg:pt-0">
                        <Button
                          className="btn-primary w-full lg:w-auto text-xs py-2.5 px-6"
                          onClick={() => navigate(`/apply/${job.id}`)}
                        >
                          Apply For Role
                          <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section data-reveal className="site-section" id="benefits-section">
        <div className="site-wrap">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-brand">Culture & Perks</span>
            <h2 className="font-heading text-3xl font-bold text-charcoal mt-1 mb-3">
              Why Work at ASSETMAGNETS?
            </h2>
            <p className="text-xs md:text-sm text-slateText">
              We offer more than just a job — we provide an environment for continuous learning, technical autonomy, and industry impact.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => {
              const IconComponent = benefit.icon;
              return (
                <Card 
                  key={index} 
                  hover
                  className="p-6 bg-[#F7F6F3] border border-warm-border rounded-2xl flex flex-col justify-between text-left"
                >
                  <div>
                    <div className="w-11 h-11 bg-white text-brand rounded-xl flex items-center justify-center mb-5 border border-warm-border shadow-sm">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading text-base font-bold text-charcoal mb-2">
                      {benefit.title}
                    </h3>
                    <p className="text-xs text-slateText leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leadership Team Section */}
      <section data-reveal className="site-section" data-surface="paper" id="team-section">
        <div className="site-wrap">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-brand">Leadership & Mentorship</span>
            <h2 className="font-heading text-3xl font-bold text-charcoal mt-1 mb-3">
              Our leadership
            </h2>
            <p className="text-xs md:text-sm text-slateText">
              Learn directly alongside experienced engineering architects who have built and scaled systems from the ground up.
            </p>
          </div>

          <div className="max-w-xl mx-auto">
            {team.map((member, index) => (
              <Card 
                key={index} 
                className="p-8 bg-white border border-warm-border rounded-2xl shadow-card text-center"
              >
                <div className="w-20 h-20 rounded-full mx-auto mb-4 border-2 border-brand/40 overflow-hidden shadow-sm">
                  <img src={member.image} alt={member.name} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                </div>

                <h3 className="font-heading text-lg font-bold text-charcoal mb-1">
                  {member.name}
                </h3>

                <p className="text-xs font-heading font-semibold text-brand mb-3">
                  {member.role}
                </p>

                <p className="text-xs text-slateText italic leading-relaxed">
                  "{member.quote}"
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <SiteCallout
        title="Don’t see your role?"
        description="Send us your profile if you’d like to work with our engineering, design, or business teams."
      >
        <button type="button" onClick={scrollToPositions} className="btn-primary gap-2">
          View open positions <ArrowRight size={17} />
        </button>
        <a href="mailto:careers@assetmagnets.com" className="btn-outline">Email your application</a>
      </SiteCallout>
    </div>
  );
}
