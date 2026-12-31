import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Home, X } from 'lucide-react';
import type { Order, Payment } from '../../types';
import { formatDateTimeID, formatRupiah } from '../../utils/format';
import { EASE_SOFT, SPRING_POP } from '../../lib/motion';
import { AnimatedCheck } from '../motion/AnimatedCheck';
import { Confetti } from '../motion/Confetti';
import { Button } from '../ui/Button';

interface PaymentSuccessProps {
  order: Order;
  payment: Payment;
  onViewOrder: () => void;
  onHome: () => void;
  onDismiss: () => void;
}

function ReceiptRow({ label, children, mono = false }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <dt className="shrink-0 text-xs text-muted">{label}</dt>
      <dd className={`text-right text-sm font-semibold text-ink ${mono ? 'font-mono text-xs' : ''}`}>{children}</dd>
    </div>
  );
}

export function PaymentSuccess({ order, payment, onViewOrder, onHome, onDismiss }: PaymentSuccessProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paidAt = payment.paidAt || new Date().toISOString();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    headingRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onDismiss]);

  const reveal = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 16 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, delay: reduce ? 0 : delay, ease: EASE_SOFT },
  });

  return createPortal(
    <motion.div
      key="payment-success"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.25 }}
      className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-canvas"
    >
      {/* Dekorasi tipis: pita hangat di balik segel, bukan gradasi penuh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-primary-soft/70"
        style={{ clipPath: 'ellipse(85% 100% at 50% 0%)' }}
      />

      <Confetti count={26} className="z-20" />

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup halaman pembayaran berhasil"
        className="fixed right-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-30 grid h-11 w-11 place-items-center rounded-full bg-surface/90 text-muted shadow-sm backdrop-blur transition-colors hover:bg-tint hover:text-ink"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-md flex-col px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(2.5rem+env(safe-area-inset-top))] sm:pt-14">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...SPRING_POP, delay: reduce ? 0 : 0.05 }}
          >
            <AnimatedCheck
              size="lg"
              tone="leaf"
              play={!reduce}
              delay={0.15}
              className="shadow-lift ring-[6px] ring-surface"
              label="Pembayaran berhasil diverifikasi"
            />
          </motion.div>

          <motion.p {...reveal(0.3)} className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta">
            Pembayaran Terverifikasi
          </motion.p>
          <motion.h1
            ref={headingRef}
            id={titleId}
            tabIndex={-1}
            {...reveal(0.36)}
            className="mt-1.5 font-editorial text-[2.35rem] font-semibold leading-[1.05] tracking-tight text-primary outline-none sm:text-[2.75rem]"
          >
            Pembayaran Berhasil!
          </motion.h1>
          <motion.p {...reveal(0.44)} className="mt-4 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-muted">
            Total Dibayar
          </motion.p>
          <motion.p
            {...reveal(0.46)}
            className="mt-0.5 text-4xl font-extrabold tabular-nums tracking-tight text-ink sm:text-[2.75rem]"
          >
            {formatRupiah(payment.amount)}
          </motion.p>
        </div>

        {/* Nota pembayaran dengan sobekan samping dan stempel LUNAS */}
        <motion.section
          {...reveal(0.56)}
          aria-label="Rincian pembayaran"
          className="relative mt-7 rounded-2xl border border-line bg-surface p-5 shadow-card"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-terracotta">Bukti Pembayaran</p>
              <p className="mt-0.5 font-editorial text-xl font-medium text-primary">Suapan Pertama</p>
            </div>
            <motion.span
              initial={reduce ? false : { scale: 1.4, opacity: 0, rotate: -2 }}
              animate={{ scale: 1, opacity: 1, rotate: -8 }}
              transition={{ ...SPRING_POP, delay: reduce ? 0 : 1 }}
              className="inline-flex shrink-0 items-center rounded-lg border-2 border-leaf/70 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-leaf-strong"
            >
              Lunas
            </motion.span>
          </div>

          <div className="relative my-4" aria-hidden="true">
            <div className="border-t border-dashed border-line-strong" />
            <span className="absolute -left-[1.9rem] top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-canvas" />
            <span className="absolute -right-[1.9rem] top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-canvas" />
          </div>

          <dl className="divide-y divide-line/70">
            <ReceiptRow label="Nomor Pesanan">
              <span className="font-mono">{order.orderNumber}</span>
            </ReceiptRow>
            <ReceiptRow label="Metode Pembayaran">{payment.channel}</ReceiptRow>
            <ReceiptRow label="Waktu Pembayaran">{formatDateTimeID(paidAt)}</ReceiptRow>
            <ReceiptRow label="Referensi" mono>
              {payment.providerRef}
            </ReceiptRow>
          </dl>
        </motion.section>

        <motion.div {...reveal(0.68)} className="mt-5 flex w-full flex-col gap-2.5">
          <Button size="lg" fullWidth onClick={onViewOrder}>
            <span>Lihat Pesanan</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="secondary" size="lg" fullWidth onClick={onHome}>
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Button>
        </motion.div>

        <motion.p {...reveal(0.76)} className="mt-4 text-center text-[11px] leading-relaxed text-muted">
          Pesanan {order.orderNumber} sudah diteruskan ke dapur. Kami akan mengabari setiap perubahan status.
        </motion.p>
      </div>
    </motion.div>,
    document.body
  );
}
