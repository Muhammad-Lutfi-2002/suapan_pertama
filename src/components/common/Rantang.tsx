// Ilustrasi rantang susun: penanda visual masakan rumahan.
export function Rantang({ className = 'w-24 h-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 112" className={className} fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M30 24V14a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v10" />
      <path d="M14 26v78M82 26v78" stroke="var(--color-terracotta)" />
      <rect x="20" y="24" width="56" height="10" rx="4" fill="var(--color-tint)" />
      {[36, 60, 84].map((y) => (
        <rect key={y} x="20" y={y} width="56" height="22" rx="6" fill="var(--color-tint-soft)" />
      ))}
    </svg>
  );
}
