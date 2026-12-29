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
    <div className="bg-canvas min-h-screen py-8 md:py-12">
      <div className="max-w-[1000px] mx-auto px-4 md:px-6 space-y-8">
        <div>
          <h1 className="page-title">
            Pesanan Saya &amp; Pelacakan
          </h1>
          <p className="text-sm text-muted mt-1">
            Pantau status pemasakan hingga pengiriman pesanan Anda secara bertahap.
          </p>
        </div>

        {/* Guest Tracking Lookup */}
        <section className="bg-white rounded-2xl border border-line p-6">
          <h2 className="text-base font-bold text-ink mb-1">
            Lacak Pesanan Tamu (Guest Checkout)
          </h2>
          <p className="text-xs text-muted mb-4">
            Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout (contoh: DR-261128-0041 &amp; 081234567890).
          </p>
          <form onSubmit={handleGuestTrack} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={orderNumQuery}
              onChange={(e) => setOrderNumQuery(e.target.value)}
              placeholder="Nomor Pesanan (DR-...)"
              className="h-11 px-3.5 rounded-xl border border-line text-sm font-mono focus:outline-none focus:border-primary"
            />
            <input
              type="tel"
              value={phoneQuery}
              onChange={(e) => setPhoneQuery(e.target.value)}
              placeholder="Nomor WhatsApp (08...)"
              className="h-11 px-3.5 rounded-xl border border-line text-sm focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="h-11 px-5 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Lacak Pesanan</span>
            </button>
          </form>
          {lookupError && <p className="text-xs text-[#C0504D] mt-2 font-medium">{lookupError}</p>}
        </section>

        {/* Logged-in customer orders */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-ink">
            {activeCustomer ? `Riwayat Pesanan (${activeCustomer.name})` : 'Pesanan Terbaru'}
          </h2>

          {!activeCustomer ? (
            <div className="bg-white rounded-2xl border border-line p-8 text-center">
              <ClipboardList className="w-10 h-10 mx-auto text-[#B9787A] mb-3" />
              <p className="text-sm font-semibold text-ink">
                Masuk ke akun Anda untuk melihat seluruh riwayat pesanan otomatis.
              </p>
              <Link
                to="/profile"
                className="inline-flex mt-4 px-5 py-2.5 rounded-md bg-primary text-white text-xs font-bold"
              >
                Masuk / Daftar Akun
              </Link>
            </div>
          ) : myOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-line p-8 text-center">
              <Rantang className="w-20 h-24 mx-auto mb-3" />
              <p className="text-base font-bold text-ink">Belum ada pesanan</p>
              <p className="mt-1 text-sm text-muted">Pesanan Anda dan statusnya akan muncul di sini</p>
              <Link
                to="/menu"
                className="inline-flex mt-4 px-5 py-2.5 rounded-md bg-primary text-white text-xs font-bold"
              >
                Lihat Menu
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-line p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-ink">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${meta.bg} ${meta.text} ${meta.border}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-muted">
                        {formatDateID(order.serviceDate)} · {order.slotLabel} ·{' '}
                        {order.items.map((i) => `${i.quantity}x ${i.productNameSnapshot}`).join(', ')}
                      </p>
                      <p className="text-sm font-extrabold text-ink tabular-nums">
                        Total: {formatRupiah(order.totalAmount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {order.status === 'MENUNGGU_PEMBAYARAN' && (
                        <Link
                          to={`/payment/${order.id}`}
                          className="px-4 py-2 rounded-md bg-primary text-white text-xs font-bold"
                        >
                          Bayar Sekarang
                        </Link>
                      )}
                      <Link
                        to={`/orders/${order.id}`}
                        className="px-4 py-2 rounded-md border border-line hover:border-primary text-xs font-bold text-ink inline-flex items-center gap-1"
                      >
                        <span>Detail &amp; Lacak</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
