import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';
import type { DeliveryMethodCode, OrderStatus } from '../../types';
import { ORDER_STATUS_META } from '../../utils/format';
import { getOrderFlowSteps, ORDER_STEP_INDEX } from '../../utils/orders';
import { EASE_SOFT } from '../../lib/motion';
import { cn } from '../../lib/cn';

interface OrderProgressProps {
  status: OrderStatus;
  serviceType: DeliveryMethodCode;
  /** Sembunyikan judul & deskripsi saat status sudah ditampilkan di kartu lain. */
  compact?: boolean;
  /** false = tanpa kartu pembungkus, untuk ditanam di kartu lain. */
  framed?: boolean;
}

export function OrderProgress({
  status,
  serviceType,
  compact = false,
  framed = true,
}: OrderProgressProps) {
  const reduce = useReducedMotion();
  const meta = ORDER_STATUS_META[status];
  const current = ORDER_STEP_INDEX[status];
  const steps = getOrderFlowSteps(serviceType);

  if (current === undefined) {
    return (
      <div className={cn(framed && 'rounded-xl border border-line bg-surface p-4 sm:p-5')}>
        <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brick" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-ink">{meta.label}.</strong> {meta.description}
          </span>
        </p>
      </div>
    );
  }

  const finished = status === 'SELESAI';

  return (
    <section
      aria-label="Progres pesanan"
      className={cn(framed && 'rounded-xl border border-line bg-surface p-4 sm:p-5')}
    >
      {!compact && (
        <div className="mb-4">
          <h2 className="font-editorial text-2xl font-medium text-primary">{meta.label}</h2>
          <p className="mt-1 text-sm text-muted">{meta.description}</p>
        </div>
      )}
      <ol className={cn('grid grid-cols-5 gap-1', compact && 'px-0.5')}>
        {steps.map((step, i) => {
          const done = finished || i < current;
          const active = !finished && i === current;
          const leftFilled = i > 0 && (done || active);
          const rightFilled = i < steps.length - 1 && done;
          return (
            <li
              key={step.key}
              aria-current={active ? 'step' : undefined}
              className="flex flex-col items-center gap-1.5 text-center"
            >
              <span className="flex w-full items-center" aria-hidden="true">
                <span
                  className={cn(
                    'relative h-1 flex-1 overflow-hidden rounded-full',
                    i === 0 ? 'opacity-0' : 'bg-line'
                  )}
                >
                  {i > 0 && (
                    <motion.span
                      className="absolute inset-0 origin-left rounded-full bg-leaf"
                      initial={false}
                      animate={{ scaleX: leftFilled ? 1 : 0 }}
                      transition={{ duration: reduce ? 0 : 0.45, ease: EASE_SOFT }}
                    />
                  )}
                </span>

                <span
                  className={cn(
                    'relative grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-colors',
                    done
                      ? 'bg-leaf text-white'
                      : active
                        ? 'bg-terracotta text-white ring-4 ring-terracotta-soft'
                        : 'bg-tint text-muted'
                  )}
                >
                  {active && !reduce && (
                    <motion.span
                      className="absolute inset-0 rounded-full bg-terracotta"
                      animate={{ scale: [1, 1.9], opacity: [0.32, 0] }}
                      transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut' }}
                    />
                  )}
                  {done ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="relative h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3.4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <motion.path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        initial={reduce ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.35, ease: EASE_SOFT }}
                      />
                    </svg>
                  ) : (
                    <span className="relative tabular-nums">{i + 1}</span>
                  )}
                </span>

                <span
                  className={cn(
                    'relative h-1 flex-1 overflow-hidden rounded-full',
                    i === steps.length - 1 ? 'opacity-0' : 'bg-line'
                  )}
                >
                  {i < steps.length - 1 && (
                    <motion.span
                      className="absolute inset-0 origin-left rounded-full bg-leaf"
                      initial={false}
                      animate={{ scaleX: rightFilled ? 1 : 0 }}
                      transition={{ duration: reduce ? 0 : 0.45, ease: EASE_SOFT }}
                    />
                  )}
                </span>
              </span>
              <span
                className={cn(
                  'text-[11px] leading-tight sm:text-xs',
                  done || active ? 'font-semibold text-ink' : 'text-muted'
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
