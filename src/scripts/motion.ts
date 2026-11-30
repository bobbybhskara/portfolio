import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out' });

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

const nav = (typeof navigator !== 'undefined' ? navigator : {}) as NavigatorExtras;

/** User asked the OS for less motion. */
export const reducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Rough low-end heuristic: very few cores, tiny RAM, or Data Saver on. */
const lowEnd =
  (nav.hardwareConcurrency ?? 8) <= 2 ||
  (nav.deviceMemory ?? 8) <= 2 ||
  nav.connection?.saveData === true;

/**
 * Lite mode: no parallax, no glow drift, no scrub, no smooth scroll.
 * (Reduced motion additionally turns the load sequence into a 150 ms fade.)
 */
export const lite = reducedMotion || lowEnd;

export const hasFinePointer =
  typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

let lenis: Lenis | null = null;
let started = false;

export function initMotion() {
  if (started) return { gsap, ScrollTrigger, lenis };
  started = true;

  document.documentElement.classList.add('motion-ready');
  if (lite) document.documentElement.classList.add('is-lite');

  if (!lite) {
    // Anchor jumps honour each section's scroll-margin-top (clears the fixed nav)
    lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  return { gsap, ScrollTrigger, lenis };
}

export function getLenis() {
  return lenis;
}

export { gsap, ScrollTrigger };
