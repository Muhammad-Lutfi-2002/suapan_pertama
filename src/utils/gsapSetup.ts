import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Helper to trigger a debounced ScrollTrigger.refresh() after layout/images settle.
 */
export function scheduleScrollTriggerRefresh(delayMs = 120): () => void {
  const timer = window.setTimeout(() => {
    ScrollTrigger.refresh();
  }, delayMs);
  return () => window.clearTimeout(timer);
}
