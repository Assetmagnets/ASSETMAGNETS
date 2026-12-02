import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { gsap } from '../../utils/siteMotion';
import studioDuskWide from '../../assets/brand/studio-dusk-wide.webp';
import studioDuskPortrait from '../../assets/brand/studio-dusk-portrait.webp';
import engineeringStudio from '../../assets/brand/engineering-studio.jpg';
import studio from '../../assets/brand/field-studio.jpg';
import copper from '../../assets/brand/field-engineering.jpg';
import courseLearning from '../../assets/brand/course-learning.jpg';
import designReview from '../../assets/brand/career-design-review.jpg';
import editorialDesk from '../../assets/brand/field-learning.jpg';
import contactStudio from '../../assets/brand/contact-bg-clean-hd.jpg';

const scenes = {
  homepage: {
    src: studioDuskWide,
    position: '50% 57%',
    mobile: studioDuskPortrait,
    mobilePosition: '50% 84%',
  },
  engineering: { src: engineeringStudio, position: '52% 42%' },
  studio: { src: studio, position: '63% center' },
  products: { src: copper, position: '67% center' },
  learning: { src: courseLearning, position: '48% 43%' },
  careers: { src: designReview, position: '49% 40%' },
  editorial: { src: editorialDesk, position: '66% center' },
  contact: { src: contactStudio, position: '33% center' },
};

interface PageHeroProps {
  label: string;
  title: string;
  description: string;
  scene: keyof typeof scenes;
  actions?: ReactNode;
  size?: 'homepage' | 'standard' | 'compact';
}

export default function PageHero({ label, title, description, scene, actions, size = 'standard' }: PageHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const backdrop = scenes[scene];
  const mobileBackdrop = 'mobile' in backdrop ? backdrop.mobile : undefined;
  const focus = {
    '--hero-focus': backdrop.position,
    '--hero-mobile-focus': 'mobilePosition' in backdrop ? backdrop.mobilePosition : backdrop.position,
  } as CSSProperties;

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const art = hero?.querySelector('.page-hero__art');
    if (!hero || !art) return;
    const copy = hero.querySelectorAll('.page-hero__copy > *');

    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline()
        .from(art, { scale: 1.035, duration: 0.95, ease: 'power3.out' }, 0)
        .from(copy, {
          opacity: 0.8,
          y: 12,
          duration: 0.56,
          stagger: 0.085,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        }, 0.04);
    });
    motion.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.to(art, {
        yPercent: 3,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
      });
    });

    return () => motion.revert();
  }, [scene, title]);

  return (
    <section ref={heroRef} className="page-hero" data-size={size}>
      <picture className="page-hero__media" style={focus}>
        {mobileBackdrop && (
          <source media="(max-width: 639px), (max-width: 899px) and (orientation: portrait)" srcSet={mobileBackdrop} />
        )}
        <img className="page-hero__art" src={backdrop.src} alt="" fetchPriority="high" />
      </picture>
      <div className="page-hero__copy">
        <p className="page-hero__label">{label}</p>
        <h1>{title}</h1>
        <p className="page-hero__description">{description}</p>
        {actions && <div className="page-hero__actions">{actions}</div>}
      </div>
    </section>
  );
}
