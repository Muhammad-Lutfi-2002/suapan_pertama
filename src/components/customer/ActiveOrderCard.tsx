import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Clock, CreditCard } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_STATUS_META, formatDateTimeID } from '../../utils/format';
import {
  isActiveOrder,
  latestStatusEvent,
  relativeTimeID,
  sortOrdersNewestFirst,
} from '../../utils/orders';
import { OrderStatusArt } from '../motion/OrderStatusArt';
import { OrderProgress } from './OrderProgress';
import { ButtonLink } from '../ui/Button';
import { EASE_SOFT } from '../../lib/motion';

export function ActiveOrderCard() {
  const { orders, activeCustomer, deliveries } = useApp();
  const reduce = useReducedMotion();

  const myActive = activeCustomer
    ? orders.filter(
        (o) =>
          isActiveOrder(o) &&
          (o.customerId === activeCustomer.id || o.customerPhone === activeCustomer.phoneWa)
      )
    : [];

  const sorted = sortOrdersNewestFirst(myActive);
  const order = sorted[0];
  if (!order) return null;

  const meta = ORDER_STATUS_META[order.status];
  const delivery = deliveries.find((d) => d.orderId === order.id);
  const updatedAt = latestStatusEvent(order)?.createdAt ?? order.createdAt;
  const awaitingPayment = order.status === 'MENUNGGU_PEMBAYARAN';

  const contextNote = awaitingPayment
    ? `Selesaikan pembayaran sebelum ${formatDateTimeID(order.expiresAt)}`
    : order.status === 'SIAP_DIAMBIL' && delivery?.pickupCode
      ? `Tunjukkan kode pickup ${delivery.pickupCode} saat mengambil`
      : order.status === 'DIKIRIM' && delivery?.courierNameSnapshot
        ? `Kurir ${delivery.courierNameSnapshot} sedang mengantar pesanan`
        : meta.description;

  return (
    <div className="container-page pt-5 md:pt-7">
      <motion.section
        layout
        aria-label="Pesanan aktif"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_SOFT }}
        className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card"
      >
        <div className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <OrderStatusArt key={`${order.id}-${order.status}`} status={order.status} size="md" />

            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-terracotta" />
                </span>
                Pesanan Aktif
              </p>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={order.status}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: EASE_SOFT }}
                >
                  <h2 className="mt-0.5 font-editorial text-2xl font-medium leading-tight text-primary sm:text-[1.7rem]">
                    {meta.label}
                  </h2>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">{contextNote}</p>
                </motion.div>
              </AnimatePresence>

              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                <span className="font-mono font-semibold text-ink">{order.orderNumber}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Diperbarui {relativeTimeID(updatedAt)}
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col lg:flex-row">
            {awaitingPayment ? (
              <>
                <ButtonLink to={`/payment/${order.id}`} fullWidth className="sm:w-auto">
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>Bayar Sekarang</span>
                </ButtonLink>
                <ButtonLink
                  to={`/orders/${order.id}`}
                  variant="secondary"
                  fullWidth
                  className="sm:w-auto"
                >
                  <span>Lihat Pesanan</span>
                </ButtonLink>
              </>
            ) : (
              <ButtonLink to={`/orders/${order.id}`} fullWidth className="sm:w-auto">
                <span>Lihat Pesanan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            )}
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

        {sorted.length > 1 && (
          <div className="border-t border-line bg-canvas/60 px-4 py-2.5 text-center sm:px-5">
            <Link
              to="/orders"
              className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>{sorted.length - 1} pesanan aktif lainnya</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </motion.section>
    </div>
  );
}
