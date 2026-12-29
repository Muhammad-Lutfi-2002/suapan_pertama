export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 250 250"
        className={compact ? 'w-8 h-8 shrink-0' : 'w-9 h-9 shrink-0'}
        aria-hidden="true"
      >
        <g
          fill="none"
          stroke="#D9798B"
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M42 132 Q125 45 208 132" />
          <path d="M56 126 V208 Q125 246 194 208 V126" />
          <path d="M92 151 V207" />
          <path d="M158 151 V207" />
          <path d="M125 144 V211" />
          <path d="M111 144 Q111 166 125 166 Q139 166 139 144" />
          <path
            d="M125 36 C105 12 78 31 90 52 C101 68 125 79 125 79 C125 79 149 68 160 52 C172 31 145 12 125 36Z"
            fill="#F5C5CD"
            stroke="#D9798B"
            strokeWidth="9"
          />
        </g>
      </svg>
      <span className="font-editorial text-xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0">
        Suapan Pertama
      </span>
    </div>
  );
}
