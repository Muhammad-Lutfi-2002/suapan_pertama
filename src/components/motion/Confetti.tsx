import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/cn';

const PALETTE = [
  'var(--color-primary)',
  'var(--color-terracotta)',
  'var(--color-saffron)',
  'var(--color-leaf)',
  'var(--color-rose)',
];

interface ConfettiProps {
  count?: number;
  className?: string;
}

/** Ringan dan dekoratif: hanya partikel CSS, tanpa canvas, berhenti sendiri. */
export function Confetti({ count = 26, className }: ConfettiProps) {
  const reduce = useReducedMotion();

  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const rand = (salt: number) => {
          const value = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
          return value - Math.floor(value);
        };
        return {
          id: i,
          left: 6 + rand(1) * 88,
          delay: rand(2) * 0.35,
          duration: 1.7 + rand(3) * 1.15,
          drift: (rand(4) - 0.5) * 150,
          spin: (rand(5) - 0.5) * 560,
          size: 5 + rand(6) * 5,
          round: rand(7) > 0.62,
          color: PALETTE[i % PALETTE.length],
        };
      }),
    [count]
  );

  if (reduce) return null;

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      {pieces.map((piece) => (
        <motion.span
          key={piece.id}
          className="absolute top-0 block"
          style={{
            left: `${piece.left}%`,
            width: piece.size,
            height: piece.round ? piece.size : piece.size * 1.9,
            borderRadius: piece.round ? '999px' : '1px',
            backgroundColor: piece.color,
          }}
          initial={{ y: '-12vh', x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: '108vh',
            x: [0, piece.drift * 0.45, piece.drift],
            rotate: piece.spin,
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: [0.18, 0.62, 0.42, 1],
            opacity: { duration: piece.duration, delay: piece.delay, times: [0, 0.08, 0.72, 1] },
          }}
        />
      ))}
    </div>
  );
}
