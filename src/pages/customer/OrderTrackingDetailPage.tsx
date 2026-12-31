import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Clock,
  MapPin,
  MessageCircle,
  Printer,
  RefreshCw,
  Star,
  Truck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DELIVERY_STATUS_META,
  formatDateID,
  formatDateTimeID,
  formatRupiah,
  ORDER_STATUS_META,
} from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { Button, ButtonLink } from '../../components/ui/Button';
import { OrderProgress } from '../../components/customer/OrderProgress';
import { OrderTimeline } from '../../components/customer/OrderTimeline';
import { OrderStatusArt } from '../../components/motion/OrderStatusArt';
import { AnimatedCheck } from '../../components/motion/AnimatedCheck';
import { Confetti } from '../../components/motion/Confetti';
import { EASE_SOFT } from '../../lib/motion';
import { cn } from '../../lib/cn';

export function OrderTrackingDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const {
    orders,
    payments,
    deliveries,
    reviews,
    content,
    notifications,
    markNotificationRead,
    updateOrderStatus,
    reorderToCart,
    submitReview,
  } = useApp();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(searchParams.get('invoice') === '1');
  const [justCompleted, setJustCompleted] = useState(false);
  const [reviewRatings, setReviewRatings] = useState<Record<string, number>>({});
  const [reviewComments, setReviewComments] = useState<Record<string, string>>({});
  const reviewRef = useRef<HTMLDivElement>(null);

  const order = orders.find((o) => o.id === id);

  // Membuka halaman pesanan berarti kabar pesanan itu sudah dibaca.
  useEffect(() => {
    if (!id) return;
    notifications
      .filter((n) => n.audience === 'customer' && !n.readAt && n.orderId === id)
      .forEach((n) => markNotificationRead(n.id));
  }, [id, notifications, markNotificationRead]);

  // ?ulasan=1 membawa pelanggan langsung ke formulir ulasan.
  useEffect(() => {
    if (searchParams.get('ulasan') !== '1' || !order) return;
    const timer = window.setTimeout(() => {
      reviewRef.current?.scrollIntoView({
        behavior: reduce ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchParams, order, reduce]);

  // Perayaan kecil satu kali per pesanan saat pertama kali melihat status selesai.
  useEffect(() => {
    if (!order || order.status !== 'SELESAI') return;
    const key = `sp-complete-seen-${order.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // sessionStorage tidak tersedia: tetap tampilkan sekali pada mount.
    }
    setJustCompleted(true);
  }, [order]);

  if (!order) {
    return (
      <div className="mx-auto max-w-[1000px] px-4 py-16 text-center">
        <h1 className="page-title">Pesanan tidak ditemukan</h1>
        <p className="mb-5 mt-2 text-sm text-muted">
          Pesanan dengan referensi ini tidak tersedia di perangkat ini.
        </p>
        <ButtonLink to="/orders" size="lg">
          Kembali ke Daftar Pesanan
        </ButtonLink>
      </div>
    );
  }

  const payment =
    payments.find((p) => p.orderId === order.id && p.status !== 'DIBATALKAN') ||
    payments.find((p) => p.orderId === order.id);
  const delivery = deliveries.find((d) => d.orderId === order.id);
  const statusMeta = ORDER_STATUS_META[order.status];
  const deliveryMeta = delivery ? DELIVERY_STATUS_META[delivery.status] : null;

  const canSelfCancel =
    order.status === 'MENUNGGU_PEMBAYARAN' || order.status === 'PEMBAYARAN_BERHASIL';
  const isCompleted = order.status === 'SELESAI';
  const canShowInvoice =
    order.status !== 'MENUNGGU_PEMBAYARAN' && order.status !== 'KEDALUWARSA';
  const allReviewed = order.items.every((item) =>
    reviews.some((r) => r.orderId === order.id && r.productId === item.productId)
  );

  const handleReorder = () => {
    const added = reorderToCart(order.id);
    if (added > 0) navigate('/cart');
  };

  const scrollToReview = () => {
    reviewRef.current?.scrollIntoView({
      behavior: reduce ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="min-h-screen bg-canvas py-4 md:py-10">
      <div className="mx-auto max-w-[1000px] space-y-4 px-4 md:space-y-6 md:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/orders"
            className="-mx-2 inline-flex min-h-11 items-center gap-1.5 self-start px-2 text-xs font-semibold text-muted hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Pesanan Saya</span>
          </Link>

          <div className="flex gap-2">
            {canShowInvoice && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setInvoiceOpen(true)}
                className="flex-1 sm:flex-none"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Invoice</span>
              </Button>
            )}
            <Button size="sm" onClick={handleReorder} className="flex-1 sm:flex-none">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pesan Kembali</span>
            </Button>
          </div>
        </div>

        {/* Hero status aktif */}
        <motion.section
          layout
          aria-labelledby="order-status-heading"
          className="relative overflow-hidden rounded-3xl border border-line bg-surface p-4 shadow-card sm:p-6"
        >
          {isCompleted && justCompleted && !reduce && <Confetti count={18} />}

          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={order.status}
                  initial={reduce ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.25, ease: EASE_SOFT }}
                >
                  <OrderStatusArt status={order.status} size="lg" />
                </motion.div>
              </AnimatePresence>

              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
                  {order.status === 'MENUNGGU_PEMBAYARAN'
                    ? 'Menunggu Pembayaran'
                    : isCompleted
                      ? 'Pesanan Selesai'
                      : 'Status Pesanan'}
                </p>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h1
                    key={order.status}
                    id="order-status-heading"
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: EASE_SOFT }}
                    className="page-title mt-1"
                  >
                    {statusMeta.label}
                  </motion.h1>
                </AnimatePresence>
                <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                  {statusMeta.description}
                </p>
                <p className="mt-2 text-xs text-muted">
                  No. Pesanan{' '}
                  <strong className="font-mono font-semibold text-ink">{order.orderNumber}</strong> ·
                  Dibuat {formatDateTimeID(order.createdAt)}
                </p>
                {isCompleted && order.completedAt && (
                  <p className="mt-0.5 text-xs text-muted">
                    Selesai pada {formatDateTimeID(order.completedAt)}
                  </p>
                )}
              </div>
            </div>

            <span
              className={cn(
                'self-start rounded-xl border px-3.5 py-1.5 text-xs font-bold',
                statusMeta.bg,
                statusMeta.text,
                statusMeta.border
              )}
            >
              {statusMeta.label}
            </span>
          </div>

          {/* Konteks per status */}
          {order.status === 'MENUNGGU_PEMBAYARAN' && (
            <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-saffron/40 bg-saffron-soft p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Clock className="h-4 w-4 text-saffron-strong" aria-hidden="true" />
                <span>Selesaikan pembayaran sebelum {formatDateTimeID(order.expiresAt)}</span>
              </div>
              <ButtonLink to={`/payment/${order.id}`} size="sm" className="max-sm:w-full">
                Lanjutkan Pembayaran
              </ButtonLink>
            </div>
          )}

          {isCompleted && (
            <div className="relative z-10 mt-4 flex flex-col gap-3 rounded-2xl border border-leaf/25 bg-leaf-soft/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <AnimatedCheck
                  size="sm"
                  tone="leaf"
                  play={justCompleted && !reduce}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-sm font-bold text-leaf-strong">Selamat menikmati!</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink/75">
                    Pesanan telah selesai{order.completedAt ? ` pada ${formatDateTimeID(order.completedAt)}` : ''}.
                    Terima kasih sudah memesan di Suapan Pertama.
                  </p>
                </div>
              </div>
              {!allReviewed && (
                <Button variant="secondary" size="sm" onClick={scrollToReview} className="shrink-0">
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Beri Ulasan</span>
                </Button>
              )}
            </div>
          )}

          {/* Pickup / pengiriman */}
          {delivery && (
            <div className="relative z-10 mt-4 grid grid-cols-1 gap-4 border-t border-line pt-4 md:grid-cols-2">
              <div className="space-y-1 text-sm">
                <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{delivery.methodNameSnapshot}</span>
                </p>
                <p className="font-bold text-ink">{delivery.recipientName}</p>
                <p className="text-xs leading-relaxed text-muted">{delivery.addressText}</p>
                <p className="pt-1 text-xs text-ink">
                  Jadwal: <strong>{formatDateID(order.serviceDate)}</strong> ({order.slotLabel})
                </p>
              </div>

              <div className="space-y-1.5 rounded-2xl border border-line bg-canvas p-4 text-xs">
                {delivery.methodCode === 'PICKUP' ? (
                  <>
                    <p className="font-bold text-ink">Kode Pickup</p>
                    <p className="font-mono text-2xl font-extrabold tracking-wide text-primary">
                      {delivery.pickupCode || 'SP84K'}
                    </p>
                    <p className="leading-relaxed text-muted">
                      Tunjukkan kode ini kepada staf dapur saat pengambilan.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-bold text-ink">
                        <Truck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>Status Pengiriman</span>
                      </span>
                      {deliveryMeta && (
                        <span
                          className={cn(
                            'rounded-md px-2 py-0.5 font-bold',
                            deliveryMeta.bg,
                            deliveryMeta.text
                          )}
                        >
                          {deliveryMeta.customerLabel}
                        </span>
                      )}
                    </div>
                    {delivery.courierNameSnapshot ? (
                      <div className="space-y-0.5 pt-1 text-ink">
                        <p>
                          Kurir: <strong>{delivery.courierNameSnapshot}</strong> (
                          {delivery.plateSnapshot})
                        </p>
                        <p>Telepon: +{delivery.courierPhoneSnapshot}</p>
                        {delivery.providerBookingRef && (
                          <p className="font-mono text-[11px] text-muted">
                            Ref: {delivery.providerBookingRef}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="pt-1 leading-relaxed text-muted">
                        Kurir akan ditugaskan mendekati jam pengantaran.
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </motion.section>

        <OrderProgress status={order.status} serviceType={order.serviceType} compact />

        {/* Linimasa & detail */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <section
            aria-labelledby="timeline-heading"
            className="space-y-4 rounded-3xl border border-line bg-surface p-4 shadow-sm sm:p-6 lg:col-span-5"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
                Perjalanan Pesanan
              </p>
              <h2 id="timeline-heading" className="mt-0.5 text-base font-bold text-ink">
                Linimasa Status
              </h2>
            </div>

            <OrderTimeline order={order} />

            <div className="flex flex-col gap-2 border-t border-line pt-2">
              {canSelfCancel && (
                <Button
                  variant="secondary"
                  onClick={() => setCancelOpen(true)}
                  className="border-brick/40 text-brick hover:border-brick hover:bg-error-soft hover:text-brick"
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Batalkan Pesanan</span>
                </Button>
              )}
              <a
                href={`https://wa.me/${content.contactWhatsapp}?text=${encodeURIComponent(
                  `Halo Suapan Pertama, saya ingin menanyakan pesanan ${order.orderNumber}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-pill border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-primary active:bg-tint-soft"
              >
                <MessageCircle className="h-4 w-4 text-leaf" aria-hidden="true" />
                <span>Hubungi Admin via WhatsApp</span>
              </a>
              {!canSelfCancel && order.status !== 'SELESAI' && (
                <p className="pt-1 text-center text-[11px] leading-relaxed text-muted">
                  Pembatalan mandiri tidak tersedia pada tahap ini. Hubungi admin bila ada kendala.
                </p>
              )}
            </div>
          </section>

          <div className="space-y-5 lg:col-span-7">
            <section
              aria-labelledby="order-items-heading"
              className="space-y-4 rounded-3xl border border-line bg-surface p-4 shadow-sm sm:p-6"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
                  Rincian
                </p>
                <h2 id="order-items-heading" className="mt-0.5 text-base font-bold text-ink">
                  Produk &amp; Pembayaran
                </h2>
              </div>

              <div className="divide-y divide-line">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <FoodImage
                        src={item.imageSnapshot}
                        alt={item.productNameSnapshot}
                        className="h-12 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">
                          {item.quantity}x {item.productNameSnapshot}
                        </p>
                        <p className="text-xs tabular-nums text-muted">
                          {formatRupiah(item.unitPriceSnapshot)} / porsi
                        </p>
                        {item.note && (
                          <p className="text-xs text-muted">Catatan: &ldquo;{item.note}&rdquo;</p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                      {formatRupiah(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-line pt-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Metode Pembayaran</span>
                  <span className="text-right font-semibold text-ink">
                    {payment?.channel || order.serviceType}
                  </span>
                </div>
                {payment?.paidAt && (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Dibayar pada</span>
                    <span className="font-semibold text-ink">
                      {formatDateTimeID(payment.paidAt)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-semibold tabular-nums">{formatRupiah(order.subtotal)}</span>
                </div>
                {order.discountTotal > 0 && (
                  <div className="flex justify-between text-leaf-strong">
                    <span>Diskon ({order.voucherCode})</span>
                    <span className="font-semibold tabular-nums">
                      -{formatRupiah(order.discountTotal)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Ongkos Kirim</span>
                  <span className="font-semibold tabular-nums">{formatRupiah(order.shippingFee)}</span>
                </div>
                {order.shippingDiscount > 0 && (
                  <div className="flex justify-between text-leaf-strong">
                    <span>Potongan Ongkir</span>
                    <span className="font-semibold tabular-nums">
                      -{formatRupiah(order.shippingDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-line pt-2.5">
                  <span className="font-bold text-ink">Total Pembayaran</span>
                  <span className="text-xl font-extrabold tabular-nums text-ink">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>
              </div>

              {payment && payment.status === 'BERHASIL' && (
                <p className="flex items-center gap-1.5 rounded-xl bg-leaf-soft px-3 py-2 text-[11px] font-semibold text-leaf-strong">
                  <AnimatedCheck size="sm" tone="leaf" play={false} className="h-5 w-5" />
                  <span>
                    Pembayaran terverifikasi · Ref {payment.providerRef}
                  </span>
                </p>
              )}
            </section>

            {/* Ulasan saat pesanan selesai */}
            {order.status === 'SELESAI' && (
              <section
                ref={reviewRef}
                id="ulasan"
                aria-labelledby="review-heading"
                className="scroll-mt-24 space-y-4 rounded-3xl border border-line bg-surface p-4 shadow-sm sm:p-6"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
                    Masukan
                  </p>
                  <h2 id="review-heading" className="mt-0.5 text-base font-bold text-ink">
                    Beri Ulasan &amp; Rating
                  </h2>
                </div>

                {order.items.map((item) => {
                  const alreadyReviewed = reviews.find(
                    (r) => r.orderId === order.id && r.productId === item.productId
                  );
                  const currentRating = reviewRatings[item.productId] ?? 5;
                  const currentComment = reviewComments[item.productId] ?? '';

                  return (
                    <div
                      key={item.id}
                      className="space-y-2.5 rounded-2xl border border-line bg-canvas p-4"
                    >
                      <p className="text-sm font-bold text-ink">{item.productNameSnapshot}</p>
                      {alreadyReviewed ? (
                        <div className="flex items-center gap-2 text-xs font-medium text-leaf-strong">
                          <AnimatedCheck size="sm" tone="leaf" play={false} className="h-6 w-6" />
                          <span>
                            Anda memberi {alreadyReviewed.rating} bintang: &ldquo;
                            {alreadyReviewed.comment}&rdquo;
                          </span>
                        </div>
                      ) : (
                        <>
                          <div
                            className="flex items-center gap-1"
                            role="group"
                            aria-label={`Beri rating untuk ${item.productNameSnapshot}`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                aria-label={`${star} bintang`}
                                aria-pressed={star === currentRating}
                                onClick={() =>
                                  setReviewRatings((prev) => ({
                                    ...prev,
                                    [item.productId]: star,
                                  }))
                                }
                                className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-tint active:bg-sunken"
                              >
                                <Star
                                  className={cn(
                                    'h-6 w-6 transition-colors',
                                    star <= currentRating
                                      ? 'fill-saffron text-saffron'
                                      : 'text-line-strong'
                                  )}
                                />
                              </button>
                            ))}
                          </div>
                          <label htmlFor={`review-${item.id}`} className="sr-only">
                            Ulasan untuk {item.productNameSnapshot}
                          </label>
                          <textarea
                            id={`review-${item.id}`}
                            rows={3}
                            maxLength={500}
                            value={currentComment}
                            onChange={(e) =>
                              setReviewComments((prev) => ({
                                ...prev,
                                [item.productId]: e.target.value,
                              }))
                            }
                            placeholder="Ceritakan rasa dan pengemasan hidangan ini..."
                            className="w-full rounded-xl border border-line bg-white p-3 text-sm focus:border-primary focus:outline-none"
                          />
                          <Button
                            size="sm"
                            fullWidth
                            onClick={() =>
                              submitReview(
                                order.id,
                                item.productId,
                                currentRating,
                                currentComment || 'Masakan enak dan hangat!'
                              )
                            }
                          >
                            Kirim Ulasan
                          </Button>
                        </>
                      )}
                    </div>
                  );
                })}
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Konfirmasi pembatalan */}
      <ConfirmModal
        open={cancelOpen}
        title="Batalkan Pesanan?"
        description={
          order.status === 'MENUNGGU_PEMBAYARAN'
            ? 'Pesanan belum dibayar akan dibatalkan dan stok dikembalikan.'
            : 'Pesanan sudah dibayar namun belum diproses dapur. Dana akan ditandai untuk pengembalian (refund) penuh.'
        }
        confirmLabel="Batalkan Pesanan"
        variant="danger"
        requireReason
        reasonLabel="Alasan Pembatalan"
        onCancel={() => setCancelOpen(false)}
        onConfirm={(reason) => {
          updateOrderStatus(order.id, 'DIBATALKAN', reason, true);
          setCancelOpen(false);
        }}
      />

      {/* Pratinjau invoice */}
      <AnimatePresence>
        {invoiceOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-[2px] sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau invoice"
            onClick={(e) => {
              if (e.target === e.currentTarget) setInvoiceOpen(false);
            }}
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.28, ease: EASE_SOFT }}
              className="max-h-[92dvh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-3xl border border-line bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6 sm:pb-6"
            >
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-terracotta">
                    Struk Pesanan
                  </p>
                  <h3 className="mt-0.5 font-editorial text-xl font-semibold text-ink">
                    Suapan Pertama
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">{content.storeAddress}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInvoiceOpen(false)}
                  aria-label="Tutup invoice"
                  className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"
                >
                  <span className="text-xs font-bold">Tutup</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-muted">No. Pesanan</p>
                  <p className="font-mono font-bold text-ink">{order.orderNumber}</p>
                </div>
                <div>
                  <p className="text-muted">Pelanggan</p>
                  <p className="font-bold text-ink">{order.customerName}</p>
                </div>
                <div>
                  <p className="text-muted">Jadwal</p>
                  <p className="font-semibold text-ink">{formatDateID(order.serviceDate)}</p>
                </div>
                <div>
                  <p className="text-muted">Status Bayar</p>
                  <p className="font-bold text-leaf-strong">{payment?.status || 'BERHASIL'}</p>
                </div>
              </div>

              <table className="w-full border-y border-line text-xs">
                <thead>
                  <tr className="border-b border-line text-left text-muted">
                    <th className="bg-transparent py-2 font-semibold">Menu</th>
                    <th className="bg-transparent py-2 text-center font-semibold">Qty</th>
                    <th className="bg-transparent py-2 text-right font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2 font-medium text-ink">{item.productNameSnapshot}</td>
                      <td className="py-2 text-center tabular-nums">{item.quantity}</td>
                      <td className="py-2 text-right font-semibold tabular-nums">
                        {formatRupiah(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="space-y-1 text-right text-xs">
                <p>
                  Subtotal: <strong>{formatRupiah(order.subtotal)}</strong>
                </p>
                {order.discountTotal > 0 && <p>Diskon: -{formatRupiah(order.discountTotal)}</p>}
                <p>Ongkir: {formatRupiah(order.shippingFee - order.shippingDiscount)}</p>
                <p className="pt-1 text-base font-extrabold text-ink">
                  Total: {formatRupiah(order.totalAmount)}
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
                <Button
                  variant="secondary"
                  onClick={() => setInvoiceOpen(false)}
                  className="sm:hidden"
                >
                  Tutup Invoice
                </Button>
                <Button onClick={() => window.print()}>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Cetak / Simpan PDF</span>
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
