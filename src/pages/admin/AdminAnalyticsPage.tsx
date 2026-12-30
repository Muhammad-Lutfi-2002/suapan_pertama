import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, ShoppingBag, Truck, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/format';

// Warna grafik mengikuti token tema: burgundy, terakota, hijau daun, saffron.
const COLORS = [
  'var(--color-primary)',
  'var(--color-terracotta)',
  'var(--color-leaf)',
  'var(--color-saffron)',
];

export function AdminAnalyticsPage() {
  const { orders, payments, deliveries, marketplaceClicks } = useApp();
  const [period, setPeriod] = useState<'7d' | '30d' | 'all'>('30d');

  const validOrders = orders.filter(
    (o) => o.status !== 'DIBATALKAN' && o.status !== 'KEDALUWARSA'
  );
  const grossRevenue = validOrders.reduce((s, o) => s + o.subtotal, 0);
  const netRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
  const aov = validOrders.length > 0 ? Math.round(netRevenue / validOrders.length) : 0;

  // Revenue by Service Date
  const dateMap = new Map<string, number>();
  for (const o of validOrders) {
    dateMap.set(o.serviceDate, (dateMap.get(o.serviceDate) || 0) + o.totalAmount);
  }
  const revenueSeries = Array.from(dateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, total]) => ({ date: date.slice(5), total }));

  // Payment method breakdown
  const payMap = new Map<string, number>();
  for (const p of payments.filter((x) => x.status === 'BERHASIL')) {
    payMap.set(p.method, (payMap.get(p.method) || 0) + p.amount);
  }
  const paymentPie = Array.from(payMap.entries()).map(([name, value]) => ({ name, value }));

  // Top Selling Products
  const prodMap = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of validOrders) {
    for (const item of o.items) {
      const existing = prodMap.get(item.productId) || {
        name: item.productNameSnapshot,
        qty: 0,
        revenue: 0,
      };
      existing.qty += item.quantity;
      existing.revenue += item.lineTotal;
      prodMap.set(item.productId, existing);
    }
  }
  const topProducts = Array.from(prodMap.values()).sort((a, b) => b.qty - a.qty);

  // Delivery vs Pickup & Courier margin
  const pickupCount = validOrders.filter((o) => o.serviceType === 'PICKUP').length;
  const deliveryCount = validOrders.length - pickupCount;
  const shippingCharged = deliveries
    .filter((d) => d.methodCode !== 'PICKUP')
    .reduce((s, d) => s + d.feeCharged - d.feeDiscount, 0);
  const actualCost = deliveries
    .filter((d) => d.methodCode !== 'PICKUP')
    .reduce((s, d) => s + (d.actualCourierCost ?? d.feeCharged), 0);

  const shopeeClicks = marketplaceClicks.filter((c) => c.platform === 'SHOPEEFOOD').length;
  const goFoodClicks = marketplaceClicks.filter((c) => c.platform === 'GOFOOD').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Sales & Operations Analytics</h1>
          <p className="text-xs text-muted mt-0.5">
            Ringkasan omzet kotor, omzet bersih, performa menu, efisiensi ongkir, dan trafik marketplace.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white border border-line p-1 self-start sm:self-auto">
          {[
            { key: '7d', label: '7 Hari' },
            { key: '30d', label: '30 Hari' },
            { key: 'all', label: 'Semua' },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setPeriod(opt.key as typeof period)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold ${
                period === opt.key ? 'bg-primary text-white' : 'text-muted'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between text-xs text-muted font-semibold">
            <span>Pendapatan Kotor (Subtotal)</span>
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          <p className="text-xl font-extrabold text-ink mt-1.5 tabular-nums">
            {formatRupiah(grossRevenue)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between text-xs text-muted font-semibold">
            <span>Total Transaksi Bersih</span>
            <ShoppingBag className="w-4 h-4 text-leaf-strong" />
          </div>
          <p className="text-xl font-extrabold text-leaf-strong mt-1.5 tabular-nums">
            {formatRupiah(netRevenue)}
          </p>
          <p className="text-[11px] text-muted mt-1 tabular-nums">
            {validOrders.length} pesanan • AOV {formatRupiah(aov)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between text-xs text-muted font-semibold">
            <span>Pickup vs Pengiriman</span>
            <Truck className="w-4 h-4 text-primary" />
          </div>
          <p className="text-xl font-extrabold text-ink mt-1.5 tabular-nums">
            {pickupCount} Pickup / {deliveryCount} Kirim
          </p>
          <p className="text-[11px] text-muted mt-1 tabular-nums">
            Ongkir Masuk {formatRupiah(shippingCharged)} vs Kurir {formatRupiah(actualCost)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between text-xs text-muted font-semibold">
            <span>Klik Marketplace Eksternal</span>
            <ExternalLink className="w-4 h-4 text-primary" />
          </div>
          <p className="text-xl font-extrabold text-ink mt-1.5 tabular-nums">
            {shopeeClicks + goFoodClicks} klik
          </p>
          <p className="text-[11px] text-muted mt-1 tabular-nums">
            ShopeeFood {shopeeClicks} • GoFood {goFoodClicks}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-line p-5">
          <h2 className="text-sm font-bold text-ink mb-4">
            Tren Pendapatan per Tanggal Layanan
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueSeries}>
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                <Tooltip
                  formatter={(value) => [formatRupiah(Number(value ?? 0)), 'Pendapatan']}
                  contentStyle={{ borderRadius: 12, borderColor: 'var(--color-line)' }}
                />
                <Bar dataKey="total" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5">
          <h2 className="text-sm font-bold text-ink mb-4">
            Metode Pembayaran Terverifikasi
          </h2>
          {paymentPie.length === 0 ? (
            <p className="text-xs text-muted py-16 text-center">Belum ada transaksi lunas.</p>
          ) : (
            <>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentPie}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={70}
                      paddingAngle={4}
                    >
                      {paymentPie.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => formatRupiah(Number(val ?? 0))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {paymentPie.map((entry, idx) => (
                  <div key={entry.name} className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-ink">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      />
                      {entry.name}
                    </span>
                    <span className="font-bold tabular-nums text-muted">
                      {formatRupiah(entry.value)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Top Selling Products */}
      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="px-5 py-4 border-b border-line">
          <h2 className="text-sm font-bold text-ink">Menu Terlaris Berdasarkan Pesanan</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
              <tr>
                <th className="py-3 px-4 text-left">Peringkat</th>
                <th className="py-3 px-4 text-left">Nama Menu</th>
                <th className="py-3 px-4 text-right">Porsi Terjual</th>
                <th className="py-3 px-4 text-right">Kontribusi Omzet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {topProducts.map((p, idx) => (
                <tr key={p.name} className="hover:bg-canvas/60">
                  <td className="py-3 px-4 font-bold text-primary tabular-nums">#{idx + 1}</td>
                  <td className="py-3 px-4 font-bold text-ink">{p.name}</td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums">{p.qty} porsi</td>
                  <td className="py-3 px-4 text-right font-extrabold tabular-nums text-ink">
                    {formatRupiah(p.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
