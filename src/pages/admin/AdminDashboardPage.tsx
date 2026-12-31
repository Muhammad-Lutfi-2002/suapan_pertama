import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Wallet,
  ShoppingBag,
  Users,
  Clock,
  ChefHat,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import { formatDateTimeID, formatRupiah, ORDER_STATUS_META } from '../../utils/format';

const WEEKLY_SALES_SERIES = [
  { day: '22 Nov', revenue: 780000, orders: 7 },
  { day: '23 Nov', revenue: 920000, orders: 9 },
  { day: '24 Nov', revenue: 640000, orders: 6 },
  { day: '25 Nov', revenue: 1120000, orders: 11 },
  { day: '26 Nov', revenue: 980000, orders: 9 },
  { day: '27 Nov', revenue: 1290000, orders: 12 },
  { day: '28 Nov', revenue: 865000, orders: 8 },
];

export function AdminDashboardPage() {
  const {
    orders,
    customers,
    products,
    inventory,
    deliveries,
    auditLogs,
    resetDemoData,
  } = useApp();

  const paidOrders = orders.filter(
    (o) => !['MENUNGGU_PEMBAYARAN', 'DIBATALKAN', 'KEDALUWARSA'].includes(o.status)
  );
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const todayOrders = orders.filter((o) => o.serviceDate === TODAY_DATE);
  const pendingOrders = orders.filter(
    (o) => o.status === 'MENUNGGU_PEMBAYARAN' || o.status === 'PEMBAYARAN_BERHASIL'
  );
  const processingOrders = orders.filter(
    (o) => o.status === 'DIKONFIRMASI' || o.status === 'DIPROSES' || o.status === 'DIKIRIM' || o.status === 'SIAP_DIAMBIL'
  );
  const completedOrders = orders.filter((o) => o.status === 'SELESAI');

  const lowStockItems = inventory
    .filter((i) => i.serviceDate === TODAY_DATE && i.quotaTotal - i.soldQty - i.reservedQty <= i.minStock)
    .map((inv) => ({
      inv,
      product: products.find((p) => p.id === inv.productId),
      available: Math.max(0, inv.quotaTotal - inv.soldQty - inv.reservedQty),
    }))
    .filter((x) => Boolean(x.product));

  const unassignedDeliveries = deliveries.filter(
    (d) => d.methodCode !== 'PICKUP' && d.status === 'UNASSIGNED'
  );

  const bestSellers = products
    .filter((p) => !p.isArchived)
    .slice(0, 5);

  const statCards = [
    {
      label: 'Total Pendapatan (Terverifikasi)',
      value: formatRupiah(totalRevenue),
      icon: Wallet,
      color: 'text-leaf-strong',
      bg: 'bg-leaf-soft',
    },
    {
      label: 'Pesanan Hari Ini',
      value: String(todayOrders.length),
      icon: ShoppingBag,
      color: 'text-primary',
      bg: 'bg-primary-soft',
    },
    {
      label: 'Total Customer',
      value: String(customers.length),
      icon: Users,
      color: 'text-info',
      bg: 'bg-info-soft',
    },
    {
      label: 'Pesanan Pending / Baru',
      value: String(pendingOrders.length),
      icon: Clock,
      color: 'text-saffron-strong',
      bg: 'bg-saffron-soft',
    },
    {
      label: 'Sedang Diproses / Kirim',
      value: String(processingOrders.length),
      icon: ChefHat,
      color: 'text-primary',
      bg: 'bg-primary-soft',
    },
    {
      label: 'Pesanan Selesai',
      value: String(completedOrders.length),
      icon: CheckCircle2,
      color: 'text-leaf-strong',
      bg: 'bg-leaf-soft',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="text-xs text-muted mt-0.5">
            Ringkasan operasional dapur, pesanan aktif, stok harian, dan tren penjualan.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-xl border border-line bg-white px-3.5 text-xs font-semibold text-muted transition-colors hover:bg-canvas sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Data Simulasi</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-line p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted leading-snug">
                  {card.label}
                </span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${card.bg} ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl font-extrabold text-ink tabular-nums">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Operational Alerts */}
      {(lowStockItems.length > 0 || unassignedDeliveries.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {unassignedDeliveries.length > 0 && (
            <Link
              to="/admin/deliveries"
              className="p-4 rounded-2xl bg-saffron-soft/60 border border-saffron/50 flex items-center justify-between gap-3 hover:bg-saffron-soft/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-saffron-strong shrink-0" />
                <div>
                  <p className="text-sm font-bold text-ink">
                    {unassignedDeliveries.length} Pengiriman Belum Ada Kurir
                  </p>
                  <p className="text-xs text-muted">
                    Tugaskan kurir internal atau input referensi GoSend manual.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-ink shrink-0" />
            </Link>
          )}
          {lowStockItems.length > 0 && (
            <Link
              to="/admin/inventory"
              className="p-4 rounded-2xl bg-primary-soft border border-primary/20 flex items-center justify-between gap-3 hover:bg-primary-soft/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <p className="text-sm font-bold text-ink">
                    {lowStockItems.length} Menu Kuota Menipis / Habis Hari Ini
                  </p>
                  <p className="text-xs text-muted">
                    {lowStockItems.map((x) => `${x.product?.name} (${x.available})`).join(', ')}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-ink shrink-0" />
            </Link>
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-line p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-ink">Grafik Pendapatan (7 Hari Terakhir)</h2>
              <p className="text-xs text-muted">Hanya menghitung transaksi berhasil dibayar</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_SALES_SERIES}>
                <defs>
                  <linearGradient id="pinkRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--color-muted)' }}
                />
                <Tooltip
                  formatter={(value) => [formatRupiah(Number(value ?? 0)), 'Pendapatan']}
                  contentStyle={{ borderRadius: 12, borderColor: 'var(--color-line)', fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value) => formatRupiah(Number(value))}
                  contentStyle={{ borderRadius: 12, borderColor: 'var(--color-line)', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Pendapatan"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#pinkRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-line p-5">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-ink">Volume Transaksi Harian</h2>
            <p className="text-xs text-muted">Jumlah pesanan selesai / dibayar</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_SALES_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: 'var(--color-line)', fontSize: 12 }}
                />
                <Bar dataKey="orders" name="Pesanan" fill="var(--color-terracotta)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Orders, Best Sellers, Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-line p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Pesanan Terbaru</h2>
            <Link
              to="/admin/orders"
              className="-my-2 inline-flex min-h-11 items-center px-2 text-xs font-bold text-primary hover:underline"
            >
              Kelola Pesanan
            </Link>
          </div>
          <div className="divide-y divide-line">
            {orders.slice(0, 5).map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              return (
                <div key={order.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-mono font-bold text-ink">{order.orderNumber}</p>
                    <p className="text-muted">
                      {order.customerName} · {order.slotLabel}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-ink tabular-nums">
                      {formatRupiah(order.totalAmount)}
                    </p>
                    <span className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${meta.bg} ${meta.text}`}>
                      {meta.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-2xl border border-line p-5 space-y-4">
          <h2 className="text-sm font-bold text-ink">Best Seller</h2>
          <div className="space-y-3">
            {bestSellers.map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center text-[11px] shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-ink truncate">{p.name}</span>
                </div>
                <span className="font-bold text-muted tabular-nums shrink-0">
                  {formatRupiah(p.basePrice)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-2xl border border-line p-5 space-y-4">
          <h2 className="text-sm font-bold text-ink">Aktivitas Terbaru</h2>
          <div className="space-y-3">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="text-xs border-b border-line/60 pb-2.5 last:border-b-0">
                <p className="font-bold text-ink">{log.action}</p>
                <p className="text-muted line-clamp-2">{log.detail}</p>
                <p className="text-[10px] text-muted mt-0.5">
                  {log.actorName} · {formatDateTimeID(log.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
