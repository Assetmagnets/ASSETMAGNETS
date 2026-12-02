import {
  ArrowDownRight, ArrowUpRight, Building2, ClipboardList, Files, MessagesSquare,
  Palette, PanelsTopLeft, Plus, Route, Stamp, Workflow, type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import softwareFlow from '../assets/brand/service-software-flow.webp';
import registrationFlow from '../assets/brand/service-registration-flow.webp';
import SEO from '../components/common/SEO';
import PageHero from '../components/layout/PageHero';
import SiteCallout from '../components/layout/SiteCallout';
import { ScrollTrigger } from '../utils/siteMotion';
import '../styles/services.css';

type Offering = [title: string, description: string];

interface ServiceGroup {
  title: string;
  summary: string;
  icon: LucideIcon;
  offerings: Offering[];
}

const inquiry = '/contact#inquiry-form-section';

const shortcuts = [
  {
    to: '#it-services',
    title: 'Build or automate',
    description: 'Web platforms, internal tools and applied AI.',
    icon: PanelsTopLeft,
  },
  {
    to: '#legal-services',
    title: 'Set up or manage a company',
    description: 'Company registration, filings and compliance support.',
    icon: Building2,
  },
  {
    to: '#how-we-work',
    title: 'See how we work',
    description: 'What to bring and what happens after you reach out.',
    icon: Route,
  },
];

const technology: ServiceGroup[] = [
  {
    title: 'Websites and business software',
    summary: 'Customer websites, internal systems and billing',
    icon: PanelsTopLeft,
    offerings: [
      ['Website and web app development', 'Build a customer portal, a public website or a custom web application.'],
      ['Multi-user ERP software', 'Bring operations across teams or locations into one system with role-based access.'],
      ['Restaurant billing software', 'Manage orders, billing and inventory across restaurants, cafés or multiple outlets.'],
      ['Websites for NGOs', 'Give donors and volunteers one place to support your work.'],
    ],
  },
  {
    title: 'AI, automation and data',
    summary: 'Assistants, document search, dashboards and machine learning',
    icon: Workflow,
    offerings: [
      ['AI strategy and implementation', 'Identify practical AI projects, define success criteria and plan a pilot.'],
      ['AI chatbots and virtual assistants', 'Answer common customer questions and guide people through onboarding.'],
      ['Natural language processing', 'Search, summarize and extract information from documents and messages.'],
      ['Enterprise data analytics', 'Bring key metrics together in dashboards and reports your team can use.'],
      ['Machine learning', 'Build prediction and classification models around your business data.'],
      ['Computer vision', 'Inspect images and video for quality checks, detection and text extraction.'],
    ],
  },
  {
    title: 'Design and digital marketing',
    summary: 'Brand design, campaigns, Meta ads and creative',
    icon: Palette,
    offerings: [
      ['Graphic design', 'Develop brand identities, interface design systems and marketing materials.'],
      ['Social media marketing', 'Plan campaigns around the audience you want to reach.'],
      ['Facebook and Meta ads', 'Set up, manage and measure paid campaigns across Meta platforms.'],
      ['Thumbnails and campaign artwork', 'Create visual assets for video, social posts and campaigns.'],
    ],
  },
];

const corporate: ServiceGroup[] = [
  {
    title: 'Company formation',
    summary: 'Incorporation, business registration and name reservation',
    icon: Building2,
    offerings: [
      ['Private limited company incorporation', 'Get help preparing your incorporation documents and filings in India.'],
      ['LLP registration', 'Get support with limited liability partnership registration.'],
      ['Partnership firm registration', 'Prepare the partnership deed and registration paperwork.'],
      ['One Person Company setup', 'Get help with the filings for a One Person Company.'],
      ['Sole proprietorship registration', 'Get help identifying and preparing the registrations your business needs.'],
      ['Corporate name reservation', 'Check name availability and get help preparing the reservation application.'],
    ],
  },
  {
    title: 'Corporate filings and governance',
    summary: 'Director changes, company documents, digital signatures and equity',
    icon: Files,
    offerings: [
      ['Director Identification Numbers and DSCs', 'Get help applying for director identification and digital signature credentials.'],
      ['MOA and AOA drafting', 'Prepare the Memorandum of Association and Articles of Association.'],
      ['Registered office compliance', 'Review registered office documentation and related filings.'],
      ['Director appointments and departures', 'Prepare documentation for appointments, resignations and board changes.'],
      ['Shareholder agreements and cap tables', 'Get help organizing ownership records, equity changes and shareholder agreements.'],
      ['Digital Signature Certificate issuance', 'Get help obtaining Class 3 digital signatures for corporate filings.'],
    ],
  },
  {
    title: 'Tax, startup and trademark filings',
    summary: 'PAN, TAN, GST, Startup India recognition and intellectual property',
    icon: Stamp,
    offerings: [
      ['Corporate PAN and TAN', 'Get help preparing applications for corporate tax identification numbers.'],
      ['GST registration and returns', 'Get support with registration and periodic filings.'],
      ['Startup India DPIIT recognition', 'Get help preparing the documentation for your recognition application.'],
      ['Trademark and intellectual property filings', 'Get help preparing applications for your brand name, logo or other intellectual property.'],
    ],
  },
];

const practices = [
  {
    id: 'it-services',
    label: 'Software and AI',
    title: 'Make everyday work easier to run.',
    description: 'Launch a website, connect your business tools, or automate repetitive tasks.',
    image: softwareFlow,
    stages: ['Connect tools', 'Automate work', 'See results'],
    groups: technology,
    action: 'Discuss a software project',
  },
  {
    id: 'legal-services',
    label: 'Corporate and legal',
    title: 'Get your company set up and keep filings on track.',
    description: 'Our compliance partners can help with incorporation, business changes and ongoing filings.',
    image: registrationFlow,
    stages: ['Prepare documents', 'File registration', 'Track deadlines'],
    groups: corporate,
    action: 'Ask about corporate services',
  },
];

const steps = [
  {
    title: 'Tell us what you need',
    description: 'Share the problem, what you already have, and any date you’re working toward.',
    icon: MessagesSquare,
  },
  {
    title: 'Talk through the options',
    description: 'We’ll review your goals and clarify which work, systems or documents are involved.',
    icon: ClipboardList,
  },
  {
    title: 'Agree on the next step',
    description: 'Decide what to start with, what the work will cover, and who needs to be involved.',
    icon: Route,
  },
];

const softwareTools = [
  { name: 'React', logo: 'react' },
  { name: 'PostgreSQL', logo: 'postgres' },
  { name: 'OpenAI', logo: 'openai' },
];

export default function ServicesPage() {
  return (
    <div className="services-page">
      <SEO
        title="Software, AI and Corporate Services"
        description="Discuss a custom website, business software, AI automation, company registration or compliance project with AssetMagnets in Bhubaneswar."
      />

      <PageHero
        label="ASSETMAGNETS Services"
        title="Build what your business needs next."
        description="Launch a website, automate a workflow with AI, or get help setting up and running your company in India."
        scene="engineering"
        actions={
          <>
            <Link to={inquiry} className="btn-primary">
              Discuss your project <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link to="#service-options" className="btn-outline">
              Find a service <ArrowDownRight size={18} aria-hidden="true" />
            </Link>
          </>
        }
      />

      <nav id="service-options" tabIndex={-1} className="services-options" aria-label="Explore services">
        <ul className="site-wrap services-options__list">
          {shortcuts.map(({ title, description, to, icon: Icon }) => (
            <li key={to}>
              <Link to={to}>
                <span className="services-mark"><Icon size={22} aria-hidden="true" /></span>
                <span className="services-options__copy"><strong>{title}</strong><span>{description}</span></span>
                <ArrowDownRight className="services-options__arrow" size={19} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {practices.map(({ id, label, title, description, image, stages, groups, action }, index) => (
        <section
          key={id}
          id={id}
          tabIndex={-1}
          data-reveal
          data-surface={index === 1 ? 'paper' : undefined}
          className="site-section services-practice"
          aria-labelledby={`${id}-title`}
        >
          <div className="site-wrap services-practice__layout">
            <div className="services-practice__intro">
              <div className="site-intro">
                <p className="services-practice__label">{label}</p>
                <h2 id={`${id}-title`}>{title}</h2>
                <p>{description}</p>
              </div>
              <figure className="services-infographic">
                <img src={image} alt="" width={1080} height={720} loading="lazy" decoding="async" />
                <figcaption>
                  <ol role="list">
                    {stages.map(stage => <li key={stage}>{stage}</li>)}
                  </ol>
                </figcaption>
              </figure>
              {id === 'it-services' && (
                <ul className="services-tools" aria-label="Technologies we use" role="list">
                  {softwareTools.map(({ name, logo }) => (
                    <li key={logo}>
                      <img src={`/tech/${logo}.svg`} alt="" width={18} height={18} loading="lazy" />
                      <span>{name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="services-catalog">
              {groups.map(({ title: groupTitle, summary, offerings, icon: Icon }) => (
                <details key={groupTitle} className="services-group" onToggle={() => ScrollTrigger.refresh(true)}>
                  <summary>
                    <span className="services-mark"><Icon size={22} aria-hidden="true" /></span>
                    <span className="services-group__label"><strong>{groupTitle}</strong><span>{summary}</span></span>
                    <Plus className="services-group__toggle" size={21} aria-hidden="true" />
                  </summary>
                  <dl className="services-group__body">
                    {offerings.map(([name, detail]) => (
                      <div key={name}>
                        <dt>{name}</dt>
                        <dd>{detail}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ))}
              <Link to={inquiry} className="services-catalog__inquiry">
                {action} <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      ))}

      <section id="how-we-work" tabIndex={-1} className="site-section services-process" data-reveal aria-labelledby="services-process-title">
        <div className="site-wrap">
          <div className="site-intro">
            <h2 id="services-process-title">What happens after you get in touch</h2>
          </div>
          <ol className="services-process__steps">
            {steps.map(({ title, description, icon: Icon }) => (
              <li key={title}>
                <span className="services-mark"><Icon size={22} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <SiteCallout
        title="Bring us the problem you need solved."
        description="Tell us what you want to change. We’ll help you figure out where to start."
      >
        <Link to={inquiry} className="btn-primary gap-2">
          Discuss your project <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </SiteCallout>
    </div>
  );
}
