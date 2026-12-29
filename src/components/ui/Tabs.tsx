import { useId, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/cn';

export interface TabItem {
  value: string;
  label: string;
  count?: number;
}

export interface SegmentedTabsProps {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function SegmentedTabs({
  items,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  className,
}: SegmentedTabsProps) {
  const pillId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % items.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else return;

    event.preventDefault();
    onChange(items[next].value);
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('relative inline-flex items-center gap-1 rounded-pill bg-tint p-1', className)}
    >
      {items.map((item, index) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'relative inline-flex items-center justify-center gap-1.5 rounded-pill font-semibold transition-colors duration-200 ease-out-soft',
              size === 'sm' ? 'h-8 px-3.5 text-xs' : 'h-9 px-4 text-sm',
              active ? 'text-white' : 'text-muted hover:text-ink'
            )}
          >
            {active && (
              <motion.span
                layoutId={pillId}
                aria-hidden="true"
                className="absolute inset-0 rounded-pill bg-primary shadow-sm"
                transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
              />
            )}
            <span className="relative z-10">{item.label}</span>
            {item.count !== undefined && (
              <span
                className={cn(
                  'relative z-10 text-[11px] font-bold tabular-nums',
                  active ? 'text-white/80' : 'text-muted'
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
