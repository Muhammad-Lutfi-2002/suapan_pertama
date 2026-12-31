import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  Home,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  TimerOff,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTimeID, formatRupiah } from '../../utils/format';
import { Button, ButtonLink } from '../../components/ui/Button';
import { AnimatedCheck } from '../../components/motion/AnimatedCheck';
import { PaymentSuccess } from '../../components/payment/PaymentSuccess';
import { StripeCheckoutPanel } from '../../components/payment/StripeCheckoutPanel';
import { EASE_SOFT, SPRING_POP, clamp01 } from '../../lib/motion';
import { cn } from '../../lib/cn';
import type { OrderStatus, Payment } from '../../types';

const PAID_ORDER_STATUSES: OrderStatus[] = [
  'PEMBAYARAN_BERHASIL',
  'DIKONFIRMASI',
  'DIPROSES',
  'SIAP_DIAMBIL',
  'DIKIRIM',
  'SELESAI',
];

function StatePanel({
  tone,
  icon,
  kicker,
  title,
  amount,
  children,
  actions,
  footer,
}: {
  tone: 'neutral' | 'danger' | 'warning' | 'success';
  icon: React.ReactNode;
  kicker: string;
  title: string;
  amount?: number;
  children: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const medallion = {
    neutral: 'bg-tint text-muted border-line-strong',
    danger: 'bg-error-soft text-brick border-brick/25',
    warning: 'bg-saffron-soft text-saffron-strong border-saffron/40',
    success: 'bg-leaf-soft text-leaf-strong border-leaf/30',
  }[tone];

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_SOFT }}
        className="flex flex-col items-center px-5 pb-6 pt-8 text-center sm:px-8"
      >
        <motion.span
          initial={reduce ? false : { scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={SPRING_POP}
          className={cn('grid h-20 w-20 place-items-center rounded-full border-2', medallion)}
          aria-hidden="true"
        >
          {icon}
        </motion.span>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta">{kicker}</p>
        <h1 className="mt-1.5 font-editorial text-[2rem] font-medium leading-tight text-primary sm:text-[2.25rem]">
          {title}
        </h1>
        {typeof amount === 'number' && (
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-ink">{formatRupiah(amount)}</p>
        )}
        <div className="mt-2.5 max-w-sm text-sm leading-relaxed text-muted">{children}</div>

        {actions && <div className="mt-6 flex w-full max-w-sm flex-col gap-2.5">{actions}</div>}
      </motion.div>
      {footer && <div className="border-t border-line bg-canvas/60 px-5 py-4 sm:px-8">{footer}</div>}
    </div>
  );
}

function MethodSwitcher({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const { settings, changePaymentMethod } = useApp();
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {settings.enableQris && (
        <button
          type="button"
          onClick={() => {
            changePaymentMethod(orderId, 'QRIS', 'QRIS Dinamis');
            onDone();
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-primary"
        >
          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
          QRIS Dinamis
        </button>
      )}
      {settings.enableVa &&
        settings.enabledVaBanks.map((bank) => (
          <button
            key={bank}
            type="button"
            onClick={() => {
              changePaymentMethod(orderId, 'VA', `${bank} Virtual Account`);
              onDone();
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-primary"
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            VA {bank}
          </button>
        ))}
      {settings.enableShopeePay && (
        <button
          type="button"
          onClick={() => {
            changePaymentMethod(orderId, 'SHOPEEPAY', 'ShopeePay (Simulasi)');
            onDone();
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-primary"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          ShopeePay
        </button>
      )}
    </div>
  );
}

function SimulationPanel({ orderId }: { orderId: string }) {
  const { simulatePaymentResult } = useApp();
  return (
    <section
      aria-label="Panel simulasi pembayaran"
      className="mt-4 rounded-2xl border border-dashed border-line-strong bg-surface/70 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-ink">Panel Simulasi Pembayaran</p>
        <span className="rounded-full bg-saffron-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-saffron-strong">
          Demo
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">
        Dipakai untuk menguji hasil gateway. Status hanya berubah setelah tombol di bawah ditekan.
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Button variant="primary" size="sm" onClick={() => simulatePaymentResult(orderId, 'BERHASIL')}>
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Bayar Berhasil</span>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => simulatePaymentResult(orderId, 'GAGAL')}
          className="border-brick/40 text-brick hover:border-brick hover:bg-error-soft hover:text-brick"
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
          <span>Gagal</span>
        </Button>
        <Button variant="secondary" size="sm" onClick={() => simulatePaymentResult(orderId, 'KEDALUWARSA')}>
          <Clock className="h-4 w-4" aria-hidden="true" />
          <span>Kedaluwarsa</span>
        </Button>
      </div>
    </section>
  );
}

export function PaymentPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const {
    orders,
    payments,
    settings,
    simulatePaymentResult,
    changePaymentMethod,
    markPaymentCelebrated,
    celebratedPaymentIds,
    reorderToCart,
    showToast,
  } = useApp();

  const targetOrder =
    (orderId ? orders.find((o) => o.id === orderId) : undefined) ||
    orders.find((o) => o.status === 'MENUNGGU_PEMBAYARAN') ||
    orders[0];

  const activePayment: Payment | undefined = useMemo(() => {
    if (!targetOrder) return undefined;
    const candidates = payments.filter((p) => p.orderId === targetOrder.id);
    return candidates.find((p) => p.status !== 'DIBATALKAN') || candidates[0];
  }, [payments, targetOrder]);

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [vaTab, setVaTab] = useState<'atm' | 'mobile'>('mobile');
  const [showMethodSwitcher, setShowMethodSwitcher] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const initialRemainingRef = useRef<{ id: string; seconds: number } | null>(null);
  const expiryTriggeredRef = useRef(false);

  const expiresAt = activePayment?.expiresAt;
  const paymentId = activePayment?.id;

  useEffect(() => {
    if (!expiresAt || !paymentId) return;
    const update = () => {
      const diff = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
      if (!initialRemainingRef.current || initialRemainingRef.current.id !== paymentId) {
        initialRemainingRef.current = { id: paymentId, seconds: diff };
        expiryTriggeredRef.current = false;
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [expiresAt, paymentId]);

  const totalSeconds = useMemo(() => {
    if (!activePayment) return 1;
    const start = new Date(activePayment.createdAt).getTime();
    const end = new Date(activePayment.expiresAt).getTime();
    return Math.max(1, Math.floor((end - start) / 1000));
  }, [activePayment]);

  const orderStatus = targetOrder?.status;
  const isPaid = Boolean(
    activePayment &&
      targetOrder &&
      (activePayment.status === 'BERHASIL' ||
        PAID_ORDER_STATUSES.includes(targetOrder.status))
  );
  const isExpired =
    orderStatus === 'KEDALUWARSA' || activePayment?.status === 'KEDALUWARSA';
  const isCancelled =
    !isPaid && !isExpired && (orderStatus === 'DIBATALKAN' || activePayment?.status === 'DIBATALKAN');
  const isFailed =
    !isPaid && !isExpired && !isCancelled && activePayment?.status === 'GAGAL';
  const isPending = !isPaid && !isExpired && !isCancelled && !isFailed;

  // Kedaluwarsa otomatis hanya untuk pembayaran yang benar-benar sempat berjalan
  // (menghindari mengubah data demo lama yang batas waktunya sudah lewat saat dibuka).
  useEffect(() => {
    if (!targetOrder || !activePayment) return;
    if (secondsLeft > 0 || expiryTriggeredRef.current) return;
    const initial = initialRemainingRef.current;
    if (!initial || initial.id !== activePayment.id || initial.seconds <= 0) return;
    if (activePayment.status !== 'PENDING' || targetOrder.status !== 'MENUNGGU_PEMBAYARAN') return;
    // `secondsLeft` bisa masih 0 pada render pertama sebelum timer berjalan;
    // pastikan jam sungguhan memang sudah melewati batas waktu.
    const liveRemaining = Math.floor(
      (new Date(activePayment.expiresAt).getTime() - Date.now()) / 1000
    );
    if (liveRemaining > 0) return;
    expiryTriggeredRef.current = true;
    simulatePaymentResult(targetOrder.id, 'KEDALUWARSA');
  }, [secondsLeft, activePayment, targetOrder, simulatePaymentResult]);

  // Animasi sukses hanya sekali, setelah pembayaran terverifikasi.
  const qualifiesForCelebration = Boolean(
    isPaid && activePayment && activePayment.method !== 'NONE' && activePayment.amount > 0
  );
  const alreadyCelebrated = paymentId ? celebratedPaymentIds.includes(paymentId) : false;
  const justVerified = qualifiesForCelebration && !alreadyCelebrated;

  useEffect(() => {
    if (!justVerified || !paymentId) return;
    setCelebrating(true);
    markPaymentCelebrated(paymentId);
  }, [justVerified, paymentId, markPaymentCelebrated]);

  if (!targetOrder || !activePayment) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center">
        <h1 className="page-title">Transaksi pembayaran tidak ditemukan</h1>
        <ButtonLink to="/orders" size="lg" className="mt-4">
          Lihat Pesanan Saya
        </ButtonLink>
      </div>
    );
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const remainingFraction = clamp01(secondsLeft / totalSeconds);
  const isUrgent = secondsLeft <= 300 && isPending;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    showToast(`${label} disalin ke clipboard.`, 'info', {
      title: 'Tersalin',
      dedupeKey: `copy-${label}`,
    });
  };

  const handleViewOrder = () => navigate(`/orders/${targetOrder.id}`);
  const handleHome = () => navigate('/');

  // Pengalaman sukses layar penuh — hanya saat pembayaran baru saja terverifikasi.
  if (isPaid && (celebrating || justVerified)) {
    return (
      <PaymentSuccess
        order={targetOrder}
        payment={activePayment}
        onViewOrder={handleViewOrder}
        onHome={handleHome}
        onDismiss={() => setCelebrating(false)}
      />
    );
  }

  const demoNotice = (
    <div className="flex items-start gap-2.5 rounded-xl border border-saffron/40 bg-saffron-soft/80 px-3.5 py-3 text-xs leading-relaxed text-ink">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span>
        <strong>Uji pembayaran</strong> — gunakan <strong>Bayar Online via Stripe</strong> untuk
        transaksi sungguhan (mode uji Stripe) yang diverifikasi server. QRIS, Virtual Account, dan
        ShopeePay di bawah adalah tampilan simulasi.
      </span>
    </div>
  );

  // ---------- TERVERIFIKASI (tampilan tenang saat dibuka ulang) ----------
  if (isPaid) {
    const noPayment = activePayment.method === 'NONE' || activePayment.amount === 0;
    return (
      <div className="min-h-screen bg-canvas py-5 md:py-12">
        <div className="mx-auto max-w-2xl space-y-4 px-4">
          <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
            <div className="flex flex-col items-center gap-3 border-b border-leaf/25 bg-leaf-soft px-5 py-7 text-center sm:flex-row sm:text-left">
              <AnimatedCheck size="md" tone="leaf" play={false} />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-leaf-strong">
                  {noPayment ? 'Tanpa Pembayaran' : 'Pembayaran Terverifikasi'}
                </p>
                <h1 className="mt-0.5 font-editorial text-2xl font-medium text-leaf-strong sm:text-3xl">
                  {noPayment ? 'Pesanan Terkonfirmasi' : 'Pembayaran Berhasil'}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-ink/75">
                  Pesanan {targetOrder.orderNumber} sudah diteruskan ke dapur.
                </p>
              </div>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas p-4">
                <div>
                  <p className="text-xs text-muted">{noPayment ? 'Total Pesanan' : 'Total Dibayar'}</p>
                  <p className="text-2xl font-extrabold tabular-nums text-ink">
                    {formatRupiah(activePayment.amount)}
                  </p>
                </div>
                <span className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink">
                  {activePayment.channel}
                </span>
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Nomor Pesanan</dt>
                  <dd className="font-mono text-xs font-semibold text-ink">{targetOrder.orderNumber}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Waktu Pembayaran</dt>
                  <dd className="font-semibold text-ink">
                    {formatDateTimeID(activePayment.paidAt || activePayment.createdAt)}
                  </dd>
                </div>
              </dl>
              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                <Button size="lg" fullWidth onClick={handleViewOrder} className="sm:flex-1">
                  <span>Lihat Pesanan</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <ButtonLink to="/" variant="secondary" size="lg" fullWidth className="sm:flex-1">
                  <Home className="h-4 w-4" aria-hidden="true" />
                  <span>Kembali ke Beranda</span>
                </ButtonLink>
              </div>
            </div>
          </div>
          <p className="text-center text-xs text-muted">
            Ingin melihat riwayat lengkap?{' '}
            <Link to={`/orders/${targetOrder.id}`} className="font-semibold text-primary hover:underline">
              Buka detail pesanan
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // ---------- KEDALUWARSA ----------
  if (isExpired) {
    return (
      <div className="min-h-screen bg-canvas py-5 md:py-12">
        <div className="mx-auto max-w-2xl space-y-4 px-4">
          {demoNotice}
          <StatePanel
            tone="neutral"
            kicker="Batas Waktu Habis"
            title="Pembayaran Kedaluwarsa"
            amount={activePayment.amount}
            icon={<TimerOff className="h-9 w-9" strokeWidth={1.6} />}
            actions={
              <>
                <Button
                  size="lg"
                  fullWidth
                  onClick={() => {
                    const added = reorderToCart(targetOrder.id);
                    if (added > 0) navigate('/cart');
                  }}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Pesan Lagi</span>
                </Button>
                <ButtonLink to={`/orders/${targetOrder.id}`} variant="secondary" size="lg" fullWidth>
                  <span>Lihat Pesanan</span>
                </ButtonLink>
              </>
            }
            footer={
              <p className="text-center text-xs leading-relaxed text-muted">
                Reservasi stok untuk pesanan{' '}
                <strong className="font-mono text-ink">{targetOrder.orderNumber}</strong> sudah dilepas
                kembali. Pilih menu lalu periksa ketersediaan terbaru.
              </p>
            }
          >
            Pesanan belum dibayar sampai batas waktu berakhir, jadi pesanan otomatis ditutup dan stok
            dikembalikan ke dapur.
          </StatePanel>
          <p className="text-center">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-semibold text-muted hover:text-primary"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // ---------- DIBATALKAN ----------
  if (isCancelled) {
    return (
      <div className="min-h-screen bg-canvas py-5 md:py-12">
        <div className="mx-auto max-w-2xl space-y-4 px-4">
          <StatePanel
            tone="danger"
            kicker="Transaksi Ditutup"
            title="Pembayaran Dibatalkan"
            amount={activePayment.amount}
            icon={<XCircle className="h-9 w-9" strokeWidth={1.6} />}
            actions={
              <>
                <ButtonLink to={`/orders/${targetOrder.id}`} size="lg" fullWidth>
                  <span>Lihat Detail Pesanan</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink to="/menu" variant="secondary" size="lg" fullWidth>
                  <span>Mulai Pesanan Baru</span>
                </ButtonLink>
              </>
            }
            footer={
              <p className="text-center text-xs leading-relaxed text-muted">
                Referensi{' '}
                <strong className="font-mono text-ink">{targetOrder.orderNumber}</strong> · status
                pesanan saat ini {orderStatus}.
              </p>
            }
          >
            Pesanan ini dibatalkan sehingga tidak ada tagihan yang perlu diselesaikan. Anda dapat
            membuat pesanan baru kapan saja.
          </StatePanel>
        </div>
      </div>
    );
  }

  // ---------- GAGAL ----------
  if (isFailed) {
    return (
      <div className="min-h-screen bg-canvas py-5 md:py-12">
        <div className="mx-auto max-w-2xl space-y-4 px-4">
          {demoNotice}
          <StatePanel
            tone="danger"
            kicker={`Pesanan ${targetOrder.orderNumber}`}
            title="Pembayaran Gagal"
            amount={activePayment.amount}
            icon={<AlertTriangle className="h-9 w-9" strokeWidth={1.6} />}
            actions={
              <>
                <Button
                  size="lg"
                  fullWidth
                  onClick={() => {
                    changePaymentMethod(
                      targetOrder.id,
                      activePayment.method,
                      activePayment.channel
                    );
                    setShowMethodSwitcher(false);
                  }}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Coba Bayar Lagi</span>
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  aria-expanded={showMethodSwitcher}
                  onClick={() => setShowMethodSwitcher((v) => !v)}
                >
                  <span>Ganti Metode Pembayaran</span>
                </Button>
              </>
            }
            footer={
              showMethodSwitcher ? (
                <MethodSwitcher orderId={targetOrder.id} onDone={() => setShowMethodSwitcher(false)} />
              ) : (
                <p className="text-center text-xs leading-relaxed text-muted">
                  Pesanan tetap tersimpan dan stok masih ditahan sampai batas waktu pembayaran.
                  {targetOrder.expiresAt && (
                    <>
                      {' '}
                      Batas waktu: <strong>{formatDateTimeID(targetOrder.expiresAt)}</strong>.
                    </>
                  )}
                </p>
              )
            }
          >
            Metode <strong className="font-semibold text-ink">{activePayment.channel}</strong> belum
            berhasil memproses pembayaran. Coba lagi atau pilih metode lain.
          </StatePanel>
          <StripeCheckoutPanel order={targetOrder} payment={activePayment} />
          <SimulationPanel orderId={targetOrder.id} />
          <p className="text-center">
            <Link
              to={`/orders/${targetOrder.id}`}
              className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-semibold text-muted hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lihat pesanan tanpa membayar</span>
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // ---------- MENUNGGU PEMBAYARAN ----------
  return (
    <div className="min-h-screen bg-canvas py-4 md:py-12">
      <div className="mx-auto max-w-2xl space-y-3.5 px-4 md:space-y-4">
        {demoNotice}

        <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
          {/* Header status */}
          <div className="relative border-b border-line px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
                  Pembayaran · {activePayment.channel}
                </p>
                <h1 className="mt-1 font-editorial text-[1.7rem] font-medium leading-tight text-primary sm:text-[2rem]">
                  Menunggu Pembayaran
                </h1>
                <p className="mt-1 text-xs text-muted">
                  Nomor Pesanan{' '}
                  <strong className="font-mono font-semibold text-ink">{targetOrder.orderNumber}</strong>
                </p>
              </div>
              <div
                className={cn(
                  'inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 tabular-nums',
                  isUrgent
                    ? 'border-brick/30 bg-error-soft text-brick'
                    : 'border-line bg-canvas text-primary'
                )}
                role="timer"
                aria-label={`Sisa waktu pembayaran ${mm} menit ${ss} detik`}
              >
                <motion.span
                  className="grid h-6 w-6 place-items-center rounded-full bg-surface/70"
                  animate={isUrgent && !reduce ? { scale: [1, 1.12, 1] } : undefined}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </motion.span>
                <span className="text-lg font-extrabold leading-none">
                  {mm}:{ss}
                </span>
              </div>
            </div>

            {/* Sisa waktu sebagai garis tipis di dasar header */}
            <div
              className="absolute inset-x-0 bottom-0 h-1 bg-line/70"
              role="progressbar"
              aria-label="Sisa waktu pembayaran"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(remainingFraction * 100)}
            >
              <motion.span
                className={cn(
                  'block h-full origin-left rounded-r-full',
                  isUrgent ? 'bg-brick' : 'bg-primary'
                )}
                initial={false}
                animate={{ scaleX: remainingFraction }}
                transition={{ duration: reduce ? 0 : 0.6, ease: EASE_SOFT }}
              />
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            {/* Nominal */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-canvas p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  Total Pembayaran
                </p>
                <p className="mt-0.5 text-3xl font-extrabold tabular-nums tracking-tight text-ink">
                  {formatRupiah(activePayment.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(String(activePayment.amount), 'Nominal pembayaran')}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:border-primary active:bg-tint-soft"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Salin Nominal</span>
              </button>
            </div>

            {/* Gateway pembayaran sungguhan (Stripe Checkout) */}
            <StripeCheckoutPanel order={targetOrder} payment={activePayment} />

            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              <span className="h-px flex-1 bg-line" aria-hidden="true" />
              <span>Simulasi {activePayment.channel}</span>
              <span className="h-px flex-1 bg-line" aria-hidden="true" />
            </div>

            {/* Instruksi sesuai metode */}
            {activePayment.method === 'QRIS' && (
              <div className="space-y-3 text-center">
                <div className="relative inline-block rounded-2xl border-2 border-dashed border-primary bg-white p-3 sm:p-4">
                  <svg
                    width="196"
                    height="196"
                    viewBox="0 0 120 120"
                    className="mx-auto h-auto w-full max-w-[196px]"
                    role="img"
                    aria-label="QRIS Demo Placeholder"
                  >
                    <rect width="120" height="120" fill="var(--color-surface)" />
                    <rect x="8" y="8" width="32" height="32" fill="none" stroke="var(--color-ink)" strokeWidth="6" />
                    <rect x="18" y="18" width="12" height="12" fill="var(--color-ink)" />
                    <rect x="80" y="8" width="32" height="32" fill="none" stroke="var(--color-ink)" strokeWidth="6" />
                    <rect x="90" y="18" width="12" height="12" fill="var(--color-ink)" />
                    <rect x="8" y="80" width="32" height="32" fill="none" stroke="var(--color-ink)" strokeWidth="6" />
                    <rect x="18" y="90" width="12" height="12" fill="var(--color-ink)" />
                    <rect x="48" y="12" width="8" height="8" fill="var(--color-ink)" />
                    <rect x="64" y="12" width="8" height="8" fill="var(--color-ink)" />
                    <rect x="48" y="28" width="16" height="8" fill="var(--color-ink)" />
                    <rect x="12" y="50" width="12" height="8" fill="var(--color-ink)" />
                    <rect x="32" y="50" width="16" height="8" fill="var(--color-ink)" />
                    <rect x="56" y="48" width="12" height="12" fill="var(--color-primary)" />
                    <rect x="76" y="50" width="12" height="8" fill="var(--color-ink)" />
                    <rect x="96" y="50" width="14" height="8" fill="var(--color-ink)" />
                    <rect x="50" y="70" width="8" height="14" fill="var(--color-ink)" />
                    <rect x="66" y="70" width="14" height="8" fill="var(--color-ink)" />
                    <rect x="88" y="70" width="16" height="16" fill="var(--color-ink)" />
                    <rect x="50" y="94" width="20" height="8" fill="var(--color-ink)" />
                    <rect x="80" y="96" width="12" height="12" fill="var(--color-ink)" />
                    <rect x="100" y="94" width="10" height="14" fill="var(--color-ink)" />
                  </svg>
                  <span className="mt-2 inline-block rounded-md bg-saffron-soft px-3 py-0.5 text-[11px] font-extrabold text-saffron-strong">
                    QRIS DEMO — BUKAN QR ASLI
                  </span>
                </div>
                <p className="mx-auto max-w-sm text-xs leading-relaxed text-muted">
                  NMID Demo: ID1020304050 · Suapan Pertama Homemade Kitchen. Pindai lewat aplikasi
                  pembayaran pilihan Anda, lalu konfirmasi melalui panel simulasi di bawah.
                </p>
              </div>
            )}

            {activePayment.method === 'VA' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4">
                  <div className="min-w-0">
                    <p className="text-xs text-muted">Nomor Virtual Account ({activePayment.channel})</p>
                    <p className="mt-0.5 break-all font-mono text-xl font-bold text-ink">
                      {activePayment.vaNumber}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-primary">
                      Nomor Virtual Account Simulasi (Dummy)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(activePayment.vaNumber || '', 'Nomor VA')}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary-soft px-4 text-xs font-bold text-primary transition-colors hover:bg-rose-soft"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin VA</span>
                  </button>
                </div>

                <div className="overflow-hidden rounded-2xl border border-line">
                  <div className="flex border-b border-line bg-canvas">
                    <button
                      type="button"
                      onClick={() => setVaTab('mobile')}
                      aria-pressed={vaTab === 'mobile'}
                      className={cn(
                        'min-h-11 flex-1 py-2.5 text-xs font-bold transition-colors',
                        vaTab === 'mobile' ? 'bg-surface text-primary' : 'text-muted'
                      )}
                    >
                      Mobile Banking
                    </button>
                    <button
                      type="button"
                      onClick={() => setVaTab('atm')}
                      aria-pressed={vaTab === 'atm'}
                      className={cn(
                        'min-h-11 flex-1 py-2.5 text-xs font-bold transition-colors',
                        vaTab === 'atm' ? 'bg-surface text-primary' : 'text-muted'
                      )}
                    >
                      ATM
                    </button>
                  </div>
                  <ol className="list-inside list-decimal space-y-2 p-4 text-xs leading-relaxed text-ink">
                    {vaTab === 'mobile' ? (
                      <>
                        <li>Buka aplikasi Mobile Banking pilihan Anda.</li>
                        <li>Pilih menu Transfer → Virtual Account.</li>
                        <li>Masukkan nomor VA simulasi di atas dan pastikan nominal sama persis.</li>
                        <li>Konfirmasi PIN dan selesaikan transaksi.</li>
                      </>
                    ) : (
                      <>
                        <li>Masukkan kartu ATM dan PIN Anda.</li>
                        <li>Pilih menu Transaksi Lainnya → Transfer → Ke Rekening Virtual Account.</li>
                        <li>Masukkan nomor VA simulasi dan periksa nama merchant Suapan Pertama.</li>
                      </>
                    )}
                  </ol>
                </div>
              </div>
            )}

            {activePayment.method === 'SHOPEEPAY' && (
              <div className="space-y-2 rounded-2xl border border-line bg-canvas p-5 text-center">
                <p className="text-sm font-bold text-ink">Simulasi Pengalihan ShopeePay</p>
                <p className="mx-auto max-w-sm text-xs leading-relaxed text-muted">
                  Pada implementasi live dengan payment gateway terverifikasi, tombol bayar akan membuka
                  aplikasi ShopeePay untuk konfirmasi PIN.
                </p>
              </div>
            )}

            {/* Ganti metode */}
            <div className="border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setShowMethodSwitcher((v) => !v)}
                aria-expanded={showMethodSwitcher}
                className="-mx-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-bold text-primary hover:underline"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ganti Metode Pembayaran</span>
              </button>
              {showMethodSwitcher && (
                <div className="mt-1.5">
                  <MethodSwitcher orderId={targetOrder.id} onDone={() => setShowMethodSwitcher(false)} />
                </div>
              )}
            </div>
          </div>
        </div>

        <SimulationPanel orderId={targetOrder.id} />

        <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1">
          <ButtonLink
            to={`/orders/${targetOrder.id}`}
            variant="secondary"
            size="lg"
            className="max-sm:w-full"
          >
            <span>Pantau Status Pesanan</span>
          </ButtonLink>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-semibold text-muted hover:text-primary"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <p className="pb-2 text-center text-[11px] leading-relaxed text-muted">
          Halaman ini diperbarui otomatis saat pembayaran terverifikasi. Jangan menutup pesanan sebelum
          batas waktu berakhir.
        </p>
      </div>
    </div>
  );
}
