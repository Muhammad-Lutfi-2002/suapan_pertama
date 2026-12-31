import { OrderProgress } from '../../components/customer/OrderProgress';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Printer,
  RefreshCw,
  Star,
  Truck,
  XCircle,
  MessageCircle,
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

export function OrderTrackingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    orders,
    payments,
    deliveries,
    reviews,
    content,
    updateOrderStatus,
    reorderToCart,
    submitReview,
  } = useApp();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [reviewRatings, setReviewRatings] = useState<Record<string, number>>({});
  const [reviewComments, setReviewComments] = useState<Record<string, string>>({});

  const order = orders.find((o) => o.id === id);
  if (!order) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 py-16 text-center">
        <h1 className="page-title">
          Pesanan tidak ditemukan
        </h1>
        <Link
          to="/orders"
          className="inline-flex mt-4 px-5 py-2.5 rounded-md bg-primary text-white text-sm font-semibold"
        >
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const payment = payments.find((p) => p.orderId === order.id && p.status !== 'DIBATALKAN') || payments.find((p) => p.orderId === order.id);
  const delivery = deliveries.find((d) => d.orderId === order.id);
  const statusMeta = ORDER_STATUS_META[order.status];
  const deliveryMeta = delivery ? DELIVERY_STATUS_META[delivery.status] : null;

  const canSelfCancel =
    order.status === 'MENUNGGU_PEMBAYARAN' || order.status === 'PEMBAYARAN_BERHASIL';

  const handleReorder = () => {
    const added = reorderToCart(order.id);
    if (added > 0) navigate('/cart');
  };

  return (
    <div className="min-h-screen bg-canvas py-4 md:py-10">
      <div className="mx-auto max-w-[1000px] space-y-4 px-4 md:space-y-6 md:px-6">
        <div className="flex flex-col gap-2">
          <Link
            to="/orders"
            className="-mx-2 inline-flex min-h-11 items-center gap-1.5 self-start px-2 text-xs font-semibold text-muted hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Pesanan Saya</span>
          </Link>

          <div className="flex gap-2">
            {order.status !== 'MENUNGGU_PEMBAYARAN' && order.status !== 'KEDALUWARSA' && (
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
            <Button
              size="sm"
              onClick={handleReorder}
              className="flex-1 sm:flex-none"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pesan Kembali</span>
            </Button>
          </div>
        </div>

        {/* Status Header Card */}
        <div className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted">
                Nomor Pesanan <strong className="font-mono text-ink">{order.orderNumber}</strong> · Dibuat{' '}
                {formatDateTimeID(order.createdAt)}
              </p>
              <h1 className="page-title mt-1">
                {statusMeta.label}
              </h1>
              <p className="text-sm text-muted mt-0.5">{statusMeta.description}</p>
            </div>
            <span
              className={`self-start px-3.5 py-1.5 rounded-xl text-xs font-bold border ${statusMeta.bg} ${statusMeta.text} ${statusMeta.border}`}
            >
              {statusMeta.label}
            </span>
          </div>

          {order.status === 'MENUNGGU_PEMBAYARAN' && (
            <div className="p-4 rounded-xl bg-saffron-soft border border-saffron/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Clock className="w-4 h-4 text-primary" />
                <span>Selesaikan pembayaran sebelum {formatDateTimeID(order.expiresAt)}</span>
              </div>
              <ButtonLink to={`/payment/${order.id}`} size="sm" className="max-sm:w-full">
                Lanjutkan Pembayaran
              </ButtonLink>
            </div>
          )}

          {/* Pickup Code or Delivery Info */}
          {delivery && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-line">
              <div className="space-y-1 text-sm">
                <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{delivery.methodNameSnapshot}</span>
                </p>
                <p className="font-bold text-ink">{delivery.recipientName}</p>
                <p className="text-xs text-muted">{delivery.addressText}</p>
                <p className="text-xs text-ink pt-1">
                  Jadwal: <strong>{formatDateID(order.serviceDate)}</strong> ({order.slotLabel})
                </p>
              </div>

              <div className="p-4 rounded-xl bg-canvas border border-line space-y-1.5 text-xs">
                {delivery.methodCode === 'PICKUP' ? (
                  <>
                    <p className="font-bold text-ink">Kode Pickup</p>
                    <p className="text-2xl font-mono font-extrabold text-primary">
                      {delivery.pickupCode || 'SP84K'}
                    </p>
                    <p className="text-muted">Tunjukkan kode ini kepada staf dapur saat pengambilan.</p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-primary" />
                        <span>Status Pengiriman</span>
                      </span>
                      {deliveryMeta && (
                        <span className={`px-2 py-0.5 rounded font-bold ${deliveryMeta.bg} ${deliveryMeta.text}`}>
                          {deliveryMeta.customerLabel}
                        </span>
                      )}
                    </div>
                    {delivery.courierNameSnapshot ? (
                      <div className="pt-1 space-y-0.5 text-ink">
                        <p>
                          Kurir: <strong>{delivery.courierNameSnapshot}</strong> ({delivery.plateSnapshot})
                        </p>
                        <p>Telepon: +{delivery.courierPhoneSnapshot}</p>
                        {delivery.providerBookingRef && (
                          <p className="font-mono text-[11px] text-muted">
                            Ref: {delivery.providerBookingRef}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted pt-1">
                        Kurir akan ditugaskan mendekati jam pengantaran.
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <OrderProgress status={order.status} serviceType={order.serviceType} compact />

        {/* Vertical Timeline & Items */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Timeline */}
          <div className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:col-span-5">
            <h2 className="text-base font-bold text-ink">Linimasa Proses Pesanan</h2>
            <ol className="space-y-4">
              {[...order.statusHistory].reverse().map((h, i) => (
                <li key={h.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-3 h-3 rounded-full mt-1 ${
                        i === 0 ? 'bg-primary' : 'bg-line'
                      }`}
                    />
                    {i < order.statusHistory.length - 1 && (
                      <div className="w-px flex-1 bg-line my-1" />
                    )}
                  </div>
                  <div className="pb-2">
                    <p className="text-sm font-bold text-ink">
                      {ORDER_STATUS_META[h.toStatus]?.label || h.toStatus}
                    </p>
                    <p className="text-[11px] text-muted">
                      {formatDateTimeID(h.createdAt)} · {h.actorName}
                    </p>
                    {h.reason && (
                      <p className="text-xs text-muted mt-0.5">{h.reason}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="flex flex-col gap-2 border-t border-line pt-3">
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
            </div>
          </div>

          {/* Items & Payment Breakdown */}
          <div className="space-y-4 sm:space-y-5 lg:col-span-7">
            <div className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-6">
              <h2 className="text-base font-bold text-ink">Detail Produk Pesanan</h2>
              <div className="divide-y divide-line">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FoodImage
                        src={item.imageSnapshot}
                        alt={item.productNameSnapshot}
                        className="w-16 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink truncate">
                          {item.quantity}x {item.productNameSnapshot}
                        </p>
                        <p className="text-xs text-muted tabular-nums">
                          {formatRupiah(item.unitPriceSnapshot)} / porsi
                        </p>
                        {item.note && (
                          <p className="text-xs text-muted">Catatan: "{item.note}"</p>
                        )}
                      </div>
                    </div>
                    <span className="text-sm font-bold text-ink tabular-nums shrink-0">
                      {formatRupiah(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-line space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Metode Pembayaran</span>
                  <span className="font-semibold text-ink">
                    {payment?.channel || order.serviceType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-semibold tabular-nums">{formatRupiah(order.subtotal)}</span>
                </div>
                {order.discountTotal > 0 && (
                  <div className="flex justify-between text-leaf-strong">
                    <span>Diskon ({order.voucherCode})</span>
                    <span className="font-semibold tabular-nums">-{formatRupiah(order.discountTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Ongkos Kirim</span>
                  <span className="font-semibold tabular-nums">{formatRupiah(order.shippingFee)}</span>
                </div>
                {order.shippingDiscount > 0 && (
                  <div className="flex justify-between text-leaf-strong">
                    <span>Potongan Ongkir</span>
                    <span className="font-semibold tabular-nums">-{formatRupiah(order.shippingDiscount)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-line flex justify-between items-baseline">
                  <span className="font-bold text-ink">Total Pembayaran</span>
                  <span className="text-xl font-extrabold text-ink tabular-nums">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Review section when SELESAI (BR-21) */}
            {order.status === 'SELESAI' && (
              <div className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-6">
                <h2 className="text-base font-bold text-ink">Beri Ulasan &amp; Rating</h2>
                {order.items.map((item) => {
                  const alreadyReviewed = reviews.find(
                    (r) => r.orderId === order.id && r.productId === item.productId
                  );
                  const currentRating = reviewRatings[item.productId] ?? 5;
                  const currentComment = reviewComments[item.productId] ?? '';

                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-canvas border border-line space-y-2.5"
                    >
                      <p className="text-sm font-bold text-ink">{item.productNameSnapshot}</p>
                      {alreadyReviewed ? (
                        <div className="text-xs text-leaf-strong font-medium">
                          Anda memberi {alreadyReviewed.rating} bintang: "{alreadyReviewed.comment}"
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-1" role="group" aria-label={`Beri rating untuk ${item.productNameSnapshot}`}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                aria-label={`${star} bintang`}
                                aria-pressed={star === currentRating}
                                onClick={() =>
                                  setReviewRatings((prev) => ({ ...prev, [item.productId]: star }))
                                }
                                className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-tint active:bg-sunken"
                              >
                                <Star
                                  className={`h-6 w-6 ${
                                    star <= currentRating
                                      ? 'fill-saffron text-saffron'
                                      : 'text-line'
                                  }`}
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
                            className="w-full rounded-xl border border-line bg-white p-3 text-sm"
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
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cancel Order Confirmation */}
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

      {/* Invoice Preview Modal */}
      {invoiceOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau invoice"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInvoiceOpen(false);
          }}
        >
          <div className="max-h-[92dvh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-3xl border border-line bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
              <div className="min-w-0">
                <h3 className="font-editorial text-xl font-bold text-ink">
                  INVOICE — Suapan Pertama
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
            <div className="grid grid-cols-2 gap-2 text-xs">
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
            <table className="w-full text-xs border-t border-b border-line">
              <thead>
                <tr className="text-left text-muted border-b border-line">
                  <th className="py-2">Menu</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Subtotal</th>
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
            <div className="text-xs space-y-1 text-right">
              <p>Subtotal: <strong>{formatRupiah(order.subtotal)}</strong></p>
              {order.discountTotal > 0 && <p>Diskon: -{formatRupiah(order.discountTotal)}</p>}
              <p>Ongkir: {formatRupiah(order.shippingFee - order.shippingDiscount)}</p>
              <p className="text-base font-extrabold text-ink pt-1">
                Total: {formatRupiah(order.totalAmount)}
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setInvoiceOpen(false)} className="sm:hidden">
                Tutup Invoice
              </Button>
              <Button onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Cetak / Simpan PDF</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
