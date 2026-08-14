import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Users,
  TrendingUp,
  Brain,
  Code,
  Database,
  Zap,
  ArrowRight,
  Star,
  Award,
  Globe,
  Heart,
  Coffee,
  Building,
  Calendar,
  ArrowDown,
  ArrowUp,
  Search,
  Filter,
  ChevronDown
} from 'lucide-react';
import { Card, Button } from '../components/ui';
import { Link, useNavigate } from 'react-router-dom';
import SEO from '../components/common/SEO';
import { API_BASE_URL } from '../config';

/* =====================
   Job Interface (DB)
===================== */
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
  /* =====================
     FETCH JOBS FROM DB
  ===================== */
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/jobs`);
        const json = await res.json();

        // normalize backend fields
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

  useEffect(() => {
    // Automatically scroll to the department filter section on page load
    const timer = setTimeout(() => {
      const section = document.getElementById("department-filter-section");
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  /* =====================
     DEPARTMENTS (DYNAMIC)
  ===================== */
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

  /* =====================
     HELPERS (UNCHANGED)
  ===================== */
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

  const getJobGradient = (department: string) => {
    switch (department?.toLowerCase()) {
      case 'engineering': return 'from-blue-500 to-blue-600';
      case 'research': return 'from-purple-500 to-purple-600';
      case 'business': return 'from-green-500 to-green-600';
      case 'design': return 'from-pink-500 to-pink-600';
      case 'ai': return 'from-orange-500 to-red-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  /* =====================
     STATIC SECTIONS (UNCHANGED)
  ===================== */
  const benefits = [
    { icon: Heart, title: "Health & Wellness", description: "Comprehensive health insurance and wellness programs" },
    { icon: TrendingUp, title: "Career Growth", description: "Continuous learning opportunities and career advancement" },
    { icon: Globe, title: "Remote Flexibility", description: "Work from anywhere with flexible schedules" },
    { icon: Coffee, title: "Great Perks", description: "Free meals, gym membership, and team events" }
  ];

  const team = [
    {
      name: "Mr. Pritam Pattanaik",
      role: "CEO @ ASSETMAGNETS",
      image: "👩‍💼",
      quote: "Driving vision, strategy, and innovation to build a future-ready organization.",
    },
    {
      name: "Mr. Pritam Pattanaik",
      role: "R&D Project Manager",
      image: "👨‍💻",
      quote: "Transforming ideas into scalable AI solutions through research and execution.",
    }
  ];

  const scrollToPositions = () => {
    const section = document.getElementById("department-filter-section");
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTeam = () => {
    const section = document.getElementById("team-section");
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  /* =====================
     SEO SCHEMA GENERATION
  ===================== */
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SEO
        title="Careers"
        description="Join the ASSETMAGNETS team. View our open positions in AI, Engineering, and more."
        jsonLd={jobSchema}
      />
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 py-24">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 to-amber-600/10"></div>
          {/* Animated background elements */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-20 animate-float"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-amber-200 rounded-full opacity-30 animate-float animation-delay-200"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-yellow-200 rounded-full opacity-25 animate-float animation-delay-400"></div>
          <div className="absolute bottom-40 right-1/3 w-18 h-18 bg-orange-300 rounded-full opacity-20 animate-float animation-delay-600"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-800 text-sm font-medium mb-8 shadow-sm animate-fade-in">
              <Briefcase className="w-4 h-4 mr-2" />
              Join the AI Revolution
            </div>

            <div className="flex justify-center mb-8 animate-slide-up">
              <img src="/Assetmagnet_logo.png" className="w-24 h-24 object-contain shadow-2xl animate-glow" alt="ASSETMAGNETS Logo" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight animate-slide-up">
              Build the Future of{' '}
              <span className="bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent">
                AI with Us
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed mb-12 animate-slide-up animation-delay-200">
              Join a team of world-class AI experts, researchers, and innovators who are shaping
              the future of artificial intelligence and transforming industries worldwide.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up animation-delay-400">
              <Button
                onClick={scrollToPositions} // Add this line
                size="lg"
                className="bg-gradient-to-r from-orange-600 to-orange-800 text-white hover:from-orange-700 hover:to-orange-900 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                View Open Positions
                <ArrowDown className="w-5 h-5 ml-2" />
              </Button>
              <Link to="/courses">
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-gradient-to-r from-orange-600 to-orange-800 text-white hover:from-orange-700 hover:to-orange-900 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"                >
                  View All Courses
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="pt-16 pb-12 bg-gray-50 dark:bg-gray-900" id="department-filter-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="animate-fade-in-up relative">
            {/* Elegant Pill Search Bar */}
            <div className="bg-white dark:bg-gray-800 rounded-[2rem] shadow-xl shadow-orange-500/5 border border-gray-100 dark:border-gray-700 p-2 md:pl-6 flex flex-col md:flex-row items-center transition-all duration-300 hover:shadow-2xl hover:shadow-orange-500/10">
              <div className="flex-1 flex items-center w-full md:w-auto py-3 md:py-0">
                <Search className="w-5 h-5 text-orange-500 mr-3 shrink-0" />
                <input
                  type="text"
                  placeholder="Search jobs, skills, or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                  className="w-full bg-transparent border-none text-gray-900 dark:text-white focus:ring-0 placeholder-gray-400 text-lg outline-none"
                />
              </div>
              
              <div className="hidden md:flex items-center border-l border-gray-200 dark:border-gray-700 pl-6 pr-6 h-10 shrink-0">
                <MapPin className="w-5 h-5 text-gray-400 mr-2" />
                <span className="text-gray-600 dark:text-gray-300 font-medium whitespace-nowrap">Bhubaneswar</span>
              </div>

              <button className="w-full md:w-auto mt-2 md:mt-0 bg-gradient-to-r from-orange-600 to-orange-800 text-white px-10 py-4 rounded-full font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 shrink-0">
                Search
              </button>
            </div>

            {/* Auto Suggest Dropdown */}
            {isSearchFocused && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 max-h-80 overflow-y-auto z-50 py-2 animate-fade-in">
                {jobs.filter(job => job.title.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 ? (
                  jobs.filter(job => job.title.toLowerCase().includes(searchQuery.toLowerCase())).map((job) => (
                    <div
                      key={job.id}
                      className="px-6 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer text-gray-700 dark:text-gray-300 transition-colors"
                      onMouseDown={(e) => {
                        e.preventDefault(); // Prevents input onBlur from firing before click
                        setSearchQuery(job.title);
                        setIsSearchFocused(false);
                      }}
                    >
                      <span className="font-medium text-gray-900 dark:text-white">{job.title}</span> 
                      <span className="text-gray-500 text-sm ml-1">in {job.department.charAt(0).toUpperCase() + job.department.slice(1)}</span>
                    </div>
                  ))
                ) : (
                  <div className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                    No matching positions found
                  </div>
                )}
              </div>
            )}
          </div>
          
        </div>
      </section>

      {/* Job Listings */}
      <section className="py-12 bg-white dark:bg-gray-800" id="open-positions-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Open Positions
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Join our mission to democratize AI and transform the world
            </p>
          </div>

          <div className="space-y-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">Loading job opportunities...</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Jobs Available</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {selectedDepartment === 'all'
                    ? 'No job openings are currently available. Check back soon!'
                    : `No jobs available in ${departments.find(d => d.id === selectedDepartment)?.name || selectedDepartment} department.`
                  }
                </p>
              </div>
            ) : (
              filteredJobs.map((job, index) => {
                const IconComponent = getJobIcon(job.department);
                const gradient = getJobGradient(job.department);
                return (
                  <div
                    key={job.id}
                    className="group animate-fade-in-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                    onMouseEnter={() => setHoveredJob(job.id)}
                    onMouseLeave={() => setHoveredJob(null)}
                  >
                    <Card className="p-6 bg-white dark:bg-gray-700 shadow-lg hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-500 border-0 relative overflow-hidden">
                      {/* Animated background gradient */}
                      <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>

                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex-1">
                          <div className="flex items-start space-x-4">
                            <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-lg transform transition-all duration-500 ${hoveredJob === job.id ? 'scale-110 rotate-6' : ''}`}>
                              <IconComponent className="w-6 h-6 text-white" />
                            </div>

                            <div className="flex-1">
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-orange-600 transition-colors duration-300">
                                  {job.title}
                                </h3>
                                <span className="text-sm text-gray-500 dark:text-gray-400 mt-1 sm:mt-0">
                                  <Calendar className="w-4 h-4 inline mr-1" />
                                  {new Date(job.createdAt).toLocaleDateString()}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-300 mb-3">
                                <div className="flex items-center">
                                  <Building className="w-4 h-4 mr-1 text-orange-500" />
                                  {job.company || 'ASSETMAGNETS'}
                                </div>
                                <div className="flex items-center">
                                  <MapPin className="w-4 h-4 mr-1 text-orange-500" />
                                  {job.location}
                                </div>
                                {job.category && (
                                  <div className="flex items-center">
                                    <Briefcase className="w-4 h-4 mr-1 text-orange-500" />
                                    {job.category}
                                  </div>
                                )}
                                <div className="flex items-center">
                                  <Clock className="w-4 h-4 mr-1 text-orange-500" />
                                  {job.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                </div>
                                {(job.salaryMin && job.salaryMax) && (
                                  <div className="flex items-center">
                                    <DollarSign className="w-4 h-4 mr-1 text-orange-500" />
                                    ₹{job.salaryMin.toLocaleString()} - ₹{job.salaryMax.toLocaleString()}
                                  </div>
                                )}
                                {job.experience && (
                                  <div className="flex items-center">
                                    <Award className="w-4 h-4 mr-1 text-orange-500" />
                                    {job.experience}
                                  </div>
                                )}
                                {job.deadline && (
                                  <div className="flex items-center text-red-600 dark:text-red-400 font-medium">
                                    <Calendar className="w-4 h-4 mr-1" />
                                    Deadline: {job.deadline}
                                  </div>
                                )}
                                <div className="flex items-center">
                                  <Users className="w-4 h-4 mr-1 text-orange-500" />
                                  {job.applications || 0} applications
                                </div>
                              </div>

                              <div className="relative">
                                <div className={`text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line transition-all duration-300 ${expandedJobs[job.id] ? 'mb-4' : 'line-clamp-2 mb-2'}`}>
                                  {job.description}
                                </div>
                                
                                <div className={`overflow-hidden transition-all duration-500 ${expandedJobs[job.id] ? 'max-h-[2000px] opacity-100 mb-4' : 'max-h-0 opacity-0'}`}>
                                  
                                  {job.responsibilities && (
                                    <div className="mt-4">
                                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Responsibilities:</h4>
                                      <div className="flex flex-wrap gap-2">
                                        {Array.isArray(job.responsibilities)
                                          ? job.responsibilities.map((resp, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-sm rounded-full">
                                              {resp}
                                            </span>
                                          ))
                                          : job.responsibilities.split(',').map((resp, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-sm rounded-full">
                                              {resp.trim()}
                                            </span>
                                          ))}
                                      </div>
                                    </div>
                                  )}

                                  {job.requirements && (
                                    <div className="mt-4">
                                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Requirements:</h4>
                                      <div className="flex flex-wrap gap-2">
                                        {Array.isArray(job.requirements)
                                          ? job.requirements.map((req, reqIndex) => (
                                            <span
                                              key={reqIndex}
                                              className="px-3 py-1 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 text-sm rounded-full"
                                            >
                                              {req}
                                            </span>
                                          ))
                                          : job.requirements.split(',').map((req, reqIndex) => (
                                            <span
                                              key={reqIndex}
                                              className="px-3 py-1 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 text-sm rounded-full"
                                            >
                                              {req.trim()}
                                            </span>
                                          ))
                                        }
                                      </div>
                                    </div>
                                  )}
                                </div>
                                
                                <button
                                  onClick={() => setExpandedJobs(prev => ({ ...prev, [job.id]: !prev[job.id] }))}
                                  className="text-orange-600 hover:text-orange-700 text-sm font-medium flex items-center mb-4 transition-colors"
                                >
                                  {expandedJobs[job.id] ? (
                                    <>Read Less <ArrowUp className="w-4 h-4 ml-1" /></>
                                  ) : (
                                    <>Read More <ArrowDown className="w-4 h-4 ml-1" /></>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 lg:mt-0 lg:ml-6">
                          <Button
                            className="w-full lg:w-auto bg-gradient-to-r from-orange-600 to-orange-800 text-white hover:from-orange-700 hover:to-orange-900 transform hover:scale-105 transition-all duration-300"
                            onClick={() => {
                              // ✅ CORRECT WAY:
                              // 1. Uses 'navigate' (no page reload)
                              // 2. Uses Backticks ` ` (allows ${job.id} to work)
                              navigate(`/apply/${job.id}`);
                            }}
                          >
                            Apply Now
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-orange-50 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Work at ASSETMAGNETS?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              We offer more than just a job - we provide a platform for growth, innovation, and impact
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => {
              const IconComponent = benefit.icon;
              return (
                <div key={index} className="group animate-fade-in-up" style={{ animationDelay: `{index * 150}ms` }}>
                  <Card className="p-8 text-center h-full bg-white dark:bg-gray-700 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-500 border-0">
                    <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl transform group-hover:scale-110 transition-all duration-300">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 group-hover:text-orange-600 transition-colors duration-300">
                      {benefit.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {benefit.description}
                    </p>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-white dark:bg-gray-800" id="team-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Meet Our Leadership Team
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Learn from industry pioneers who are shaping the future of AI
            </p>
          </div>

          <div className="grid md:grid-cols-2 max-w-4xl mx-auto gap-8">
            {team.map((member, index) => (
              <div key={index} className="group animate-fade-in-up" style={{ animationDelay: `{index * 150}ms` }}>
                <Card className="p-8 text-center h-full bg-gray-280 dark:bg-gray-700 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-500 border-0 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>

                  <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl transform group-hover:scale-110 transition-all duration-300 text-3xl">
                    {member.image}
                  </div>

                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-orange-600 transition-colors duration-300">
                    {member.name}
                  </h3>

                  <p className="text-orange-600 dark:text-orange-400 font-medium mb-4">
                    {member.role}
                  </p>

                  <p className="text-gray-600 dark:text-gray-300 text-sm italic leading-relaxed">
                    "{member.quote}"
                  </p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-orange-50 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: "10+", label: "Team Members", icon: Users },
              { number: "3+", label: "Countries", icon: Globe },
              { number: "4.9/5", label: "Employee Rating", icon: Star },
              { number: "95%", label: "Retention Rate", icon: Award }
            ].map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div key={index} className="text-center group animate-fade-in-up" style={{ animationDelay: `{index * 150}ms` }}>
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl transform group-hover:scale-110 transition-all duration-300">
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-600 dark:text-gray-300 font-medium">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-orange-600 to-orange-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-in">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Shape the Future of AI?
            </h2>
            <p className="text-xl mb-8 max-w-3xl mx-auto opacity-90">
              Join ASSETMAGNETS and be part of a team that's transforming industries and creating the next generation of AI solutions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                onClick={scrollToPositions} // Add this line
                size="lg"
                className="bg-gradient-to-r from-orange-600 to-orange-800 text-white hover:from-orange-700 hover:to-orange-900 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                View All Positions
                <ArrowUp className="w-5 h-5 ml-2" />
              </Button>
              <Button
                onClick={scrollToTeam} // Add this line
                size="lg"
                className="bg-gradient-to-r from-orange-600 to-orange-800 text-white hover:from-orange-700 hover:to-orange-900 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                Meet our Team
                <ArrowUp className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
