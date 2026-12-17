import confetti, { Options } from 'canvas-confetti';

/**
 * Triggers confetti only when the user has not requested reduced motion.
 */
export function triggerConfetti(options: Options): void {
  if (typeof window === 'undefined') return;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;
  confetti(options);
}
