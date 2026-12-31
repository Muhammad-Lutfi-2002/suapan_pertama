import { motion, useReducedMotion } from 'motion/react';
import { EASE_SOFT } from '../../lib/motion';
import { cn } from '../../lib/cn';

type CheckSize = 'sm' | 'md' | 'lg';
type CheckTone = 'leaf' | 'primary' | 'soft';

const SIZE_CLASSES: Record<CheckSize, { box: string; svg: string; stroke: number }> = {
  sm: { box: 'h-8 w-8', svg: 'h-4 w-4', stroke: 5 },
  md: { box: 'h-12 w-12', svg: 'h-6 w-6', stroke: 4.6 },
  lg: { box: 'h-24 w-24 sm:h-28 sm:w-28', svg: 'h-14 w-14 sm:h-16 sm:w-16', stroke: 3.2 },
};

const TONE_CLASSES: Record<CheckTone, { box: string; halo: string }> = {
  leaf: { box: 'bg-leaf text-white', halo: 'border-leaf' },
  primary: { box: 'bg-primary text-white', halo: 'border-primary' },
  soft: { box: 'bg-leaf-soft text-leaf-strong', halo: 'border-leaf' },
};

interface AnimatedCheckProps {
  size?: CheckSize;
  tone?: CheckTone;
  /** When false the check renders in its final, static state. */
  play?: boolean;
  delay?: number;
  className?: string;
  label?: string;
}

export function AnimatedCheck({
  size = 'md',
  tone = 'leaf',
  play = true,
  delay = 0,
  className,
  label,
}: AnimatedCheckProps) {
  const reduce = useReducedMotion();
  const animated = play && !reduce;
  const dims = SIZE_CLASSES[size];
  const tones = TONE_CLASSES[tone];

  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center rounded-full',
        dims.box,
        tones.box,
        className
      )}
    >
      {animated && size === 'lg' && (
        <motion.span
          aria-hidden="true"
          className={cn('absolute inset-0 rounded-full border', tones.halo)}
          initial={{ scale: 0.9, opacity: 0.5 }}
          animate={{ scale: 1.45, opacity: 0 }}
          transition={{ duration: 1.15, delay: delay + 0.5, ease: EASE_SOFT }}
        />
      )}
      <motion.svg
        viewBox="0 0 52 52"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={dims.svg}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        {size === 'lg' && (
          <motion.circle
            cx="26"
            cy="26"
            r="23"
            strokeWidth={2}
            initial={animated ? { pathLength: 0, opacity: 0.25 } : false}
            animate={{ pathLength: 1, opacity: 0.92 }}
            transition={{ duration: 0.55, delay, ease: EASE_SOFT }}
          />
        )}
        <motion.path
          d="M15 27.2 L22.6 34.8 L37.6 18.4"
          strokeWidth={size === 'lg' ? 3.4 : dims.stroke}
          initial={animated ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{
            duration: animated ? 0.4 : 0,
            delay: animated ? delay + (size === 'lg' ? 0.34 : 0.05) : 0,
            ease: EASE_SOFT,
          }}
        />
      </motion.svg>
    </span>
  );
}
