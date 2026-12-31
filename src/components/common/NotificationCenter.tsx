import { useEffect, useId, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BellOff,
  CheckCheck,
  ChevronRight,
  CreditCard,
  Info,
  Lock,
  Package,
  Trash2,
  UserRound,
  Wrench,
  X,
  XCircle,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  AppNotification,
  NotificationAudience,
  NotificationCategory,
  NotificationTone,
} from '../../types/notification';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
  audience: NotificationAudience;
}

const TONE_STYLES: Record<NotificationTone, { Icon: ComponentType<{ className?: string }>; wrap: string }> = {
  success: { Icon: CheckCircle2, wrap: 'bg-leaf-soft text-leaf-strong' },
  error: { Icon: XCircle, wrap: 'bg-error-soft text-brick' },
  warning: { Icon: AlertTriangle, wrap: 'bg-saffron-soft text-saffron-strong' },
  info: { Icon: Info, wrap: 'bg-primary-soft text-primary' },
};

const CATEGORY_META: Record<NotificationCategory, { label: string; Icon: ComponentType<{ className?: string }> }> = {
  order: { label: 'Pesanan', Icon: Package },
  payment: { label: 'Pembayaran', Icon: CreditCard },
  account: { label: 'Akun', Icon: UserRound },
  promo: { label: 'Promo', Icon: Info },
  system: { label: 'Sistem', Icon: Wrench },
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(0, Math.floor(diff / 60000));
  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Kemarin';
  if (days < 7) return `${days} hari lalu`;
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const onChange = () => setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

export function NotificationCenter({ open, onClose, audience }: NotificationCenterProps) {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
    pushPermission,
    pushEnabled,
    enablePushNotifications,
    disablePushNotifications,
  } = useApp();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const titleId = useId();
  const [filter, setFilter] = useState<'all' | NotificationCategory>('all');
  const [requesting, setRequesting] = useState(false);

  const scoped = useMemo(
    () => notifications.filter((n) => n.audience === audience),
    [notifications, audience]
  );
  const unreadCount = scoped.filter((n) => !n.readAt).length;
  const readCount = scoped.length - unreadCount;

  const filters = useMemo(() => {
    const base: { value: 'all' | NotificationCategory; label: string }[] = [
      { value: 'all', label: 'Semua' },
    ];
    const order: NotificationCategory[] =
      audience === 'admin' ? ['order', 'payment', 'system', 'account'] : ['order', 'payment', 'account', 'promo'];
    for (const cat of order) {
      if (scoped.some((n) => n.category === cat)) {
        base.push({ value: cat, label: CATEGORY_META[cat].label });
      }
    }
    return base;
  }, [audience, scoped]);

  const visible = useMemo(
    () => (filter === 'all' ? scoped : scoped.filter((n) => n.category === filter)),
    [filter, scoped]
  );

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleOpenNotification = (item: AppNotification) => {
    if (!item.readAt) markNotificationRead(item.id);
    if (item.link) {
      onClose();
      navigate(item.link);
    }
  };

  const handleEnablePush = async () => {
    setRequesting(true);
    await enablePushNotifications();
    setRequesting(false);
  };

  if (typeof document === 'undefined') return null;

  const sheetMotion = isDesktop
    ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } }
    : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="notification-center"
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-stretch sm:justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            {...sheetMotion}
            transition={{ type: 'spring', bounce: 0, duration: 0.34 }}
            className="relative flex h-[min(88dvh,44rem)] w-full flex-col overflow-hidden rounded-t-3xl bg-surface shadow-overlay sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-3xl"
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-line-strong sm:hidden" aria-hidden="true" />

            <header className="flex items-start justify-between gap-3 px-5 pb-3 pt-3 sm:pt-5">
              <div className="min-w-0">
                <h2 id={titleId} className="font-editorial text-2xl font-semibold leading-tight text-primary">
                  Notifikasi
                </h2>
                <p className="mt-0.5 text-sm text-muted">
                  {unreadCount > 0 ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead(audience)}
                  disabled={unreadCount === 0}
                  aria-label="Tandai semua notifikasi sebagai dibaca"
                  title="Tandai semua dibaca"
                  className="grid h-11 w-11 place-items-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink disabled:pointer-events-none disabled:opacity-40"
                >
                  <CheckCheck className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pusat notifikasi"
                  className="grid h-11 w-11 place-items-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </header>

            {pushPermission !== 'unsupported' && (
              <div className="mx-5 mb-3 shrink-0 rounded-2xl border border-line bg-canvas px-4 py-3">
                {pushPermission === 'denied' ? (
                  <p className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      Notifikasi browser diblokir. Izinkan lewat pengaturan situs di browser Anda; notifikasi tetap
                      tersedia di pusat ini.
                    </span>
                  </p>
                ) : pushPermission === 'granted' && pushEnabled ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold leading-snug text-ink">
                      Notifikasi browser aktif untuk kabar pesanan penting.
                    </p>
                    <Button variant="ghost" size="sm" onClick={disablePushNotifications}>
                      Matikan
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="min-w-0 flex-1 text-xs leading-relaxed text-muted">
                      Aktifkan notifikasi browser agar kabar pesanan tetap muncul saat tab ini tidak dibuka.
                    </p>
                    <Button
                      variant="soft"
                      size="sm"
                      loading={requesting}
                      onClick={handleEnablePush}
                    >
                      Aktifkan
                    </Button>
                  </div>
                )}
              </div>
            )}

            {filters.length > 1 && (
              <div
                role="tablist"
                aria-label="Filter kategori notifikasi"
                className="chip-rail mb-1 flex shrink-0 gap-2 overflow-x-auto px-5 pb-3"
              >
                {filters.map((f) => {
                  const active = filter === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(f.value)}
                      className={cn(
                        'inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors',
                        active
                          ? 'border-primary bg-primary text-white'
                          : 'border-line bg-surface text-ink hover:border-primary hover:text-primary'
                      )}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-3 sm:px-4">
              {visible.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-primary-soft text-primary">
                    <BellOff className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-base font-bold text-ink">Belum ada notifikasi</p>
                  <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted">
                    Kabar pesanan, pembayaran, dan akun Anda akan muncul di sini.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  <AnimatePresence initial={false}>
                    {visible.map((item) => {
                      const tone = TONE_STYLES[item.tone];
                      const CategoryIcon = CATEGORY_META[item.category].Icon;
                      const unread = !item.readAt;
                      return (
                        <motion.li
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <button
                            type="button"
                            onClick={() => handleOpenNotification(item)}
                            className={cn(
                              'flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-left transition-colors',
                              unread
                                ? 'border-line bg-canvas hover:border-primary/40'
                                : 'border-transparent bg-transparent hover:bg-canvas'
                            )}
                          >
                            <span
                              className={cn(
                                'mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full',
                                tone.wrap
                              )}
                              aria-hidden="true"
                            >
                              <tone.Icon className="h-[18px] w-[18px]" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-start justify-between gap-2">
                                <span
                                  className={cn(
                                    'text-sm leading-snug text-pretty',
                                    unread ? 'font-bold text-ink' : 'font-semibold text-muted'
                                  )}
                                >
                                  {item.title}
                                </span>
                                {unread && (
                                  <span
                                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-terracotta"
                                    aria-label="Belum dibaca"
                                  />
                                )}
                              </span>
                              <span className="mt-0.5 block text-[13px] leading-relaxed text-muted text-pretty">
                                {item.message}
                              </span>
                              <span className="mt-1.5 flex items-center gap-2 text-[11px] font-semibold text-muted">
                                <span className="inline-flex items-center gap-1">
                                  <CategoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                  {CATEGORY_META[item.category].label}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{timeAgo(item.createdAt)}</span>
                                {item.link && (
                                  <span className="ml-auto inline-flex items-center gap-0.5 text-primary">
                                    {item.linkLabel ?? 'Buka'}
                                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                  </span>
                                )}
                              </span>
                            </span>
                          </button>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {readCount > 0 && (
              <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-line bg-canvas px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 sm:pb-3">
                <span className="text-xs text-muted">
                  {scoped.length} notifikasi tersimpan
                </span>
                <button
                  type="button"
                  onClick={() => clearReadNotifications(audience)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-muted transition-colors hover:bg-tint hover:text-ink"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Hapus yang sudah dibaca
                </button>
              </footer>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
