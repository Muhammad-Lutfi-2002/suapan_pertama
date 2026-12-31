import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  itemLabel?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  itemLabel,
  size = 'md',
  disabled = false,
  className,
}: QuantityStepperProps) {
  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && value < max;
  const suffix = itemLabel ? ` ${itemLabel}` : '';
  // Varian kecil tetap memiliki area sentuh 44px lewat elemen semu.
  const buttonSize =
    size === 'sm'
      ? 'relative h-9 w-9 after:absolute after:-inset-1 after:content-[""]'
      : 'h-11 w-11';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <div
      role="group"
      aria-label={itemLabel ? `Jumlah ${itemLabel}` : 'Jumlah'}
      className={cn(
        'inline-flex shrink-0 items-center rounded-pill border border-line bg-surface p-0.5 shadow-xs',
        disabled && 'opacity-60',
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={!canDecrease}
        aria-label={`Kurangi${suffix}`}
        className={cn(
          buttonSize,
          'inline-flex items-center justify-center rounded-pill text-primary transition-colors duration-150 hover:bg-primary-soft active:bg-primary-soft active:scale-95 disabled:pointer-events-none disabled:text-muted/50'
        )}
      >
        <Minus className={iconSize} aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className={cn(
          'min-w-7 select-none text-center font-bold tabular-nums text-ink',
          size === 'sm' ? 'px-0.5 text-xs' : 'px-1 text-sm'
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={!canIncrease}
        aria-label={`Tambah${suffix}`}
        className={cn(
          buttonSize,
          'inline-flex items-center justify-center rounded-pill text-primary transition-colors duration-150 hover:bg-primary-soft active:bg-primary-soft active:scale-95 disabled:pointer-events-none disabled:text-muted/50'
        )}
      >
        <Plus className={iconSize} aria-hidden="true" />
      </button>
    </div>
  );
}
