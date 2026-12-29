// Ilustrasi rantang susun: penanda visual masakan rumahan.
export function Rantang({ className = 'w-24 h-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 112" className={className} fill="none" aria-hidden="true">
      <path
        d="M34 26C34 13 62 13 62 26"
        stroke="var(--color-terracotta)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="48" cy="25" r="4" fill="var(--color-saffron)" />
      <rect x="14" y="31" width="68" height="16" rx="8" fill="var(--color-rose)" />
      <rect
        x="14"
        y="31"
        width="68"
        height="16"
        rx="8"
        stroke="var(--color-primary)"
        strokeWidth="3"
      />
      <rect
        x="14"
        y="49"
        width="68"
        height="22"
        rx="9"
        fill="var(--color-surface)"
        stroke="var(--color-primary)"
        strokeWidth="3"
      />
      <rect
        x="14"
        y="73"
        width="68"
        height="22"
        rx="9"
        fill="var(--color-rose-soft)"
        stroke="var(--color-primary)"
        strokeWidth="3"
      />
      <path
        d="M14 43V88M82 43V88"
        stroke="var(--color-primary)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
