import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const TOAST_STYLES = {
  success: { Icon: CheckCircle2, wrap: 'border-leaf/30', iconWrap: 'bg-leaf-soft text-leaf' },
  error: { Icon: XCircle, wrap: 'border-brick/30', iconWrap: 'bg-brick-soft text-brick' },
  warning: {
    Icon: AlertTriangle,
    wrap: 'border-saffron/45',
    iconWrap: 'bg-saffron-soft text-saffron-strong',
  },
  info: { Icon: Info, wrap: 'border-line', iconWrap: 'bg-primary-soft text-primary' },
} as const;

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 top-4 z-50 mx-auto flex max-w-sm flex-col gap-2 px-2 md:inset-x-auto md:bottom-6 md:right-4 md:top-auto md:px-0"
    >
      {toasts.map((t) => {
        const { Icon, wrap, iconWrap } = TOAST_STYLES[t.type];
        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex animate-toast-in items-start gap-3 rounded-2xl border bg-white px-4 py-3.5 shadow-lg ${wrap}`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconWrap}`}
              aria-hidden="true"
            >
              <Icon className="h-4 w-4" />
            </span>
            <p className="flex-1 pt-1 text-sm font-medium leading-snug text-ink">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Tutup notifikasi"
              className="-mr-1 mt-0.5 rounded-full p-1.5 text-muted transition-colors duration-150 hover:bg-tint hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
