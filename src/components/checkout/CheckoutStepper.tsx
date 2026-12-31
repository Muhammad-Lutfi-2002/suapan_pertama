import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import { AnimatedCheck } from '../motion/AnimatedCheck';
import { EASE_SOFT, SPRING_POP } from '../../lib/motion';
import { cn } from '../../lib/cn';

export interface CheckoutStepMeta {
  num: number;
  label: string;
  shortLabel: string;
}

interface CheckoutStepperProps {
  steps: readonly CheckoutStepMeta[];
  current: number;
  errorStep?: number | null;
  onSelect: (step: number) => void;
}

export function CheckoutStepper({ steps, current, errorStep = null, onSelect }: CheckoutStepperProps) {
  const reduce = useReducedMotion();
  const activeStep = steps.find((s) => s.num === current) ?? steps[0];

  return (
    <div className="rounded-3xl border border-line bg-surface px-4 py-4 shadow-sm sm:px-6">
      {/* Desktop: stepper penuh dengan garis progres tersambung */}
      <ol className="hidden items-start md:flex">
        {steps.map((s, i) => {
          const done = s.num < current;
          const active = s.num === current;
          const errored = errorStep === s.num;
          return (
            <li key={s.num} className={cn('flex items-start', i < steps.length - 1 && 'flex-1')}>
              <button
                type="button"
                onClick={() => onSelect(s.num)}
                aria-current={active ? 'step' : undefined}
                aria-label={`Langkah ${s.num}: ${s.label}${done ? ', selesai' : ''}${errored ? ', perlu diperbaiki' : ''}`}
                data-state={errored ? 'error' : done ? 'done' : active ? 'active' : 'upcoming'}
                className="group flex shrink-0 flex-col items-center gap-1.5 rounded-2xl px-2 pb-1 pt-0.5"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {done ? (
                    <motion.span
                      key="done"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={SPRING_POP}
                    >
                      <AnimatedCheck size="sm" tone="leaf" className="h-9 w-9" play={!reduce} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key={errored ? 'error' : active ? 'active' : 'upcoming'}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      transition={SPRING_POP}
                      className={cn(
                        'grid h-9 w-9 place-items-center rounded-full text-sm font-bold tabular-nums transition-colors',
                        errored
                          ? 'bg-error-soft text-brick ring-4 ring-brick/15'
                          : active
                            ? 'bg-primary text-white ring-4 ring-primary/15'
                            : 'border border-line-strong bg-surface text-muted group-hover:border-primary group-hover:text-primary'
                      )}
                    >
                      {errored ? (
                        <AlertCircle className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        s.num
                      )}
                    </motion.span>
                  )}
                </AnimatePresence>
                <span
                  className={cn(
                    'whitespace-nowrap text-xs leading-tight transition-colors',
                    errored
                      ? 'font-bold text-brick'
                      : active
                        ? 'font-bold text-ink'
                        : done
                          ? 'font-semibold text-ink/75'
                          : 'font-medium text-muted'
                  )}
                >
                  {s.label}
                </span>
              </button>

              {i < steps.length - 1 && (
                <span className="mt-[19px] h-1 min-w-6 flex-1 overflow-hidden rounded-full bg-line">
                  <motion.span
                    className="block h-full origin-left rounded-full bg-leaf"
                    initial={false}
                    animate={{ scaleX: done ? 1 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: EASE_SOFT }}
                  />
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile: indikator ringkas dengan segmen progres */}
      <div className="md:hidden">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted">
            Langkah <span className="tabular-nums text-ink">{current}</span> dari {steps.length}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={activeStep.num}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_SOFT }}
              className={cn(
                'flex items-center gap-1 text-sm font-bold',
                errorStep === current ? 'text-brick' : 'text-ink'
              )}
            >
              {errorStep === current && <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
              {activeStep.label}
            </motion.p>
          </AnimatePresence>
        </div>

        <div
          role="progressbar"
          aria-label="Kemajuan checkout"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={current}
          className="mt-2 flex gap-1.5"
        >
          {steps.map((s) => {
            const done = s.num < current;
            const reached = s.num <= current;
            const errored = errorStep === s.num;
            return (
              <span
                key={s.num}
                className={cn(
                  'relative h-1.5 flex-1 overflow-hidden rounded-full',
                  errored ? 'bg-brick/25' : 'bg-line'
                )}
              >
                <motion.span
                  className={cn(
                    'absolute inset-0 origin-left rounded-full',
                    errored ? 'bg-brick' : done ? 'bg-leaf' : 'bg-primary'
                  )}
                  initial={false}
                  animate={{ scaleX: reached ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.4, ease: EASE_SOFT }}
                />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
