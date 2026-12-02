import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, CodeXml, GraduationCap, Package } from 'lucide-react';
import SEO from '../components/common/SEO';
import PageHero from '../components/layout/PageHero';
import PracticeStorySection from '../components/home/PracticeStorySection';
import DeliveryProcessSection from '../components/home/DeliveryProcessSection';
import TechStackSection from '../components/home/TechStackSection';
import CustomerStories from '../components/home/CustomerStories';
import studio from '../assets/brand/field-studio.jpg';
import '../styles/home.css';

const paths = [
  {
    to: '/services',
    title: 'Build with our team',
    detail: 'Custom software, applied AI, and business advisory.',
    icon: CodeXml,
  },
  {
    to: '/products',
    title: 'Explore our products',
    detail: 'Ready-to-use tools for everyday business operations.',
    icon: Package,
  },
  {
    to: '/courses',
    title: 'Learn by building',
    detail: 'Practical software and AI courses built around projects.',
    icon: GraduationCap,
  },
];

export default function HomePage() {
  return (
    <div className="home-page">
      <SEO
        title="Home"
        description="Custom software, applied AI, and project-based engineering training from AssetMagnets in Bhubaneswar."
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'ASSETMAGNETS',
            url: 'https://assetmagnets.com',
            logo: 'https://assetmagnets.com/Assetmagnet_logo.png',
            contactPoint: {
              '@type': 'ContactPoint',
              telephone: '+91 9777295707',
              contactType: 'customer service',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'ASSETMAGNETS',
            url: 'https://assetmagnets.com',
          },
        ]}
      />

      <PageHero
        label="Engineering studio in Bhubaneswar"
        title={'Custom software.\nAI at work.'}
        description="We build software and AI tools around the way your team works, and train the engineers who will take them forward."
        scene="homepage"
        size="homepage"
        actions={
          <>
            <Link to="/contact#inquiry-form-section" className="btn-primary">Discuss your project <ArrowUpRight size={17} /></Link>
            <Link to="#what-we-do" className="btn-outline">Explore what we do <ArrowDown size={17} /></Link>
          </>
        }
      />

      <section data-reveal id="what-we-do" className="home-paths" tabIndex={-1} aria-labelledby="home-paths-title">
        <div className="home-wrap home-paths__layout">
          <h2 id="home-paths-title" className="home-display">Build, buy, or learn.</h2>
          <ul>
            {paths.map(({ to, title, detail, icon: Icon }) => (
              <li key={to}>
                <Link to={to}>
                  <span className="home-paths__symbol"><Icon size={23} aria-hidden="true" /></span>
                  <span className="home-paths__copy">
                    <strong>{title}</strong>
                    <span>{detail}</span>
                  </span>
                  <ArrowUpRight className="home-paths__arrow" size={22} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PracticeStorySection />
      <DeliveryProcessSection />
      <TechStackSection />
      <CustomerStories />

      <section data-reveal className="home-close" aria-labelledby="home-close-title">
        <div className="home-close__media" data-scroll-image aria-hidden="true">
          <img src={studio} alt="" width={1800} height={600} loading="lazy" decoding="async" />
        </div>
        <div className="home-wrap home-close__copy" data-reveal-content>
          <h2 id="home-close-title" className="home-display">What should we build together?</h2>
          <p>Tell us what you want to build, improve, or automate. We’ll help you work out the next step.</p>
          <Link to="/contact#inquiry-form-section" className="btn-primary gap-2">
            Talk to our team <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
