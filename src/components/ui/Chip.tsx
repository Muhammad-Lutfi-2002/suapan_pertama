import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: ReactNode;
  count?: number;
}

export function Chip({
  selected = false,
  icon,
  count,
  className,
  children,
  type = 'button',
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-pill border px-4 text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out-soft active:scale-[0.97] sm:h-10',
        selected
          ? 'border-primary bg-primary text-white shadow-sm'
          : 'border-line bg-white text-ink hover:border-primary hover:text-primary active:bg-tint-soft',
        className
      )}
      {...props}
    >
      {icon}
      <span>{children}</span>
      {count !== undefined && (
        <span
          className={cn(
            'text-xs font-bold tabular-nums',
            selected ? 'text-white/80' : 'text-muted'
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

// Rel kategori horizontal di ponsel (scroll-snap, tanpa scrollbar).
export function ChipRail({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'chip-rail no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0',
        className
      )}
      {...props}
    />
  );
}
