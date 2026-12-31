import { useState } from 'react';
import {
  Search,
  ChefHat,
  Eye,
  Printer,
  X,
  ArrowRight,
  Ban,
  Truck,
  Store,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import {
  ORDER_STATUS_META,
  ORDER_TRANSITIONS,
  PAYMENT_STATUS_META,
  DELIVERY_STATUS_META,
  formatDateID,
  formatDateTimeID,
  formatRupiah,
  formatShortDateID,
} from '../../utils/format';
import { Order, OrderStatus } from '../../types';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { FoodImage } from '../../components/common/FoodImage';
import { Button } from '../../components/ui/Button';

type OrderTab = 'ALL' | 'CONFIRM' | 'PROCESS' | 'READY_SHIP' | 'DONE' | 'CANCELLED';

export function AdminOrdersPage() {
  const { orders, payments, deliveries, updateOrderStatus } = useApp();

  const [tab, setTab] = useState<OrderTab>('ALL');
  const [query, setQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [kitchenView, setKitchenView] = useState(false);
  const [kitchenDate, setKitchenDate] = useState(TODAY_DATE);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [cancelOrderTarget, setCancelOrderTarget] = useState<Order | null>(null);
  const [returnStock, setReturnStock] = useState(true);
  const [printOrder, setPrintOrder] = useState<Order | null>(null);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const filteredOrders = orders.filter((o) => {
    if (tab === 'CONFIRM' && o.status !== 'PEMBAYARAN_BERHASIL' && o.status !== 'MENUNGGU_PEMBAYARAN') return false;
    if (tab === 'PROCESS' && o.status !== 'DIKONFIRMASI' && o.status !== 'DIPROSES') return false;
    if (tab === 'READY_SHIP' && o.status !== 'SIAP_DIAMBIL' && o.status !== 'DIKIRIM') return false;
    if (tab === 'DONE' && o.status !== 'SELESAI') return false;
    if (
      tab === 'CANCELLED' &&
      o.status !== 'DIBATALKAN' &&
      o.status !== 'KEDALUWARSA' &&
      o.status !== 'TIDAK_DIAMBIL'
    ) {
      return false;
    }
    if (serviceFilter !== 'ALL' && o.serviceType !== serviceFilter) return false;
    if (dateFilter && o.serviceDate !== dateFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      if (
        !o.orderNumber.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.customerPhone.includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  // Kitchen production aggregation
  const kitchenOrders = orders.filter(
    (o) =>
      o.serviceDate === kitchenDate &&
      ['PEMBAYARAN_BERHASIL', 'DIKONFIRMASI', 'DIPROSES', 'SIAP_DIAMBIL'].includes(o.status)
  );
  const kitchenSummaryMap = new Map<
    string,
    { productId: string; name: string; totalQty: number; notes: { orderNumber: string; qty: number; note: string }[] }
  >();
  for (const ord of kitchenOrders) {
    for (const item of ord.items) {
      const existing = kitchenSummaryMap.get(item.productId) || {
        productId: item.productId,
        name: item.productNameSnapshot,
        totalQty: 0,
        notes: [],
      };
      existing.totalQty += item.quantity;
      if (item.note) {
        existing.notes.push({
          orderNumber: ord.orderNumber,
          qty: item.quantity,
          note: item.note,
        });
      }
      kitchenSummaryMap.set(item.productId, existing);
    }
  }
  const kitchenSummary = Array.from(kitchenSummaryMap.values()).sort(
    (a, b) => b.totalQty - a.totalQty
  );

  const tabs: { key: OrderTab; label: string }[] = [
    { key: 'ALL', label: `Semua (${orders.length})` },
    {
      key: 'CONFIRM',
      label: `Perlu Konfirmasi (${orders.filter((o) => o.status === 'PEMBAYARAN_BERHASIL' || o.status === 'MENUNGGU_PEMBAYARAN').length})`,
    },
    {
      key: 'PROCESS',
      label: `Diproses (${orders.filter((o) => o.status === 'DIKONFIRMASI' || o.status === 'DIPROSES').length})`,
    },
    {
      key: 'READY_SHIP',
      label: `Siap / Dikirim (${orders.filter((o) => o.status === 'SIAP_DIAMBIL' || o.status === 'DIKIRIM').length})`,
    },
    { key: 'DONE', label: 'Selesai' },
    { key: 'CANCELLED', label: 'Batal / Kedaluwarsa' },
  ];

  const getNextPrimaryAction = (order: Order): { label: string; next: OrderStatus } | null => {
    const allowed = ORDER_TRANSITIONS[order.status] || [];
    if (order.status === 'PEMBAYARAN_BERHASIL') return { label: 'Konfirmasi Dapur', next: 'DIKONFIRMASI' };
    if (order.status === 'DIKONFIRMASI') return { label: 'Mulai Masak', next: 'DIPROSES' };
    if (order.status === 'DIPROSES') {
      return order.serviceType === 'PICKUP'
        ? { label: 'Siap Diambil', next: 'SIAP_DIAMBIL' }
        : { label: 'Tandai Dikirim', next: 'DIKIRIM' };
    }
    if (order.status === 'SIAP_DIAMBIL' || order.status === 'DIKIRIM') {
      return { label: 'Selesaikan Pesanan', next: 'SELESAI' };
    }
    if (allowed.length > 0 && allowed[0] !== 'DIBATALKAN') {
      return { label: ORDER_STATUS_META[allowed[0]].label, next: allowed[0] };
    }
    return null;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Order Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Pantau pesanan masuk, proses dapur, cetak nota, dan ubah status sesuai state machine.
          </p>
        </div>

        <Button
          variant={kitchenView ? 'primary' : 'secondary'}
          onClick={() => setKitchenView((v) => !v)}
          className="w-full sm:w-auto"
        >
          <ChefHat className="h-4 w-4" aria-hidden="true" />
          <span>{kitchenView ? 'Kembali ke Daftar Pesanan' : 'Tampilan Dapur (Rekap Masak)'}</span>
        </Button>
      </div>

      {kitchenView ? (
        /* Kitchen Production Summary */
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-line p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-ink">
                Rekapitulasi Produksi Dapur — {formatDateID(kitchenDate)}
              </h2>
              <p className="text-xs text-muted">
                Menghitung total porsi dari {kitchenOrders.length} pesanan aktif (sudah bayar / dikonfirmasi / dimasak).
              </p>
            </div>
            <label htmlFor="kitchen-date" className="sr-only">
              Tanggal produksi dapur
            </label>
            <input
              id="kitchen-date"
              type="date"
              value={kitchenDate}
              onChange={(e) => setKitchenDate(e.target.value)}
              className="h-12 rounded-xl border border-line px-3 text-base font-semibold sm:text-sm"
            />
          </div>

          {kitchenSummary.length === 0 ? (
            <div className="bg-white rounded-2xl border border-line p-10 text-center text-sm text-muted">
              Tidak ada jadwal produksi dapur aktif untuk tanggal {kitchenDate}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kitchenSummary.map((row) => (
                <div
                  key={row.productId}
                  className="bg-white rounded-2xl border border-line p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-bold text-ink">{row.name}</h3>
                    <span className="px-3 py-1 rounded-lg bg-primary-soft text-primary text-sm font-extrabold tabular-nums shrink-0">
                      {row.totalQty} porsi
                    </span>
                  </div>
                  {row.notes.length > 0 ? (
                    <div className="pt-2 border-t border-line space-y-1.5">
                      <p className="text-[11px] font-bold text-muted">Catatan Khusus Pelanggan:</p>
                      {row.notes.map((n, idx) => (
                        <p key={idx} className="text-xs text-ink bg-canvas px-2.5 py-1.5 rounded-lg">
                          <span className="font-mono font-bold text-primary">{n.orderNumber}</span> ({n.qty}x):{' '}
                          {n.note}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted pt-2 border-t border-line">
                      Tidak ada catatan khusus.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Normal Order Table View */
        <>
          {/* Status Tabs */}
          <div
            role="tablist"
            aria-label="Filter status pesanan"
            className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`min-h-11 shrink-0 rounded-full px-4 text-xs font-bold transition-colors ${
                  tab === t.key
                    ? 'bg-primary text-white'
                    : 'border border-line bg-white text-ink hover:bg-canvas'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3.5 sm:p-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <label htmlFor="admin-order-search" className="sr-only">
                Cari pesanan
              </label>
              <input
                id="admin-order-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nomor order (DR-...), nama, atau nomor WA..."
                className="h-12 w-full rounded-xl border border-line pl-10 pr-3 text-base sm:text-sm lg:h-11"
              />
            </div>
            <label htmlFor="admin-order-service" className="sr-only">
              Filter layanan
            </label>
            <select
              id="admin-order-service"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="h-12 rounded-xl border border-line bg-white px-3 text-base sm:text-sm lg:h-11"
            >
              <option value="ALL">Semua Layanan</option>
              <option value="PICKUP">Ambil di Tempat</option>
              <option value="INTERNAL">Kurir Toko</option>
              <option value="GOSEND">GoSend</option>
              <option value="SHOPEE_DELIVERY">Pengiriman Shopee</option>
            </select>
            <label htmlFor="admin-order-date" className="sr-only">
              Filter tanggal layanan
            </label>
            <input
              id="admin-order-date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-12 rounded-xl border border-line px-3 text-base sm:text-sm lg:h-11"
            />
            {dateFilter && (
              <Button variant="secondary" size="sm" onClick={() => setDateFilter('')}>
                Reset Tanggal
              </Button>
            )}
          </div>

          {/* Mobile: record cards */}
          <div className="space-y-3 md:hidden">
            {filteredOrders.length === 0 && (
              <p className="rounded-2xl border border-line bg-white p-6 text-center text-sm text-muted">
                Tidak ada pesanan yang cocok dengan filter saat ini.
              </p>
            )}
            {filteredOrders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              const pay = payments.find((p) => p.orderId === order.id);
              const payMeta = pay ? PAYMENT_STATUS_META[pay.status] : null;
              const primaryAction = getNextPrimaryAction(order);
              return (
                <article key={order.id} className="rounded-2xl border border-line bg-white p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-ink">{order.orderNumber}</p>
                      <p className="mt-0.5 truncate text-sm font-bold text-ink">{order.customerName}</p>
                      <p className="text-[11px] tabular-nums text-muted">{order.customerPhone}</p>
                    </div>
                    <span className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold ${meta.bg} ${meta.text}`}>
                      {meta.label}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1 font-semibold text-ink">
                      {order.serviceType === 'PICKUP' ? (
                        <Store className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      ) : (
                        <Truck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      )}
                      {order.serviceType}
                    </span>
                    <span className="tabular-nums">
                      {formatShortDateID(order.serviceDate)} • {order.slotLabel}
                    </span>
                    <span className="tabular-nums">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} item
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-extrabold tabular-nums text-ink">
                      {formatRupiah(order.totalAmount)}
                    </span>
                    {payMeta ? (
                      <span className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${payMeta.bg} ${payMeta.text}`}>
                        {pay?.method} • {payMeta.label}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {primaryAction ? (
                      <Button
                        size="sm"
                        className="col-span-2"
                        onClick={() => updateOrderStatus(order.id, primaryAction.next)}
                      >
                        <span>{primaryAction.label}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    ) : null}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedOrderId(order.id)}
                      className={primaryAction ? '' : 'col-span-2'}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Detail</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setPrintOrder(order)}>
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Cetak Nota</span>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Orders Table (desktop) */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line bg-canvas text-xs font-bold text-muted">
                  <tr>
                    <th className="px-4 py-3 text-left">Order</th>
                    <th className="py-3 px-4 text-left">Pelanggan</th>
                    <th className="py-3 px-4 text-left">Layanan & Jadwal</th>
                    <th className="py-3 px-4 text-right">Total</th>
                    <th className="py-3 px-4 text-left">Pembayaran</th>
                    <th className="py-3 px-4 text-left">Status Order</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-muted">
                        Tidak ada pesanan yang cocok dengan filter saat ini.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const meta = ORDER_STATUS_META[order.status];
                      const pay = payments.find((p) => p.orderId === order.id);
                      const payMeta = pay ? PAYMENT_STATUS_META[pay.status] : null;
                      const primaryAction = getNextPrimaryAction(order);

                      return (
                        <tr key={order.id} className="hover:bg-canvas/60">
                          <td className="py-3 px-4">
                            <p className="whitespace-nowrap font-mono text-xs font-bold text-ink">
                              {order.orderNumber}
                            </p>
                            <p className="text-[11px] text-muted tabular-nums">
                              {order.items.reduce((s, i) => s + i.quantity, 0)} item
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-ink">{order.customerName}</p>
                            <p className="text-[11px] text-muted tabular-nums">{order.customerPhone}</p>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <span className="inline-flex items-center gap-1 font-semibold text-ink">
                              {order.serviceType === 'PICKUP' ? (
                                <Store className="w-3.5 h-3.5 text-primary" />
                              ) : (
                                <Truck className="w-3.5 h-3.5 text-primary" />
                              )}
                              {order.serviceType}
                            </span>
                            <p className="text-[11px] text-muted tabular-nums">
                              {formatShortDateID(order.serviceDate)} • {order.slotLabel}
                            </p>
                          </td>
                          <td className="whitespace-nowrap py-3 px-4 text-right font-bold tabular-nums text-ink">
                            {formatRupiah(order.totalAmount)}
                          </td>
                          <td className="py-3 px-4">
                            {payMeta ? (
                              <span
                                className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold ${payMeta.bg} ${payMeta.text}`}
                              >
                                {pay?.method} • {payMeta.label}
                              </span>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-bold ${meta.bg} ${meta.text}`}
                            >
                              {meta.label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              {primaryAction && (
                                <button
                                  type="button"
                                  onClick={() => updateOrderStatus(order.id, primaryAction.next)}
                                  className="inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg bg-primary px-3 text-[11px] font-bold text-white transition-colors hover:bg-primary-hover active:scale-[0.97]"
                                >
                                  <span>{primaryAction.label}</span>
                                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedOrderId(order.id)}
                                aria-label={`Detail pesanan ${order.orderNumber}`}
                                className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:text-primary"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPrintOrder(order)}
                                aria-label={`Cetak nota ${order.orderNumber}`}
                                className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:text-ink"
                              >
                                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Right Slide-Over Order Detail Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 backdrop-blur-[2px] sm:items-stretch sm:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail pesanan ${selectedOrder.orderNumber}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedOrderId(null);
          }}
        >
          <div className="h-[92dvh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-3xl border-line bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl sm:h-full sm:space-y-5 sm:rounded-none sm:border-l sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold text-primary">
                  {selectedOrder.orderNumber}
                </p>
                <h2 className="text-lg font-bold text-ink">{selectedOrder.customerName}</h2>
                <p className="text-xs text-muted">
                  {selectedOrder.customerPhone} • {selectedOrder.isGuest ? 'Guest' : 'Member'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Tutup detail pesanan"
                className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="bg-canvas rounded-2xl border border-line p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted">Status Saat Ini</span>
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                    ORDER_STATUS_META[selectedOrder.status].bg
                  } ${ORDER_STATUS_META[selectedOrder.status].text}`}
                >
                  {ORDER_STATUS_META[selectedOrder.status].label}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(ORDER_TRANSITIONS[selectedOrder.status] || [])
                  .filter((st) => st !== 'DIBATALKAN')
                  .map((nextSt) => (
                    <Button
                      key={nextSt}
                      size="sm"
                      onClick={() => updateOrderStatus(selectedOrder.id, nextSt)}
                    >
                      Ubah ke {ORDER_STATUS_META[nextSt].label}
                    </Button>
                  ))}

                {(ORDER_TRANSITIONS[selectedOrder.status] || []).includes('DIBATALKAN') && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setReturnStock(selectedOrder.status === 'MENUNGGU_PEMBAYARAN' || selectedOrder.status === 'PEMBAYARAN_BERHASIL');
                      setCancelOrderTarget(selectedOrder);
                    }}
                    className="border-brick/30 bg-error-soft text-brick hover:border-brick hover:bg-error-soft hover:text-brick"
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Batalkan Pesanan</span>
                  </Button>
                )}

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPrintOrder(selectedOrder)}
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cetak Nota</span>
                </Button>
              </div>
            </div>

            {/* Delivery & Schedule */}
            {(() => {
              const del = deliveries.find((d) => d.orderId === selectedOrder.id);
              return (
                <div className="rounded-2xl border border-line p-4 space-y-2 text-xs">
                  <h3 className="font-bold text-ink">Jadwal & Pengiriman</h3>
                  <p className="text-muted">
                    Tanggal Layanan:{' '}
                    <strong className="text-ink">
                      {formatDateID(selectedOrder.serviceDate)} ({selectedOrder.slotLabel})
                    </strong>
                  </p>
                  {del && (
                    <>
                      <p className="text-muted">
                        Metode: <strong className="text-ink">{del.methodNameSnapshot}</strong> (
                        {DELIVERY_STATUS_META[del.status].label})
                      </p>
                      <p className="text-muted">Alamat: {del.addressText}</p>
                      {del.pickupCode && (
                        <p className="text-primary font-bold">
                          Kode Pickup: <span className="font-mono">{del.pickupCode}</span>
                        </p>
                      )}
                      {del.courierNameSnapshot && (
                        <p className="text-leaf-strong font-semibold">
                          Kurir: {del.courierNameSnapshot} ({del.courierPhoneSnapshot}) — {del.plateSnapshot}
                        </p>
                      )}
                    </>
                  )}
                </div>
              );
            })()}

            {/* Items */}
            <div className="rounded-2xl border border-line p-4 space-y-3">
              <h3 className="text-xs font-bold text-ink">Item Pesanan</h3>
              <div className="space-y-2.5">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 text-xs">
                    <FoodImage
                      src={item.imageSnapshot}
                      alt={item.productNameSnapshot}
                      className="w-11 h-9 rounded-lg object-cover border border-line shrink-0"
                    />
                    <div className="flex-1">
                      <p className="font-bold text-ink">
                        {item.quantity}x {item.productNameSnapshot}
                      </p>
                      {item.note && (
                        <p className="text-[11px] text-primary">Catatan: {item.note}</p>
                      )}
                    </div>
                    <p className="font-bold tabular-nums text-ink">
                      {formatRupiah(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-line space-y-1 text-xs tabular-nums">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatRupiah(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountTotal > 0 && (
                  <div className="flex justify-between text-leaf-strong">
                    <span>Diskon ({selectedOrder.voucherCode})</span>
                    <span>-{formatRupiah(selectedOrder.discountTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>Ongkos Kirim</span>
                  <span>{formatRupiah(selectedOrder.shippingFee - selectedOrder.shippingDiscount)}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-ink pt-1">
                  <span>Total Bayar</span>
                  <span className="text-primary">{formatRupiah(selectedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Status History */}
            <div className="rounded-2xl border border-line p-4 space-y-2">
              <h3 className="text-xs font-bold text-ink">Riwayat Status</h3>
              <div className="space-y-2">
                {selectedOrder.statusHistory.map((h) => (
                  <div key={h.id} className="text-xs border-b border-line last:border-0 pb-2 last:pb-0">
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-ink">
                        {ORDER_STATUS_META[h.toStatus].label}
                      </span>
                      <span className="text-[11px] text-muted tabular-nums">
                        {formatDateTimeID(h.createdAt)}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted">
                      Oleh: {h.actorName} {h.reason ? `• ${h.reason}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal with BR-11 returnStock checkbox */}
      <ConfirmModal
        open={Boolean(cancelOrderTarget)}
        title={`Batalkan Pesanan ${cancelOrderTarget?.orderNumber}?`}
        description="Pesanan yang sudah dibayar akan otomatis menandai transaksi pembayaran sebagai Refund Required."
        confirmLabel="Batalkan Pesanan"
        variant="danger"
        requireReason
        reasonLabel="Alasan Pembatalan"
        reasonPlaceholder="Contoh: Permintaan pelanggan / bahan baku habis..."
        onCancel={() => setCancelOrderTarget(null)}
        onConfirm={(reason) => {
          if (cancelOrderTarget) {
            updateOrderStatus(cancelOrderTarget.id, 'DIBATALKAN', reason, returnStock);
          }
          setCancelOrderTarget(null);
        }}
      >
        <label className="flex items-start gap-2.5 p-3 mb-3 rounded-xl bg-canvas border border-line text-xs text-ink">
          <input
            type="checkbox"
            checked={returnStock}
            onChange={(e) => setReturnStock(e.target.checked)}
            className="mt-0.5 accent-primary"
          />
          <span>
            <strong>Kembalikan kuota stok ke inventori (RETURN)</strong> — Centang hanya jika makanan belum mulai dimasak (BR-11).
          </span>
        </label>
      </ConfirmModal>

      {/* Printable Kitchen/Order Nota Modal */}
      {printOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Nota pesanan ${printOrder.orderNumber}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPrintOrder(null);
          }}
        >
          <div className="max-h-[92dvh] w-full max-w-sm space-y-4 overflow-y-auto rounded-t-3xl border border-line bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-6">
            <div className="text-center border-b border-dashed border-line pb-3">
              <p className="font-editorial text-lg font-bold text-ink">Suapan Pertama</p>
              <p className="text-[11px] text-muted">Nota Dapur & Pengiriman</p>
              <p className="font-mono text-sm font-bold text-primary mt-1">
                {printOrder.orderNumber}
              </p>
            </div>
            <div className="text-xs space-y-1">
              <p>
                <strong>Pemesan:</strong> {printOrder.customerName} ({printOrder.customerPhone})
              </p>
              <p>
                <strong>Tanggal Layanan:</strong> {printOrder.serviceDate} • {printOrder.slotLabel}
              </p>
              <p>
                <strong>Layanan:</strong> {printOrder.serviceType}
              </p>
              {printOrder.customerNote && (
                <p className="text-primary">
                  <strong>Catatan Order:</strong> {printOrder.customerNote}
                </p>
              )}
            </div>
            <div className="border-y border-dashed border-line py-3 space-y-2 text-xs">
              {printOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <div>
                    <p className="font-bold text-ink">
                      {item.quantity}x {item.productNameSnapshot}
                    </p>
                    {item.note && <p className="text-[11px] text-muted">- {item.note}</p>}
                  </div>
                  <span className="font-bold tabular-nums">{formatRupiah(item.lineTotal)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm font-extrabold text-ink tabular-nums">
              <span>TOTAL</span>
              <span>{formatRupiah(printOrder.totalAmount)}</span>
            </div>
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
              <Button variant="secondary" onClick={() => setPrintOrder(null)} className="flex-1">
                Tutup
              </Button>
              <Button onClick={() => window.print()} className="flex-1">
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Cetak</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
