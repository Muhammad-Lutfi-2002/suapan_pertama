import { motion, useReducedMotion } from 'motion/react';
import { XCircle } from 'lucide-react';
import type { Order } from '../../types';
import { ORDER_STATUS_META, formatDateTimeID } from '../../utils/format';
import {
  ORDER_STEP_INDEX,
  firstEventReachingStep,
  formatClockID,
  getOrderFlowSteps,
} from '../../utils/orders';
import { EASE_SOFT } from '../../lib/motion';
import { cn } from '../../lib/cn';

interface OrderTimelineProps {
  order: Order;
}

function StepMarker({
  state,
  index,
}: {
  state: 'done' | 'active' | 'upcoming';
  index: number;
}) {
  const reduce = useReducedMotion();
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-colors',
        state === 'done'
          ? 'bg-leaf text-white'
          : state === 'active'
            ? 'bg-terracotta text-white ring-4 ring-terracotta-soft'
            : 'border border-line-strong bg-surface text-muted'
      )}
    >
      {state === 'active' && !reduce && (
        <motion.span
          className="absolute inset-0 rounded-full bg-terracotta"
          animate={{ scale: [1, 1.95], opacity: [0.32, 0] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      {state === 'done' ? (
        <svg
          viewBox="0 0 24 24"
          className="relative h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      ) : (
        <span className="relative tabular-nums">{index + 1}</span>
      )}
    </span>
  );
}

export function OrderTimeline({ order }: OrderTimelineProps) {
  const reduce = useReducedMotion();
  const current = ORDER_STEP_INDEX[order.status];
  const steps = getOrderFlowSteps(order.serviceType);

  // Status gagal tidak punya posisi pada alur normal: tampilkan riwayat kejadian.
  if (current === undefined) {
    return (
      <ol className="space-y-4">
        {[...order.statusHistory].reverse().map((entry, i) => {
          const meta = ORDER_STATUS_META[entry.toStatus];
          const isLatest = i === 0;
          return (
            <li key={entry.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    'mt-1 grid h-4 w-4 place-items-center rounded-full',
                    isLatest ? 'bg-brick text-white' : 'bg-line'
                  )}
                >
                  {isLatest && <XCircle className="h-3 w-3" aria-hidden="true" />}
                </span>
                {i < order.statusHistory.length - 1 && (
                  <span className="my-1 w-px flex-1 bg-line" aria-hidden="true" />
                )}
              </div>
              <div className="pb-2">
                <p className="text-sm font-bold text-ink">{meta.label}</p>
                <p className="text-[11px] text-muted">
                  {formatDateTimeID(entry.createdAt)} · {entry.actorName}
                </p>
                {entry.reason && <p className="mt-0.5 text-xs text-muted">{entry.reason}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  const finished = order.status === 'SELESAI';
  const statusMeta = ORDER_STATUS_META[order.status];

  return (
    <ol aria-label="Tahapan pesanan" className="relative">
      {steps.map((step, i) => {
        const done = finished || i < current;
        const active = !finished && i === current;
        const reached = done || active;
        const event = firstEventReachingStep(order, i);

        return (
          <li key={step.key} className="relative flex gap-3 pb-5 last:pb-0">
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-[13px] top-7 w-0.5 overflow-hidden rounded-full bg-line"
              >
                <motion.span
                  className="block h-full w-full origin-top bg-leaf"
                  initial={false}
                  animate={{ scaleY: done ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.5, ease: EASE_SOFT }}
                />
              </span>
            )}

            <StepMarker state={done ? 'done' : active ? 'active' : 'upcoming'} index={i} />

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p
                  className={cn(
                    'text-sm',
                    reached ? 'font-bold text-ink' : 'font-semibold text-muted'
                  )}
                >
                  {step.label}
                </p>
                {reached && event && (
                  <span className="shrink-0 text-[11px] font-semibold tabular-nums text-muted">
                    {formatClockID(event.createdAt)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                {active ? statusMeta.description : step.hint}
              </p>
              {active && event && (
                <p className="mt-1 text-[11px] font-semibold text-terracotta-hover">
                  Sedang berlangsung · diperbarui {formatDateTimeID(event.createdAt)}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
