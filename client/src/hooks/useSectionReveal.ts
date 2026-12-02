import { useEffect, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, scrubImage } from '../utils/siteMotion';

export function useSectionReveal(container: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation();

  useEffect(() => {
    const root = container.current;
    if (!root) return;

    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      for (const image of root.querySelectorAll<HTMLImageElement>('[data-scroll-image] img')) {
        scrubImage(image);
      }
      for (const section of root.querySelectorAll('[data-reveal]')) {
        const intro = section.querySelector('[data-reveal-content], .site-intro') ?? section.querySelector('h2');
        if (!intro || intro.getBoundingClientRect().top < window.innerHeight * 0.8) continue;

        gsap.from(intro, {
          y: 12,
          opacity: 0.85,
          duration: 0.5,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'opacity,transform',
          scrollTrigger: { trigger: intro, start: 'top 87%', once: true },
        });
      }
    });

    return () => motion.revert();
  }, [container, pathname]);
}
