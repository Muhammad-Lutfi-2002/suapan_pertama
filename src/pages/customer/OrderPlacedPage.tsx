import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  CreditCard,
  Home,
  MapPin,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTimeID, formatRupiah, formatShortDateID } from '../../utils/format';
import { ButtonLink } from '../../components/ui/Button';
import { AnimatedCheck } from '../../components/motion/AnimatedCheck';
import { FoodImage } from '../../components/common/FoodImage';
import { EASE_SOFT, SPRING_POP } from '../../lib/motion';

export function OrderPlacedPage() {
  const { orderId } = useParams();
  const reduce = useReducedMotion();
  const { orders, payments, deliveries } = useApp();

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-16 text-center">
        <h1 className="page-title">Pesanan tidak ditemukan</h1>
        <p className="mb-5 mt-2 text-sm text-muted">
          Referensi pesanan ini tidak tersedia di perangkat ini.
        </p>
        <ButtonLink to="/orders" size="lg">
          Lihat Pesanan Saya
        </ButtonLink>
      </div>
    );
  }

  const payment =
    payments.find((p) => p.orderId === order.id && p.status !== 'DIBATALKAN') ||
    payments.find((p) => p.orderId === order.id);
  const delivery = deliveries.find((d) => d.orderId === order.id);

  const awaitingPayment = order.status === 'MENUNGGU_PEMBAYARAN' && order.totalAmount > 0;
  const paymentVerified = [
    'PEMBAYARAN_BERHASIL',
    'DIKONFIRMASI',
    'DIPROSES',
    'SIAP_DIAMBIL',
    'DIKIRIM',
    'SELESAI',
  ].includes(order.status);
  const inactive = ['DIBATALKAN', 'KEDALUWARSA', 'TIDAK_DIAMBIL'].includes(order.status);

  const reveal = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 14 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, delay: reduce ? 0 : delay, ease: EASE_SOFT },
  });

  return (
    <div className="min-h-screen bg-canvas py-8 md:py-14">
      <div className="mx-auto max-w-[760px] px-4 md:px-6">
        {/* Receipt illustration */}
        <div className="flex justify-center" aria-hidden="true">
          <div className="relative h-32 w-32">
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.8, rotate: -7 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={SPRING_POP}
              className="grid h-28 w-28 place-items-center rounded-[1.75rem] border border-line bg-surface shadow-card"
            >
              <div className="flex flex-col items-center gap-2">
                <ReceiptText className="h-11 w-11 text-primary" strokeWidth={1.5} />
                <span className="flex gap-1">
                  <span className="h-1 w-5 rounded-full bg-line-strong" />
                  <span className="h-1 w-3 rounded-full bg-line" />
                </span>
              </div>
            </motion.div>
            <motion.span
              className="absolute -bottom-1 -right-1"
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ ...SPRING_POP, delay: reduce ? 0 : 0.4 }}
            >
              <AnimatedCheck
                size="md"
                tone={inactive ? 'primary' : 'leaf'}
                play={!reduce}
                delay={0.45}
                className="ring-4 ring-canvas"
              />
            </motion.span>
          </div>
        </div>

        <motion.header {...reveal(0.2)} className="mt-5 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta">
            {awaitingPayment ? 'Pesanan Diterima' : inactive ? 'Pesanan Tidak Aktif' : 'Pesanan Dikonfirmasi'}
          </p>
          <h1 className="page-title mt-1.5">
            {awaitingPayment
              ? 'Pesanan Berhasil Dibuat'
              : inactive
                ? 'Pesanan Tidak Dapat Diproses'
                : 'Pesanan Terkonfirmasi'}
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted">
            {awaitingPayment
              ? 'Nomor pesanan sudah tercatat. Selesaikan pembayaran agar dapur segera mulai memasak.'
              : inactive
                ? 'Pesanan ini sudah tidak aktif. Anda dapat membuat pesanan baru kapan saja.'
                : 'Pembayaran sudah terverifikasi dan pesanan diteruskan ke dapur.'}
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-xs">
            <span className="text-muted">No. Pesanan</span>
            <strong className="font-mono text-ink">{order.orderNumber}</strong>
          </p>
        </motion.header>

        {/* Payment state banner */}
        <motion.div {...reveal(0.3)} className="mt-6">
          {awaitingPayment ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-saffron/40 bg-saffron-soft/80 p-4">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-saffron-strong" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-ink">Menunggu Pembayaran</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink/75">
                    Selesaikan sebelum <strong>{formatDateTimeID(order.expiresAt)}</strong> agar stok
                    pesanan tidak dilepas.
                  </p>
                </div>
              </div>
              <span className="text-lg font-extrabold tabular-nums text-ink">
                {formatRupiah(order.totalAmount)}
              </span>
            </div>
          ) : paymentVerified ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-leaf/30 bg-leaf-soft p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-leaf-strong" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-leaf-strong">
                  {order.totalAmount === 0 ? 'Pesanan langsung terkonfirmasi' : 'Pembayaran terverifikasi'}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink/75">
                  {order.totalAmount === 0
                    ? 'Total pesanan Rp0 sehingga tidak memerlukan pembayaran.'
                    : `Pembayaran ${payment?.channel ?? ''} sudah dikonfirmasi dan pesanan masuk antrean dapur.`}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-2xl border border-brick/25 bg-error-soft p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brick" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-brick">Pesanan tidak aktif</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink/75">
                  Batas waktu pembayaran telah lewat atau pesanan dibatalkan. Reservasi stok sudah dilepas.
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Order summary */}
        <motion.section
          {...reveal(0.38)}
          aria-label="Ringkasan pesanan"
          className="mt-4 rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">Jadwal Layanan</p>
              <p className="mt-0.5 text-sm font-bold text-ink">
                {order.slotLabel}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {delivery ? `${delivery.methodNameSnapshot} · ` : ''}
                {formatShortDateID(order.serviceDate)}
              </p>
            </div>
            {delivery && (
              <p className="flex max-w-xs items-start gap-1.5 text-xs leading-relaxed text-muted">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span>{delivery.addressText}</span>
              </p>
            )}
          </div>

          <div className="my-4 border-t border-dashed border-line-strong" aria-hidden="true" />

          <ul className="space-y-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FoodImage
                    src={item.imageSnapshot}
                    alt={item.productNameSnapshot}
                    className="h-12 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">
                      {item.quantity}x {item.productNameSnapshot}
                    </p>
                    {item.note && <p className="truncate text-xs text-muted">&ldquo;{item.note}&rdquo;</p>}
                  </div>
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                  {formatRupiah(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="my-4 border-t border-dashed border-line-strong" aria-hidden="true" />

          <dl className="space-y-2 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-semibold text-ink">{formatRupiah(order.subtotal)}</dd>
            </div>
            {order.discountTotal > 0 && (
              <div className="flex justify-between text-leaf-strong">
                <dt>Diskon voucher</dt>
                <dd className="font-semibold">-{formatRupiah(order.discountTotal)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted">Ongkos kirim</dt>
              <dd className="font-semibold text-ink">
                {formatRupiah(order.shippingFee - order.shippingDiscount)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-2.5">
              <dt className="font-bold text-ink">Total {awaitingPayment ? 'yang harus dibayar' : 'pesanan'}</dt>
              <dd className="text-xl font-extrabold text-ink">{formatRupiah(order.totalAmount)}</dd>
            </div>
          </dl>

          {payment && !awaitingPayment && payment.paidAt && (
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {payment.channel} · dibayar {formatDateTimeID(payment.paidAt)}
              </span>
            </p>
          )}
        </motion.section>

        {/* Next actions */}
        <motion.div {...reveal(0.46)} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          {awaitingPayment ? (
            <>
              <ButtonLink to={`/payment/${order.id}`} size="lg" fullWidth className="sm:flex-1">
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>Bayar Sekarang</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to={`/orders/${order.id}`} variant="secondary" size="lg" fullWidth className="sm:flex-1">
                <span>Lacak Pesanan</span>
              </ButtonLink>
            </>
          ) : (
            <>
              <ButtonLink to={`/orders/${order.id}`} size="lg" fullWidth className="sm:flex-1">
                <span>Lacak Pesanan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/menu" variant="secondary" size="lg" fullWidth className="sm:flex-1">
                <span>Tambah Menu Lain</span>
              </ButtonLink>
            </>
          )}
        </motion.div>

        <motion.div {...reveal(0.52)} className="mt-4 text-center">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-semibold text-muted hover:text-primary"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
