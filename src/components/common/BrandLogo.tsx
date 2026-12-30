import { cn } from '../../lib/cn';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

// Lambang merek: mangkuk dan sendok dengan satu suapan pertama.
export function BrandMark({ className }: { className?: string }) {
  return (
    <img
      src="/images/logo-mark.png"
      alt=""
      width={256}
      height={256}
      draggable={false}
      className={cn('shrink-0 select-none object-contain', className)}
    />
  );
}

// Gembok merek lengkap (lambang + nama bertumpuk) untuk bidang yang lapang.
export function BrandLockup({ className }: { className?: string }) {
  return (
    <img
      src="/images/logo-lockup.png"
      alt="Suapan Pertama"
      width={720}
      height={774}
      draggable={false}
      className={cn('select-none object-contain', className)}
    />
  );
}

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex shrink-0 select-none items-center', compact ? 'gap-2' : 'gap-2.5', className)}>
      <BrandMark className={compact ? 'h-8 w-8' : 'h-10 w-10'} />
      <span
        className={cn(
          'flex flex-col font-sans font-semibold uppercase leading-none tracking-[0.2em] text-primary',
          compact ? 'text-[10px]' : 'text-[11px]'
        )}
      >
        <span>Suapan</span>
        <span className="mt-[0.3em]">Pertama</span>
      </span>
    </span>
  );
}
