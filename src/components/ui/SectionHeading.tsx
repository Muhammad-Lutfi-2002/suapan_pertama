import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface SectionHeadingProps {
  kicker?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
}

export function SectionHeading({
  kicker,
  title,
  description,
  action,
  align = 'left',
  as: Heading = 'h2',
  id,
  className,
}: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        centered && 'sm:flex-col sm:items-center sm:text-center',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {kicker && (
          <p
            className={cn(
              'flex items-center gap-2 text-kicker font-bold uppercase text-terracotta',
              centered && 'justify-center'
            )}
          >
            <span aria-hidden="true" className="h-px w-5 bg-terracotta" />
            {kicker}
          </p>
        )}
        <Heading
          id={id}
          className="mt-2 font-editorial text-heading font-semibold text-ink text-balance"
        >
          {title}
        </Heading>
        <span
          aria-hidden="true"
          className={cn('mt-3 block h-[3px] w-9 rounded-pill bg-terracotta', centered && 'mx-auto')}
        />
        {description && (
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
