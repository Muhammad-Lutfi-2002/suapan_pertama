import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 inset-x-3 md:top-auto md:bottom-6 md:left-auto md:right-4 md:w-full z-50 flex flex-col gap-2 max-w-sm mx-auto pointer-events-none px-2 md:px-0"
    >
      {toasts.map((t) => {
        const styles = {
          success: 'bg-white border-[#4F6B45] text-ink',
          error: 'bg-white border-[#C0504D] text-ink',
          warning: 'bg-canvas border-[#D9A441] text-ink',
          info: 'bg-white border-primary text-ink',
        }[t.type];

        const Icon = {
          success: CheckCircle2,
          error: XCircle,
          warning: AlertTriangle,
          info: Info,
        }[t.type];

        const iconColor = {
          success: 'text-[#4F6B45]',
          error: 'text-[#C0504D]',
          warning: 'text-[#D9A441]',
          info: 'text-primary',
        }[t.type];

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg transition ${styles}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <p className="text-sm font-medium flex-1 leading-snug">{t.message}</p>
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="Tutup notifikasi"
              className="text-muted hover:text-ink p-0.5 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
