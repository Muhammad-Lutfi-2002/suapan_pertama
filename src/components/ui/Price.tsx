import { formatRupiah } from '../../utils/format';
import { cn } from '../../lib/cn';

const SIZES = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
  xl: 'text-2xl',
} as const;

const TONES = {
  default: 'text-ink',
  inverse: 'text-white',
  accent: 'text-primary',
  muted: 'text-muted',
} as const;

export interface PriceProps {
  amount: number;
  originalAmount?: number;
  size?: keyof typeof SIZES;
  tone?: keyof typeof TONES;
  className?: string;
}

// Harga selalu memakai angka tabular agar kolom harga sejajar antar kartu.
export function Price({
  amount,
  originalAmount,
  size = 'md',
  tone = 'default',
  className,
}: PriceProps) {
  const hasDiscount = typeof originalAmount === 'number' && originalAmount > amount;
  return (
    <span className={cn('flex flex-col leading-none', className)}>
      {hasDiscount && (
        <span className="mb-1 text-xs font-medium tabular-nums text-muted line-through">
          {formatRupiah(originalAmount)}
        </span>
      )}
      <span className={cn('font-extrabold tracking-tight tabular-nums', SIZES[size], TONES[tone])}>
        {formatRupiah(amount)}
      </span>
    </span>
  );
}
