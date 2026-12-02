import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, ArrowRight, ClipboardList, CodeXml, PanelsTopLeft, Rocket, ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import deliveryFlow from '../../assets/brand/home-delivery-flow.webp';

interface ProcessStep {
  title: string;
  icon: LucideIcon;
  description: string;
  highlights: string[];
  duration: string;
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    title: 'Discovery and architecture',
    icon: ClipboardList,
    description: 'We map your workflows, data, and security requirements, then agree on the scope and delivery plan.',
    highlights: [
      'Scope and feasibility review',
      'Architecture and database design',
      'Sprint plan and delivery milestones'
    ],
    duration: 'Week 1 – 2',
  },
  {
    title: 'Design and prototyping',
    icon: PanelsTopLeft,
    description: 'We build desktop and mobile prototypes in Figma so your team can try each workflow before development.',
    highlights: [
      'Design system and brand styles',
      'Clickable desktop and mobile prototypes',
      'Stakeholder and usability feedback'
    ],
    duration: 'Week 2 – 3',
  },
  {
    title: 'Engineering and integration',
    icon: CodeXml,
    description: 'Engineers build in two-week sprints. Each demo shows working software, including the APIs and AI tools your project needs.',
    highlights: [
      'Sprint demos and code reviews',
      'Custom AI and machine learning integrations',
      'Modular code you own'
    ],
    duration: 'Week 3 – 8',
  },
  {
    title: 'Testing and security',
    icon: ShieldCheck,
    description: 'We test core workflows, check performance under load, and review access controls before release.',
    highlights: [
      'Automated end-to-end tests and CI scans',
      'Penetration testing and security hardening',
      'Load and device testing'
    ],
    duration: 'Week 7 – 9',
  },
  {
    title: 'Deployment and launch',
    icon: Rocket,
    description: 'We prepare the production environment, automate releases, and set up backups and monitoring.',
    highlights: [
      'Deployment and database migration',
      'Cloud scaling and CDN caching',
      'Health monitoring and automated backups'
    ],
    duration: 'Week 9 – 10',
  },
  {
    title: 'Monitoring and support',
    icon: Activity,
    description: 'After launch, we monitor the service, review user feedback, and prioritize the next round of improvements with your team.',
    highlights: [
      'Error monitoring and incident response',
      'Feature updates and AI model retraining',
      'Planning for future releases'
    ],
    duration: 'Ongoing SLA',
  }
];

export default function DeliveryProcessSection() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const stageButtons = useRef<Array<HTMLButtonElement | null>>([]);

  function selectStage(next: number, moveFocus = false) {
    if (next === activeStep) return;
    setActiveStep(next);
    requestAnimationFrame(() => {
      const button = stageButtons.current[next];
      if (moveFocus) button?.focus({ preventScroll: true });
      button?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    });
  }

  return (
    <section data-reveal className="home-delivery" aria-labelledby="home-delivery-title">
      <div className="home-wrap">
        <div className="home-delivery__overview">
          <h2 id="home-delivery-title" className="home-display">How we deliver projects</h2>
          <img className="home-delivery__infographic" src={deliveryFlow} alt="" width={1080} height={720} loading="lazy" decoding="async" />
        </div>
        <div className="home-delivery__stages" role="group" aria-label="Project stages">
          {PROCESS_STEPS.map(({ icon: Icon, ...step }, index) => (
            <div key={step.title} className="home-delivery__stage">
              <button
                type="button"
                ref={button => { stageButtons.current[index] = button; }}
                aria-expanded={activeStep === index}
                aria-controls={activeStep === index ? 'delivery-detail' : undefined}
                onClick={() => selectStage(index)}
              >
                <Icon size={20} aria-hidden="true" />
                <strong>{step.title}</strong>
                <ArrowRight className="home-delivery__arrow" size={17} aria-hidden="true" />
              </button>
              {activeStep === index && (
                <div id="delivery-detail" className="home-delivery__detail" aria-live="polite">
                  <div className="home-delivery__content">
                    <p className="home-delivery__duration">{step.duration}</p>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                    <ul>{step.highlights.map(item => <li key={item}>{item}</li>)}</ul>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <Link to="/contact#inquiry-form-section" className="btn-primary gap-2">Discuss your project <ArrowRight size={16} /></Link>
                      {index < PROCESS_STEPS.length - 1 && (
                        <button type="button" className="home-delivery__next" onClick={() => selectStage(index + 1, true)}>Next stage <ArrowRight size={16} /></button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
