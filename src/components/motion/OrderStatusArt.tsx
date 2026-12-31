import type { ComponentType } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  BadgeCheck,
  Bike,
  ClipboardCheck,
  CookingPot,
  PackageCheck,
  PackageX,
  PartyPopper,
  QrCode,
  TimerOff,
} from 'lucide-react';
import { ORDER_STATUS_META } from '../../utils/format';
import type { OrderStatus } from '../../types';
import { cn } from '../../lib/cn';

type ArtSize = 'sm' | 'md' | 'lg';
type ArtMotion = 'pulse' | 'pop' | 'cook' | 'bob' | 'ride' | 'still';

interface ArtSpec {
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  wrap: string;
  ring: string;
  motion: ArtMotion;
}

const ART: Record<OrderStatus, ArtSpec> = {
  MENUNGGU_PEMBAYARAN: {
    Icon: QrCode,
    wrap: 'bg-saffron-soft text-saffron-strong',
    ring: 'border-saffron/45',
    motion: 'pulse',
  },
  PEMBAYARAN_BERHASIL: {
    Icon: BadgeCheck,
    wrap: 'bg-leaf-soft text-leaf-strong',
    ring: 'border-leaf/35',
    motion: 'pop',
  },
  DIKONFIRMASI: {
    Icon: ClipboardCheck,
    wrap: 'bg-primary-soft text-primary',
    ring: 'border-primary/25',
    motion: 'pop',
  },
  DIPROSES: {
    Icon: CookingPot,
    wrap: 'bg-terracotta-soft text-terracotta-hover',
    ring: 'border-terracotta/35',
    motion: 'cook',
  },
  SIAP_DIAMBIL: {
    Icon: PackageCheck,
    wrap: 'bg-leaf-soft text-leaf-strong',
    ring: 'border-leaf/35',
    motion: 'bob',
  },
  DIKIRIM: {
    Icon: Bike,
    wrap: 'bg-primary-soft text-primary',
    ring: 'border-primary/25',
    motion: 'ride',
  },
  SELESAI: {
    Icon: PartyPopper,
    wrap: 'bg-leaf text-white',
    ring: 'border-leaf/40',
    motion: 'pop',
  },
  DIBATALKAN: {
    Icon: PackageX,
    wrap: 'bg-brick-soft text-brick',
    ring: 'border-brick/30',
    motion: 'still',
  },
  KEDALUWARSA: {
    Icon: TimerOff,
    wrap: 'bg-tint text-muted',
    ring: 'border-line-strong',
    motion: 'still',
  },
  TIDAK_DIAMBIL: {
    Icon: PackageX,
    wrap: 'bg-brick-soft text-brick',
    ring: 'border-brick/30',
    motion: 'still',
  },
};

const SIZES: Record<ArtSize, { box: string; icon: string; steam: boolean }> = {
  sm: { box: 'h-12 w-12', icon: 'h-5 w-5', steam: false },
  md: { box: 'h-16 w-16 sm:h-20 sm:w-20', icon: 'h-7 w-7 sm:h-8 sm:w-8', steam: true },
  lg: { box: 'h-24 w-24 sm:h-28 sm:w-28', icon: 'h-11 w-11 sm:h-12 sm:w-12', steam: true },
};

interface OrderStatusArtProps {
  status: OrderStatus;
  size?: ArtSize;
  /** When false the illustration is static (used when motion is decorative-only). */
  play?: boolean;
  className?: string;
}

export function OrderStatusArt({ status, size = 'md', play = true, className }: OrderStatusArtProps) {
  const reduce = useReducedMotion();
  const live = play && !reduce;
  const spec = ART[status];
  const dims = SIZES[size];
  const Icon = spec.Icon;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-grid shrink-0 place-items-center rounded-full border-2',
        dims.box,
        spec.wrap,
        spec.ring,
        className
      )}
      data-status={status}
      title={ORDER_STATUS_META[status].label}
    >
      {live && spec.motion === 'pulse' && (
        <motion.span
          className={cn('absolute inset-0 rounded-full border-2', spec.ring)}
          initial={{ scale: 1, opacity: 0.7 }}
          animate={{ scale: 1.4, opacity: 0 }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeOut' }}
        />
      )}

      {live && spec.motion === 'cook' && dims.steam && (
        <>
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute top-[14%] h-3 w-[3px] rounded-full bg-terracotta/55"
              style={{ left: `${36 + i * 12}%` }}
              animate={{ y: [-1, -8], opacity: [0, 0.85, 0] }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                delay: i * 0.28,
                ease: 'easeOut',
              }}
            />
          ))}
        </>
      )}

      {live && spec.motion === 'ride' && (
        <>
          <motion.span
            className="absolute left-[8%] top-[52%] h-[3px] w-3 rounded-full bg-current opacity-40"
            animate={{ x: [5, 0, 5], opacity: [0.1, 0.55, 0.1] }}
            transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.span
            className="absolute left-[14%] top-[68%] h-[3px] w-2 rounded-full bg-current opacity-30"
            animate={{ x: [3, -1, 3], opacity: [0.08, 0.4, 0.08] }}
            transition={{ duration: 1.3, repeat: Infinity, delay: 0.15, ease: 'easeInOut' }}
          />
        </>
      )}

      <motion.span
        className="relative inline-grid place-items-center"
        initial={live ? { scale: 0.55, opacity: 0 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      >
        <motion.span
          className="inline-grid place-items-center"
          animate={
            live && spec.motion === 'ride'
              ? { x: [0, -2, 2, 0] }
              : live && spec.motion === 'bob'
                ? { y: [0, -3, 0] }
                : undefined
          }
          transition={
            live
              ? { duration: spec.motion === 'ride' ? 1.5 : 1.9, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        >
          <Icon className={dims.icon} strokeWidth={1.6} />
        </motion.span>
      </motion.span>
    </span>
  );
}
