import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { gsap, scrubImage } from '../../utils/siteMotion';
import engineeringStudio from '../../assets/brand/engineering-studio.jpg';
import courseLearning from '../../assets/brand/course-learning.jpg';
import designReview from '../../assets/brand/career-design-review.jpg';

const chapters = [
  {
    title: 'Automate routine work',
    description: 'Build assistants that handle repeatable tasks inside your existing workflows.',
    image: engineeringStudio,
  },
  {
    title: 'Make your data searchable',
    description: 'Use language models to find and summarize information across documents.',
    image: courseLearning,
  },
  {
    title: 'Build for the way you operate',
    description: 'Connect custom software to the tools and systems your team relies on.',
    image: designReview,
  },
];

export default function PracticeStorySection() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const chaptersRef = useRef<HTMLOListElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const frames = galleryRef.current?.querySelectorAll('img');
    const list = chaptersRef.current;
    const progress = progressRef.current;
    if (!frames || !list || !progress) return;

    const motion = gsap.matchMedia();
    motion.add({
      animate: '(prefers-reduced-motion: no-preference)',
      sticky: '(min-width: 960px) and (min-height: 640px)',
    }, ({ conditions }) => {
      if (!conditions?.animate) return;

      if (!conditions.sticky) {
        for (const image of list.querySelectorAll<HTMLImageElement>('.practice-story__media img')) {
          scrubImage(image);
        }
        return;
      }

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: list, start: 'top center', end: 'bottom center', scrub: 0.4 },
      });

      timeline.to(progress, { scaleY: 1, duration: 1 }, 0);
      Array.from(frames).slice(1).forEach((frame, index) => {
        const position = (index + 1) / frames.length;
        timeline.fromTo(frame, { opacity: 0, scale: 1.025 },
          { opacity: 1, scale: 1, duration: 0.15 }, position - 0.075);
      });
    });

    return () => motion.revert();
  }, []);

  return (
    <section className="practice-story" aria-labelledby="practice-story-title">
      <div className="practice-story__wrap">
        <div className="practice-story__intro">
          <h2 id="practice-story-title">Put AI to work in the tools your team already uses.</h2>
          <Link to="/services#it-services" className="btn-secondary gap-2">
            Explore AI services <ArrowRight size={16} />
          </Link>
        </div>
        <div className="practice-story__layout">
          <div ref={galleryRef} className="practice-story__gallery" aria-hidden="true">
            {chapters.map(chapter => <img key={chapter.title} src={chapter.image} alt="" loading="lazy" decoding="async" />)}
          </div>
          <ol ref={chaptersRef} className="practice-story__chapters">
            {chapters.map((chapter, index) => (
              <li key={chapter.title} className="practice-story__chapter">
                {index === 0 && <span ref={progressRef} className="practice-story__progress" aria-hidden="true" />}
                <div className="practice-story__copy">
                  <h3>{chapter.title}</h3>
                  <p>{chapter.description}</p>
                  <div className="practice-story__media">
                    <img src={chapter.image} alt="" loading="lazy" decoding="async" />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
