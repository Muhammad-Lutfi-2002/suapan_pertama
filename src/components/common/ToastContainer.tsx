import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Info, Loader2, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ToastMessage, ToastTone } from '../../types/notification';

const TONE_STYLES: Record<
  ToastTone,
  { Icon: typeof CheckCircle2; iconWrap: string; bar: string; spin?: boolean }
> = {
  success: { Icon: CheckCircle2, iconWrap: 'bg-leaf-soft text-leaf-strong', bar: 'bg-leaf' },
  error: { Icon: XCircle, iconWrap: 'bg-error-soft text-brick', bar: 'bg-brick' },
  warning: { Icon: AlertTriangle, iconWrap: 'bg-saffron-soft text-saffron-strong', bar: 'bg-saffron' },
  info: { Icon: Info, iconWrap: 'bg-primary-soft text-primary', bar: 'bg-primary' },
  loading: { Icon: Loader2, iconWrap: 'bg-primary-soft text-primary', bar: 'bg-primary', spin: true },
};

function ToastItem({
  toast,
  onDismiss,
  onAction,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
  onAction: (toast: ToastMessage) => void;
}) {
  const { Icon, iconWrap, bar, spin } = TONE_STYLES[toast.type];
  const duration = toast.duration ?? 0;

  return (
    <motion.li
      layout
      role={toast.type === 'error' ? 'alert' : 'status'}
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      initial={{ opacity: 0, y: -16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-surface shadow-lg"
    >
      <div className="flex items-start gap-3 p-3.5 pr-1.5">
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconWrap}`}
          aria-hidden="true"
        >
          <Icon className={`h-[18px] w-[18px] ${spin ? 'animate-spin' : ''}`} />
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          {toast.title && (
            <p className="text-sm font-bold leading-snug text-ink text-pretty">{toast.title}</p>
          )}
          <p
            className={`text-sm leading-snug text-muted text-pretty ${toast.title ? 'mt-0.5' : 'font-medium text-ink'}`}
          >
            {toast.message}
          </p>
          {toast.action && (
            <button
              type="button"
              onClick={() => onAction(toast)}
              className="-ml-2 mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-bold text-primary transition-colors hover:bg-primary-soft active:bg-primary-soft"
            >
              <span>{toast.action.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Tutup notifikasi"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {duration > 0 && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-line/50" aria-hidden="true">
          <motion.span
            className={`block h-full origin-left ${bar}`}
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: duration / 1000, ease: 'linear' }}
          />
        </div>
      )}
    </motion.li>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  const navigate = useNavigate();

  const handleAction = (toast: ToastMessage) => {
    dismissToast(toast.id);
    if (toast.action?.to) navigate(toast.action.to);
  };

  return (
    <div
      aria-label="Notifikasi"
      className="pointer-events-none fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] z-[70] mx-auto flex w-full max-w-sm flex-col items-center gap-2 px-3 md:inset-x-auto md:bottom-6 md:right-5 md:top-auto md:mx-0 md:items-end md:px-0"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onDismiss={dismissToast}
            onAction={handleAction}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
