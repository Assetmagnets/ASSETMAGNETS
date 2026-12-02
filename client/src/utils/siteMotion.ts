import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export function scrubImage(image: HTMLImageElement) {
  gsap.fromTo(image, { yPercent: -2.5 }, {
    yPercent: 2.5,
    scale: 1.025,
    ease: 'none',
    scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.4 },
  });
}
