import type { ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, ArrowRight, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_STATUS_META } from '../../utils/format';
import { ORDER_STEP_INDEX, relativeTimeID } from '../../utils/orders';
import type { AppNotification, NotificationTone } from '../../types/notification';
import { EASE_SOFT, SPRING_SHEET } from '../../lib/motion';
import { cn } from '../../lib/cn';

const TONE_STYLES: Record<
  NotificationTone,
  { Icon: ComponentType<{ className?: string }>; wrap: string; ring: string; bar: string }
> = {
  success: {
    Icon: CheckCircle2,
    wrap: 'bg-leaf-soft text-leaf-strong',
    ring: 'ring-leaf/50',
    bar: 'bg-leaf',
  },
  error: {
    Icon: XCircle,
    wrap: 'bg-error-soft text-brick',
    ring: 'ring-brick/40',
    bar: 'bg-brick',
  },
  warning: {
    Icon: AlertTriangle,
    wrap: 'bg-saffron-soft text-saffron-strong',
    ring: 'ring-saffron/50',
    bar: 'bg-saffron',
  },
  info: {
    Icon: Info,
    wrap: 'bg-primary-soft text-primary',
    ring: 'ring-primary/40',
    bar: 'bg-primary',
  },
};

const SIX_HOURS = 6 * 60 * 60 * 1000;

function useVisibleOrderNotices() {
  const { notifications, markNotificationRead, orders } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Kartu untuk pesanan yang sedang dibuka tidak perlu muncul (halaman sudah menampilkannya).
  const currentOrderId = pathname.match(/^\/(?:orders|payment|order-confirmation)\/([^/]+)/)?.[1];
  // Alur fokus (checkout, pembayaran, konfirmasi) tidak boleh terganggu kabar pesanan lain.
  const focusedFlow = /^\/(?:checkout|payment|order-confirmation)(?:\/|$)/.test(pathname);

  const now = Date.now();
  const visible = focusedFlow
    ? []
    : notifications
        .filter((n) => {
          if (
            n.audience !== 'customer' ||
            n.readAt ||
            !n.orderId ||
            (n.category !== 'order' && n.category !== 'payment') ||
            n.orderId === currentOrderId ||
            now - new Date(n.createdAt).getTime() >= SIX_HOURS
          ) {
            return false;
          }
          // Kabar lama yang statusnya sudah dilampaui tidak boleh tampil sebagai kabar terkini.
          const order = orders.find((o) => o.id === n.orderId);
          return !n.orderStatus || !order || order.status === n.orderStatus;
        })
        .slice(0, 2);

  const handleOpen = (item: AppNotification) => {
    markNotificationRead(item.id);
    if (item.link) navigate(item.link);
  };

  return { visible, orders, handleOpen, markNotificationRead };
}

function OrderNoticeCard({
  item,
  orders,
  reduce,
  onOpen,
  onDismiss,
  className,
}: {
  item: AppNotification;
  orders: ReturnType<typeof useApp>['orders'];
  reduce: boolean | null;
  onOpen: (item: AppNotification) => void;
  onDismiss: (id: string) => void;
  className?: string;
}) {
  const tone = TONE_STYLES[item.tone];
  const order = orders.find((o) => o.id === item.orderId);
  const statusMeta = item.orderStatus ? ORDER_STATUS_META[item.orderStatus] : null;
  const stepIndex = item.orderStatus ? ORDER_STEP_INDEX[item.orderStatus] : undefined;
  const progress = stepIndex === undefined ? null : (stepIndex + 1) / 5;

  return (
    <motion.li
      layout
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
      transition={reduce ? { duration: 0.15 } : SPRING_SHEET}
      className={cn(
        'pointer-events-auto relative overflow-hidden rounded-2xl border border-line bg-surface shadow-lift',
        className
      )}
    >
      <div className="flex items-start gap-3 p-3.5">
        <span
          className={cn(
            'relative mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full',
            tone.wrap
          )}
          aria-hidden="true"
        >
          {!reduce && (
            <motion.span
              className={cn('absolute inset-0 rounded-full ring-2', tone.ring)}
              initial={{ scale: 0.9, opacity: 0.55 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 1.7, repeat: 2, ease: 'easeOut' }}
            />
          )}
          <tone.Icon className="relative h-5 w-5" />
        </span>

        <button
          type="button"
          onClick={() => onOpen(item)}
          className="min-w-0 flex-1 text-left"
          aria-label={`${item.title}. ${item.message} Buka kabar pesanan`}
        >
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
              {statusMeta ? statusMeta.label : item.category === 'payment' ? 'Pembayaran' : 'Pesanan'}
            </span>
            {order && (
              <>
                <span aria-hidden="true" className="text-line-strong">
                  ·
                </span>
                <span className="font-mono text-[10px] font-semibold text-muted">
                  {order.orderNumber}
                </span>
              </>
            )}
          </span>
          <span className="mt-0.5 block text-sm font-bold leading-snug text-ink text-pretty">
            {item.title}
          </span>
          <span className="mt-0.5 line-clamp-1 text-xs leading-relaxed text-muted text-pretty md:line-clamp-2">
            {item.message}
          </span>
          <span className="mt-2 flex items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="text-muted">{relativeTimeID(item.createdAt)}</span>
            <span className="inline-flex items-center gap-0.5 text-primary">
              {item.linkLabel ?? 'Lihat Pesanan'}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label={`Tutup notifikasi: ${item.title}`}
          className="-mr-1 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {progress !== null && (
        <div className="h-1 w-full bg-line/60" aria-hidden="true">
          <motion.span
            className={cn('block h-full origin-left', tone.bar)}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progress }}
            transition={{ duration: reduce ? 0 : 0.5, ease: EASE_SOFT }}
          />
        </div>
      )}
    </motion.li>
  );
}

export function OrderNoticeBanner() {
  const { visible, orders, handleOpen, markNotificationRead } = useVisibleOrderNotices();
  const reduce = useReducedMotion();

  if (visible.length === 0) return null;

  return (
    <ul aria-label="Kabar pesanan terbaru" aria-live="polite" className="max-w-xl space-y-2">
      <AnimatePresence initial={false}>
        {visible.map((item) => (
          <OrderNoticeCard
            key={item.id}
            item={item}
            orders={orders}
            reduce={reduce}
            onOpen={handleOpen}
            onDismiss={markNotificationRead}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
}

export function OrderNoticeStack() {
  const { pathname } = useLocation();
  const { visible, orders, handleOpen, markNotificationRead } = useVisibleOrderNotices();
  const reduce = useReducedMotion();

  if (typeof document === 'undefined') return null;
  // Di keranjang, kabar tampil sebagai banner di dalam halaman agar tidak menutupi tombol Checkout.
  if (/^\/cart\/?$/.test(pathname)) return null;

  return createPortal(
    <ul
      aria-label="Kabar pesanan terbaru"
      aria-live="polite"
      className="order-notice-stack pointer-events-none fixed inset-x-3 z-[55] flex flex-col gap-2 md:inset-x-auto md:bottom-6 md:right-6 md:w-[21.5rem]"
    >
      <AnimatePresence initial={false}>
        {visible.map((item, index) => (
          <OrderNoticeCard
            key={item.id}
            item={item}
            orders={orders}
            reduce={reduce}
            onOpen={handleOpen}
            onDismiss={markNotificationRead}
            // Di ponsel hanya kabar terbaru yang tampil agar tidak menutupi layar.
            className={index > 0 ? 'hidden md:block' : undefined}
          />
        ))}
      </AnimatePresence>
    </ul>,
    document.body
  );
}
