import { cn } from '../../lib/cn';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

// Cap merek: segel burgundy dengan rantang susun tiga tingkat.
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="24" fill="var(--color-primary)" />
      <path
        d="M17 14.5C17 8.8 31 8.8 31 14.5"
        fill="none"
        stroke="var(--color-terracotta)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="24" cy="16.2" r="2" fill="var(--color-saffron)" />
      <rect x="12.5" y="19" width="23" height="5.2" rx="2.6" fill="var(--color-surface)" />
      <rect x="12.5" y="25.6" width="23" height="5.2" rx="2.6" fill="var(--color-rose)" />
      <rect x="12.5" y="32.2" width="23" height="5.2" rx="2.6" fill="var(--color-surface)" />
    </svg>
  );
}

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5 shrink-0', className)}>
      <BrandMark className={compact ? 'w-8 h-8' : 'w-9 h-9'} />
      <span
        className={cn(
          'font-editorial font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 leading-none',
          compact ? 'text-lg' : 'text-xl'
        )}
      >
        Suapan <span className="text-primary">Pertama</span>
      </span>
    </div>
  );
}
