import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ClipboardList,
  CreditCard,
  Printer,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react';
import { Rantang } from '../../components/common/Rantang';
import { FoodImage } from '../../components/common/FoodImage';
import { useApp } from '../../context/AppContext';
import {
  formatDateID,
  formatRupiah,
  normalizeWhatsapp,
  ORDER_STATUS_META,
} from '../../utils/format';
import { isActiveOrder, sortOrdersNewestFirst } from '../../utils/orders';
import { Button, ButtonLink, buttonVariants } from '../../components/ui/Button';
import { OrderProgress } from '../../components/customer/OrderProgress';
import { OrderStatusArt } from '../../components/motion/OrderStatusArt';
import { EASE_SOFT } from '../../lib/motion';
import { cn } from '../../lib/cn';
import type { Order } from '../../types';

function itemSummary(order: Order) {
  const [first, ...rest] = order.items;
  if (!first) return '';
  return rest.length > 0
    ? `${first.quantity}x ${first.productNameSnapshot} +${rest.length} menu lainnya`
    : `${first.quantity}x ${first.productNameSnapshot}`;
}

export function OrdersPage() {
  const { orders, activeCustomer, reviews, reorderToCart } = useApp();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const [orderNumQuery, setOrderNumQuery] = useState('');
  const [phoneQuery, setPhoneQuery] = useState('');
  const [lookupError, setLookupError] = useState('');

  const myOrders = useMemo(() => {
    if (!activeCustomer) return [];
    return sortOrdersNewestFirst(
      orders.filter(
        (o) => o.customerId === activeCustomer.id || o.customerPhone === activeCustomer.phoneWa
      )
    );
  }, [orders, activeCustomer]);

  const activeOrders = myOrders.filter(isActiveOrder);
  const historyOrders = myOrders.filter((o) => !isActiveOrder(o));

  const handleGuestTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const num = orderNumQuery.trim().toUpperCase();
    const wa = normalizeWhatsapp(phoneQuery);
    const match = orders.find((o) => o.orderNumber.toUpperCase() === num && o.customerPhone === wa);
    if (!match) {
      setLookupError('Nomor pesanan atau nomor WhatsApp tidak cocok. Periksa kembali.');
      return;
    }
    navigate(`/orders/${match.id}`);
  };

  const handleReorder = (orderId: string) => {
    const added = reorderToCart(orderId);
    if (added > 0) navigate('/cart');
  };

  return (
    <div className="min-h-screen bg-canvas py-5 md:py-12">
      <div className="mx-auto max-w-[1000px] space-y-6 px-4 md:space-y-9 md:px-6">
        <header>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">Pesanan</p>
          <h1 className="page-title mt-1">Pesanan Saya &amp; Pelacakan</h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            Ikuti perjalanan pesanan yang sedang berjalan dan tinjau kembali pesanan sebelumnya.
          </p>
        </header>

        {/* Aktif: pengalaman utama pelacakan */}
        {activeCustomer && activeOrders.length > 0 && (
          <section aria-labelledby="active-orders-heading" className="space-y-3.5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
                  Sedang Berjalan
                </p>
                <h2 id="active-orders-heading" className="mt-0.5 text-lg font-bold text-ink">
                  Pesanan Aktif ({activeOrders.length})
                </h2>
              </div>
            </div>

            <div className="space-y-3.5">
              {activeOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const awaitingPayment = order.status === 'MENUNGGU_PEMBAYARAN';
                return (
                  <motion.article
                    key={order.id}
                    layout
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: EASE_SOFT }}
                    className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card"
                  >
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <OrderStatusArt
                          key={`${order.id}-${order.status}`}
                          status={order.status}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-mono text-xs font-bold text-ink">
                              {order.orderNumber}
                            </span>
                            <span
                              className={cn(
                                'rounded-md border px-2 py-0.5 text-[11px] font-bold',
                                meta.bg,
                                meta.text,
                                meta.border
                              )}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-bold text-ink">{itemSummary(order)}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted">{meta.description}</p>
                          <p className="mt-1.5 text-xs text-muted">
                            {formatDateID(order.serviceDate)} · {order.slotLabel} ·{' '}
                            <strong className="font-extrabold tabular-nums text-ink">
                              {formatRupiah(order.totalAmount)}
                            </strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col gap-2 sm:w-48">
                        {awaitingPayment ? (
                          <ButtonLink to={`/payment/${order.id}`} fullWidth>
                            <CreditCard className="h-4 w-4" aria-hidden="true" />
                            <span>Bayar Sekarang</span>
                          </ButtonLink>
                        ) : null}
                        <ButtonLink
                          to={`/orders/${order.id}`}
                          variant={awaitingPayment ? 'secondary' : 'primary'}
                          fullWidth
                        >
                          <span>{awaitingPayment ? 'Lihat Pesanan' : 'Lacak Pesanan'}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </ButtonLink>
                      </div>
                    </div>
                    <div className="border-t border-line px-4 pb-4 pt-3.5 sm:px-5">
                      <OrderProgress
                        status={order.status}
                        serviceType={order.serviceType}
                        compact
                        framed={false}
                      />
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        )}

        {/* Riwayat */}
        <section aria-labelledby="history-orders-heading" className="space-y-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
              Arsip
            </p>
            <h2 id="history-orders-heading" className="mt-0.5 text-lg font-bold text-ink">
              {activeCustomer ? `Riwayat Pesanan ${activeCustomer.name.split(' ')[0]}` : 'Pesanan Terbaru'}
              {historyOrders.length > 0 && (
                <span className="ml-1.5 text-sm font-semibold text-muted">({historyOrders.length})</span>
              )}
            </h2>
          </div>

          {!activeCustomer ? (
            <div className="rounded-3xl border border-line bg-surface p-6 text-center sm:p-8">
              <ClipboardList className="mx-auto mb-3 h-10 w-10 text-rose" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink">
                Masuk ke akun Anda untuk melihat seluruh riwayat pesanan otomatis.
              </p>
              <ButtonLink to="/profile" size="lg" className="mt-4">
                Masuk / Daftar Akun
              </ButtonLink>
            </div>
          ) : myOrders.length === 0 ? (
            <div className="rounded-3xl border border-line bg-surface p-6 text-center sm:p-8">
              <Rantang className="mx-auto mb-3 h-24 w-20" />
              <p className="text-base font-bold text-ink">Belum ada pesanan</p>
              <p className="mt-1 text-sm text-muted">
                Pesanan Anda dan statusnya akan muncul di sini.
              </p>
              <ButtonLink to="/menu" size="lg" className="mt-4">
                Lihat Menu
              </ButtonLink>
            </div>
          ) : historyOrders.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line-strong bg-surface/60 px-4 py-5 text-center text-xs text-muted">
              Pesanan yang sudah selesai atau dibatalkan akan tersimpan di riwayat ini.
            </p>
          ) : (
            <div className="space-y-3.5">
              {historyOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const canShowReceipt =
                  order.status !== 'MENUNGGU_PEMBAYARAN' && order.status !== 'KEDALUWARSA';
                const needsReview =
                  order.status === 'SELESAI' &&
                  order.items.some(
                    (item) =>
                      !reviews.some(
                        (r) => r.orderId === order.id && r.productId === item.productId
                      )
                  );
                const thumbs = order.items.slice(0, 2);

                return (
                  <motion.article
                    key={order.id}
                    layout
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, ease: EASE_SOFT }}
                    className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-4 shadow-sm sm:flex-row sm:items-start sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 flex-1 gap-3.5">
                      <div className="flex shrink-0 -space-x-3" aria-hidden="true">
                        {thumbs.map((item, i) => (
                          <FoodImage
                            key={item.id}
                            src={item.imageSnapshot}
                            alt=""
                            className={cn(
                              'h-14 w-14 rounded-2xl border-2 border-surface object-cover',
                              i > 0 && 'mt-2'
                            )}
                          />
                        ))}
                        {order.items.length === 0 && (
                          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-tint text-muted">
                            <ClipboardList className="h-5 w-5" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-mono text-xs font-bold text-ink">
                            {order.orderNumber}
                          </span>
                          <span
                            className={cn(
                              'rounded-md border px-2 py-0.5 text-[11px] font-bold',
                              meta.bg,
                              meta.text,
                              meta.border
                            )}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm font-bold text-ink">
                          {itemSummary(order)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {formatDateID(order.serviceDate)} · {order.slotLabel}
                        </p>
                        <p className="mt-1 text-sm font-extrabold tabular-nums text-ink">
                          {formatRupiah(order.totalAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 sm:grid sm:w-[20.5rem] sm:shrink-0 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => handleReorder(order.id)}
                        className={cn(buttonVariants({ size: 'sm', fullWidth: true }))}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pesan Lagi</span>
                      </button>
                      {needsReview && (
                        <Link
                          to={`/orders/${order.id}?ulasan=1`}
                          className={cn(
                            buttonVariants({ variant: 'secondary', size: 'sm', fullWidth: true })
                          )}
                        >
                          <Star className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Beri Ulasan</span>
                        </Link>
                      )}
                      {canShowReceipt && (
                        <Link
                          to={`/orders/${order.id}?invoice=1`}
                          className={cn(
                            buttonVariants({ variant: 'secondary', size: 'sm', fullWidth: true })
                          )}
                        >
                          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Lihat Struk</span>
                        </Link>
                      )}
                      <Link
                        to={`/orders/${order.id}`}
                        className={cn(
                          buttonVariants({ variant: 'ghost', size: 'sm', fullWidth: true }),
                          'text-primary hover:bg-primary-soft/60'
                        )}
                      >
                        <span>Lihat Detail</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* Lacak pesanan tamu */}
        <section
          aria-labelledby="guest-track-heading"
          className="rounded-3xl border border-line bg-surface p-4 shadow-sm sm:p-6"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
            Pelacakan Tamu
          </p>
          <h2 id="guest-track-heading" className="mt-0.5 text-base font-bold text-ink">
            Lacak Pesanan Tanpa Akun
          </h2>
          <p className="mb-4 mt-1 text-xs leading-relaxed text-muted">
            Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout (contoh:
            DR-261128-0041 &amp; 081234567890).
          </p>
          <form onSubmit={handleGuestTrack} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label htmlFor="track-order-number" className="sr-only">
              Nomor pesanan
            </label>
            <input
              id="track-order-number"
              type="text"
              value={orderNumQuery}
              onChange={(e) => setOrderNumQuery(e.target.value)}
              placeholder="Nomor Pesanan (DR-...)"
              autoCapitalize="characters"
              className="h-12 rounded-xl border border-line bg-white px-3.5 font-mono text-sm focus:border-primary focus:outline-none"
            />
            <label htmlFor="track-phone" className="sr-only">
              Nomor WhatsApp
            </label>
            <input
              id="track-phone"
              type="tel"
              inputMode="tel"
              value={phoneQuery}
              onChange={(e) => setPhoneQuery(e.target.value)}
              placeholder="Nomor WhatsApp (08...)"
              className="h-12 rounded-xl border border-line bg-white px-3.5 text-sm focus:border-primary focus:outline-none"
            />
            <Button type="submit" className="w-full">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Lacak Pesanan</span>
            </Button>
          </form>
          {lookupError && (
            <p role="alert" className="mt-2 text-xs font-medium text-brick">
              {lookupError}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
