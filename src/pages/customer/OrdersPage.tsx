import { Rantang } from '../../components/common/Rantang';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, ClipboardList } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  formatDateID,
  formatRupiah,
  normalizeWhatsapp,
  ORDER_STATUS_META,
} from '../../utils/format';
import { Button, ButtonLink } from '../../components/ui/Button';

export function OrdersPage() {
  const { orders, activeCustomer } = useApp();
  const navigate = useNavigate();

  const [orderNumQuery, setOrderNumQuery] = useState('');
  const [phoneQuery, setPhoneQuery] = useState('');
  const [lookupError, setLookupError] = useState('');

  const myOrders = activeCustomer
    ? orders.filter((o) => o.customerId === activeCustomer.id || o.customerPhone === activeCustomer.phoneWa)
    : [];

  const handleGuestTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const num = orderNumQuery.trim().toUpperCase();
    const wa = normalizeWhatsapp(phoneQuery);
    const match = orders.find(
      (o) => o.orderNumber.toUpperCase() === num && o.customerPhone === wa
    );
    if (!match) {
      setLookupError('Nomor pesanan atau nomor WhatsApp tidak cocok. Periksa kembali.');
      return;
    }
    navigate(`/orders/${match.id}`);
  };

  return (
    <div className="min-h-screen bg-canvas py-5 md:py-12">
      <div className="mx-auto max-w-[1000px] space-y-5 px-4 md:space-y-8 md:px-6">
        <div>
          <h1 className="page-title">
            Pesanan Saya &amp; Pelacakan
          </h1>
          <p className="mt-1 text-sm text-muted">
            Pantau status pemasakan hingga pengiriman pesanan Anda secara bertahap.
          </p>
        </div>

        {/* Guest Tracking Lookup */}
        <section className="rounded-2xl border border-line bg-white p-4 sm:p-6">
          <h2 className="mb-1 text-base font-bold text-ink">
            Lacak Pesanan Tamu (Guest Checkout)
          </h2>
          <p className="mb-4 text-xs leading-relaxed text-muted">
            Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout (contoh: DR-261128-0041 &amp; 081234567890).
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
              className="h-12 rounded-xl border border-line px-3.5 font-mono text-sm focus:border-primary focus:outline-none"
            />
            <label htmlFor="track-phone" className="sr-only">
              Nomor WhatsApp
            </label>
            <input
              id="track-phone"
              type="tel"
              value={phoneQuery}
              onChange={(e) => setPhoneQuery(e.target.value)}
              placeholder="Nomor WhatsApp (08...)"
              className="h-12 rounded-xl border border-line px-3.5 text-sm focus:border-primary focus:outline-none"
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

        {/* Logged-in customer orders */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-ink">
            {activeCustomer ? `Riwayat Pesanan (${activeCustomer.name})` : 'Pesanan Terbaru'}
          </h2>

          {!activeCustomer ? (
            <div className="rounded-2xl border border-line bg-white p-6 text-center sm:p-8">
              <ClipboardList className="mx-auto mb-3 h-10 w-10 text-rose" />
              <p className="text-sm font-semibold text-ink">
                Masuk ke akun Anda untuk melihat seluruh riwayat pesanan otomatis.
              </p>
              <ButtonLink to="/profile" size="lg" className="mt-4">
                Masuk / Daftar Akun
              </ButtonLink>
            </div>
          ) : myOrders.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white p-6 text-center sm:p-8">
              <Rantang className="mx-auto mb-3 h-24 w-20" />
              <p className="text-base font-bold text-ink">Belum ada pesanan</p>
              <p className="mt-1 text-sm text-muted">Pesanan Anda dan statusnya akan muncul di sini</p>
              <ButtonLink to="/menu" size="lg" className="mt-4">
                Lihat Menu
              </ButtonLink>
            </div>
          ) : (
            <div className="space-y-4">
              {myOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <article
                    key={order.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-ink">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${meta.bg} ${meta.text} ${meta.border}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-muted">
                        {formatDateID(order.serviceDate)} · {order.slotLabel}
                      </p>
                      <p className="line-clamp-2 text-xs leading-relaxed text-ink">
                        {order.items.map((i) => `${i.quantity}x ${i.productNameSnapshot}`).join(', ')}
                      </p>
                      <p className="text-sm font-extrabold tabular-nums text-ink">
                        Total: {formatRupiah(order.totalAmount)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
                      {order.status === 'MENUNGGU_PEMBAYARAN' && (
                        <ButtonLink to={`/payment/${order.id}`} fullWidth className="sm:w-auto">
                          Bayar Sekarang
                        </ButtonLink>
                      )}
                      <ButtonLink
                        to={`/orders/${order.id}`}
                        variant="secondary"
                        fullWidth
                        className="sm:w-auto"
                      >
                        <span>Detail &amp; Lacak</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </ButtonLink>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
