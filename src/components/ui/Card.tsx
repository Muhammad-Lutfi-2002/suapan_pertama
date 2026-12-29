import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export type CardTone = 'surface' | 'canvas' | 'tint' | 'burgundy' | 'rose';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const TONES: Record<CardTone, string> = {
  surface: 'bg-white border-line text-ink',
  canvas: 'bg-canvas border-line text-ink',
  tint: 'bg-tint-soft border-line text-ink',
  burgundy: 'bg-primary border-primary text-white',
  rose: 'bg-rose-soft border-rose/40 text-ink',
};

const PADDING: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 md:p-6',
  lg: 'p-6 md:p-8',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  padding?: CardPadding;
  interactive?: boolean;
}

export function Card({
  tone = 'surface',
  padding = 'md',
  interactive = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border shadow-card',
        TONES[tone],
        PADDING[padding],
        interactive &&
          'transition-[transform,box-shadow,border-color] duration-200 ease-out-soft hover:-translate-y-0.5 hover:shadow-lift focus-within:border-line-strong',
        className
      )}
      {...props}
    />
  );
}
