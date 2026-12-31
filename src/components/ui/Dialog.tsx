import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';

export type DialogVariant = 'center' | 'sheet-right' | 'sheet-bottom';
export type DialogSize = 'sm' | 'md' | 'lg';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  variant?: DialogVariant;
  size?: DialogSize;
  showClose?: boolean;
  className?: string;
  bodyClassName?: string;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

const MAX_WIDTH: Record<DialogSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

const CONTAINER: Record<DialogVariant, string> = {
  center: 'fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6',
  'sheet-right': 'fixed inset-0 z-50 flex justify-end',
  'sheet-bottom': 'fixed inset-0 z-50 flex items-end justify-center sm:p-6',
};

const PANEL: Record<DialogVariant, string> = {
  center:
    'relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-overlay sm:rounded-3xl',
  'sheet-right':
    'relative flex h-full w-full max-w-md flex-col overflow-hidden border-l border-line bg-white shadow-overlay',
  'sheet-bottom':
    'relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-overlay',
};

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  variant = 'center',
  size = 'md',
  showClose = true,
  className,
  bodyClassName,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const first = panel.querySelector<HTMLElement>(FOCUSABLE);
      (first ?? panel).focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0
      );
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open]);

  if (typeof document === 'undefined') return null;

  const panelMotion =
    variant === 'sheet-right'
      ? {
          initial: { x: '100%' },
          animate: { x: 0 },
          exit: { x: '100%' },
          transition: { type: 'spring' as const, bounce: 0, duration: 0.32 },
        }
      : variant === 'sheet-bottom'
        ? {
            initial: { y: '100%' },
            animate: { y: 0 },
            exit: { y: '100%' },
            transition: { type: 'spring' as const, bounce: 0, duration: 0.34 },
          }
        : {
            initial: { opacity: 0, y: 16, scale: 0.98 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 10, scale: 0.98 },
            transition: { duration: 0.22, ease: 'easeOut' as const },
          };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="dialog-root" className={CONTAINER[variant]}>
          <motion.div
            key="dialog-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
            onClick={() => onCloseRef.current()}
            aria-hidden="true"
          />

          <motion.div
            key="dialog-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            {...panelMotion}
            className={cn(
              PANEL[variant],
              variant !== 'sheet-right' && MAX_WIDTH[size],
              variant === 'sheet-right' && className,
              variant !== 'sheet-right' && className
            )}
            style={{ boxShadow: 'var(--shadow-overlay)' }}
          >
            <div className="flex items-start justify-between gap-4 px-5 pb-4 pt-5 md:px-6 md:pt-6">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="font-editorial text-2xl font-semibold leading-tight text-primary text-balance"
                >
                  {title}
                </h2>
                {description && (
                  <p id={descriptionId} className="mt-1.5 text-sm leading-relaxed text-muted">
                    {description}
                  </p>
                )}
              </div>
              {showClose && (
                <button
                  type="button"
                  onClick={() => onCloseRef.current()}
                  aria-label="Tutup dialog"
                  className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-tint hover:text-ink"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div
              className={cn(
                'flex-1 overflow-y-auto px-5 pb-5 md:px-6 md:pb-6',
                !children && 'hidden',
                bodyClassName
              )}
            >
              {children}
            </div>

            {footer && (
              <div className="flex flex-col-reverse gap-2.5 border-t border-line bg-canvas/70 px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-4 sm:flex-row sm:justify-end sm:pb-4 sm:pt-4 md:px-6">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
