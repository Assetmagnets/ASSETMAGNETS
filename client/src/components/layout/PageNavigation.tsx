import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from '../../utils/siteMotion';

export default function PageNavigation() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);
  const lenisRef = useRef<Lenis | null>(null);
  const isPublicPage = !/^\/(admin|dashboard|login|register|apply)(\/|$)/i.test(pathname);

  useLayoutEffect(() => {
    if (!isPublicPage) return;

    const motion = gsap.matchMedia();
    motion.add('(any-pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ lerp: 0.15, syncTouch: false, stopInertiaOnNavigate: true });
      const tick = () => lenis.raf(performance.now());
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    });

    return () => motion.revert();
  }, [isPublicPage]);

  useLayoutEffect(() => {
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;
    const lenis = lenisRef.current;
    lenis?.reset();
    if (!samePage) lenis?.resize();

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        const smooth = samePage && navigationType === 'PUSH';
        if (smooth && target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
        if (smooth && lenis) {
          lenis.scrollTo(target);
        } else {
          target.scrollIntoView({ block: 'start', behavior: smooth ? 'auto' : 'instant' });
        }
        return;
      }
    }

    if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash, key, navigationType]);

  return null;
}
