import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, ScrollTrigger } from '../../utils/siteMotion';

export default function PageScrollProgress() {
  const barRef = useRef<HTMLSpanElement>(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar || CSS.supports('animation-timeline', 'scroll(root block)')) return;

    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(bar, { scaleX: 0 }, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true },
      });

      const resize = new ResizeObserver(() => ScrollTrigger.refresh(true));
      resize.observe(document.body);
      return () => resize.disconnect();
    });

    return () => motion.revert();
  }, [pathname]);

  return <span ref={barRef} className="page-scroll-progress" aria-hidden="true" />;
}
