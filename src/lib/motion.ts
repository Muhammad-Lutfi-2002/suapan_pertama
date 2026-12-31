export const EASE_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_SNAP: [number, number, number, number] = [0.2, 0, 0, 1];

export const SPRING_POP = { type: 'spring', stiffness: 420, damping: 26, mass: 0.9 } as const;
export const SPRING_SHEET = { type: 'spring', stiffness: 380, damping: 36 } as const;

export const stepSlide = {
  enter: (direction: number) => ({ opacity: 0, x: direction >= 0 ? 28 : -28 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction >= 0 ? -28 : 28 }),
};

export const fadeSlideUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}
