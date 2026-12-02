import PageHero from '../components/layout/PageHero';
import SiteCallout from '../components/layout/SiteCallout';
import { Link } from 'react-router-dom';
import {
  Users,
  Award,
  TrendingUp,
  Brain,
  Globe,
  Heart,
  Zap,
  ArrowRight,
  CheckCircle,
  ArrowDown
} from 'lucide-react';
import { Card } from '../components/ui';
import SEO from '../components/common/SEO';

export default function AboutPage() {
  const coreValues = [
    {
      icon: Brain,
      title: "Innovation",
      description: "Continuously pushing the boundaries of what is possible with applied AI technology.",
    },
    {
      icon: Users,
      title: "Collaboration",
      description: "Working closely with our clients to architect solutions tailored to their exact operational reality.",
    },
    {
      icon: Award,
      title: "Excellence",
      description: "Delivering production-grade software and AI models built to enterprise reliability standards.",
    },
    {
      icon: TrendingUp,
      title: "Measurable Growth",
      description: "Committed to turning digital assets into tangible, scalable revenue and productivity drivers.",
    }
  ];

  return (
    <div className="min-h-screen bg-white transition-colors duration-200">
      <SEO
        title="About Us"
        description="Learn about ASSETMAGNETS' mission to democratize AI and empower businesses with cutting-edge solutions."
      />

      <PageHero
        label="About AssetMagnets"
        title="AI and software engineering from Bhubaneswar."
        description="We’re an AI and technology consulting company helping organizations get more value from their software, data, and digital assets."
        scene="studio"

        actions={
          <>
            <a href="#story-section" className="btn-primary">Read our story <ArrowDown size={17} /></a>
            <Link to="/career#team-section" className="btn-outline">Meet the team</Link>
          </>
        }
      />

      {/* Mission & Vision Section */}
      <section data-reveal className="site-section" data-surface="paper">
        <div className="site-wrap">
          <div className="practice-intro">
            <div>
              <h2>Our mission and vision</h2>
              <p>Our Bhubaneswar team brings software engineering, applied AI, and technical training into the same practice.</p>
            </div>
            <dl className="practice-notes">
              <div><dt>Mission</dt><dd>Make AI accessible to businesses through dependable software, engineering training, and hands-on consulting.</dd></div>
              <div><dt>Vision</dt><dd>Help organizations get lasting value from the software and data they already own.</dd></div>
              <div><dt>Research</dt><dd>Our engineers test open-weight and proprietary models, multimodal systems, and edge deployments before using them in client projects.</dd></div>
            </dl>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section data-reveal className="site-section">
        <div className="site-wrap">
          <div className="site-intro">
            <h2>
              What guides our work
            </h2>
            <p className="text-base text-slateText">
              These principles guide every engineering decision and client partnership at ASSETMAGNETS.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {coreValues.map((value, index) => {
              const IconComponent = value.icon;
              return (
                <Card 
                  key={index}
                  hover
                  className="site-card p-6 bg-white border flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 bg-brand-50 text-brand rounded-xl flex items-center justify-center mb-5 border border-brand-100 shadow-sm">
                      <IconComponent className="w-5 h-5" />
                    </div>

                    <h3 className="font-heading text-lg font-bold text-charcoal mb-2">
                      {value.title}
                    </h3>

                    <p className="text-xs text-slateText leading-relaxed">
                      {value.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section data-reveal className="py-16 md:py-20 bg-[#F7F6F3] border-b border-warm-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { number: "100+", label: "Businesses Transformed", icon: Globe },
              { number: "3+", label: "Countries Served", icon: Users },
              { number: "99%", label: "Client Satisfaction", icon: Heart },
              { number: "24/7", label: "Enterprise Support", icon: Zap }
            ].map((stat, index) => {
              
              return (
                <div key={index} className="border-t border-warm-border py-6 text-left">
                  <div className="font-heading text-3xl md:text-4xl font-extrabold text-brand mb-1">
                    {stat.number}
                  </div>
                  <div className="text-xs font-heading font-medium text-slateText">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Company Story Section */}
      <section data-reveal className="site-section" id="story-section">
        <div className="site-wrap">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Story Timeline */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-charcoal mt-1 mb-4">
                  How AssetMagnets began
                </h2>
                <p className="text-sm md:text-base text-slateText leading-relaxed">
                  Founded in Odisha's premier tech hub at DLF Cybercity Bhubaneswar, ASSETMAGNETS was established to bridge the gap between academic AI theory and real-world commercial enterprise deployment.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#F7F6F3] border border-warm-border">
                  <div className="w-8 h-8 bg-brand text-white rounded-lg flex items-center justify-center flex-shrink-0 font-heading font-bold text-xs">
                    01
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-charcoal mb-1">The Beginning</h3>
                    <p className="text-xs text-slateText leading-relaxed">
                      ASSETMAGNETS was established with a singular focus: build dependable AI-driven software, high-performing websites, and industry-grade training curricula.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#F7F6F3] border border-warm-border">
                  <div className="w-8 h-8 bg-brand text-white rounded-lg flex items-center justify-center flex-shrink-0 font-heading font-bold text-xs">
                    02
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-charcoal mb-1">Global Expansion</h3>
                    <p className="text-xs text-slateText leading-relaxed">
                      Expanding across borders, our client base grew to include enterprise businesses seeking full-stack web platforms, AI conversational bots, and specialized billing systems.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#F7F6F3] border border-warm-border">
                  <div className="w-8 h-8 bg-brand text-white rounded-lg flex items-center justify-center flex-shrink-0 font-heading font-bold text-xs">
                    03
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-charcoal mb-1">The Future Vision</h3>
                    <p className="text-xs text-slateText leading-relaxed">
                      Our commitment remains clear: act as the magnetic force that attracts success to every business we serve, converting digital presence into powerful engines of compounding growth.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Asset Growth Graphic Card */}
            <div className="lg:col-span-5">
              <Card className="scene-panel p-8 border border-warm-border rounded-3xl shadow-card text-center">
                <h3 className="font-heading text-xl font-bold text-charcoal mb-2">
                  What we bring to a project
                </h3>
                <p className="text-xs text-slateText leading-relaxed mb-6">
                  Transforming digital touchpoints into valuable assets through rapid deployment, bank-level security, and scalable software patterns.
                </p>

                <div className="space-y-2.5 text-left">
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F7F6F3] border border-warm-border text-xs text-charcoal font-medium">
                    <CheckCircle className="w-4 h-4 text-brand flex-shrink-0" />
                    <span>Rapid Full-Stack Deployment Frameworks</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F7F6F3] border border-warm-border text-xs text-charcoal font-medium">
                    <CheckCircle className="w-4 h-4 text-brand flex-shrink-0" />
                    <span>Enterprise Data Protection & Security</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F7F6F3] border border-warm-border text-xs text-charcoal font-medium">
                    <CheckCircle className="w-4 h-4 text-brand flex-shrink-0" />
                    <span>Future-Proof Cloud Architecture</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <SiteCallout
        title="Work with AssetMagnets"
        description="Talk to our engineers about your project or find training for your team."
      >
        <Link to="/contact#inquiry-form-section" className="btn-primary gap-2">Start a consultation <ArrowRight size={17} /></Link>
        <Link to="/courses" className="btn-outline">Explore courses</Link>
      </SiteCallout>
    </div>
  );
}
