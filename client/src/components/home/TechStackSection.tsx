import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import styles from './TechStackSection.module.css';

const technologies = [
  { name: 'React', logo: 'react', category: 'frontend', detail: 'Modern reactive UIs' },
  { name: 'TypeScript', logo: 'typescript', category: 'frontend', detail: 'Type-safe architecture' },
  { name: 'Next.js', logo: 'nextjs', category: 'frontend', detail: 'SSR and edge performance' },
  { name: 'Tailwind CSS', logo: 'tailwindcss', category: 'frontend', detail: 'Utility-first styling' },
  { name: 'Vite', logo: 'vitejs', category: 'frontend', detail: 'Frontend development and builds' },
  { name: 'Node.js', logo: 'nodejs', category: 'backend', detail: 'High-concurrency runtime' },
  { name: 'Python', logo: 'python', category: 'backend', detail: 'Backend and data applications' },
  { name: 'GraphQL', logo: 'graphql', category: 'backend', detail: 'Precision API fetching' },
  { name: 'PostgreSQL', logo: 'postgres', category: 'backend', detail: 'Relational databases' },
  { name: 'Prisma ORM', logo: 'prisma', category: 'backend', detail: 'Declarative data layer' },
  { name: 'PyTorch', logo: 'pytorch', category: 'ai', detail: 'Deep learning and neural networks' },
  { name: 'TensorFlow', logo: 'tensorflow', category: 'ai', detail: 'Production model training' },
  { name: 'OpenAI / LLMs', logo: 'openai', category: 'ai', detail: 'Language model applications' },
  { name: 'Hugging Face', logo: 'hugging-face', category: 'ai', detail: 'Open-source AI pipelines' },
  { name: 'Docker', logo: 'docker', category: 'cloud', detail: 'Lightweight containerization' },
  { name: 'Kubernetes', logo: 'kubernetes', category: 'cloud', detail: 'Container orchestration' },
  { name: 'AWS Cloud', logo: 'aws', category: 'cloud', detail: 'Global cloud infrastructure' },
  { name: 'Redis', logo: 'redis', category: 'cloud', detail: 'In-memory caching' },
];

export default function TechStackSection() {
  const [category, setCategory] = useState('all');
  const [edges, setEdges] = useState({ start: true, end: false });
  const rail = useRef<HTMLUListElement>(null);
  const visible = technologies.filter(item => category === 'all' || item.category === category);

  useLayoutEffect(() => {
    const list = rail.current!;
    list.scrollLeft = 0;
    const measure = () => {
      const start = list.scrollLeft < 1;
      const end = list.scrollWidth - list.clientWidth - list.scrollLeft < 1;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(list);
    list.addEventListener('scroll', measure, { passive: true });
    document.fonts.ready.then(measure);
    return () => {
      resize.disconnect();
      list.removeEventListener('scroll', measure);
    };
  }, [category]);

  function page(direction: number) {
    const list = rail.current!;
    list.scrollBy({
      left: direction * list.clientWidth * 0.8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <section className={styles.section} aria-labelledby="tech-stack-heading">
      <div className={styles.inner}>
        <h2 id="tech-stack-heading" className={styles.heading}>Tech stack we use</h2>
        <ul ref={rail} id="tech-stack-list" className={styles.rail} tabIndex={0} aria-labelledby="tech-stack-heading" data-lenis-prevent-horizontal>
          {visible.map(item => (
            <li key={item.logo} className={styles.pill} title={item.detail}>
              <img src={`/tech/${item.logo}.svg`} width="24" height="24" alt="" />
              <span>{item.name}</span>
            </li>
          ))}
        </ul>
        <div className={styles.controls}>
          <label className={styles.filter}>
            <span className="sr-only">Filter technologies</span>
            <select value={category} aria-controls="tech-stack-list" onChange={event => setCategory(event.target.value)}>
              <option value="all">All technologies</option>
              <option value="frontend">Frontend &amp; web</option>
              <option value="backend">Backend &amp; APIs</option>
              <option value="ai">AI &amp; data science</option>
              <option value="cloud">DevOps &amp; cloud</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <div className={styles.arrows}>
            <button type="button" onClick={() => page(-1)} disabled={edges.start} aria-label="Previous technologies" aria-controls="tech-stack-list"><ArrowLeft size={17} /></button>
            <button type="button" onClick={() => page(1)} disabled={edges.end} aria-label="Next technologies" aria-controls="tech-stack-list"><ArrowRight size={17} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
