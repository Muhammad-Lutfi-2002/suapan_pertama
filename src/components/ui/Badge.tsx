import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'terracotta'
  | 'rose'
  | 'leaf'
  | 'saffron'
  | 'brick'
  | 'info';

const SOFT: Record<BadgeTone, string> = {
  neutral: 'bg-tint text-ink',
  primary: 'bg-primary-soft text-primary',
  terracotta: 'bg-terracotta-soft text-terracotta-hover',
  rose: 'bg-rose-soft text-rose-strong',
  leaf: 'bg-leaf-soft text-leaf-strong',
  saffron: 'bg-saffron-soft text-saffron-strong',
  brick: 'bg-brick-soft text-brick',
  info: 'bg-info-soft text-info',
};

const SOLID: Record<BadgeTone, string> = {
  neutral: 'bg-ink text-white',
  primary: 'bg-primary text-white',
  terracotta: 'bg-terracotta text-white',
  rose: 'bg-rose-strong text-white',
  leaf: 'bg-leaf text-white',
  saffron: 'bg-saffron-strong text-white',
  brick: 'bg-brick text-white',
  info: 'bg-info text-white',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  variant?: 'soft' | 'solid';
  size?: 'sm' | 'md';
  dot?: boolean;
  icon?: ReactNode;
}

export function Badge({
  tone = 'neutral',
  variant = 'soft',
  size = 'sm',
  dot = false,
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill font-bold leading-none whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
        variant === 'soft' ? SOFT[tone] : SOLID[tone],
        className
      )}
      {...props}
    >
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />}
      {icon}
      {children}
    </span>
  );
}

export type StampTone = 'primary' | 'terracotta' | 'saffron' | 'ink' | 'rose';

const STAMP_TONES: Record<StampTone, string> = {
  primary: 'bg-primary text-white',
  terracotta: 'bg-terracotta text-white',
  saffron: 'bg-saffron-soft text-saffron-strong ring-1 ring-inset ring-saffron/40',
  ink: 'bg-ink/90 text-white',
  rose: 'bg-rose-soft text-rose-strong ring-1 ring-inset ring-rose/40',
};

// Stempel label menu (Baru, Best Seller, Promo) — ditempel miring di sudut foto.
export function Stamp({
  tone = 'primary',
  className,
  children,
}: {
  tone?: StampTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn('stamp -rotate-2 shadow-sm', STAMP_TONES[tone], className)}>
      {children}
    </span>
  );
}
