import { useState } from 'react';
import { AlertTriangle, SlidersHorizontal, History } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DAY3_DATE, TODAY_DATE, TOMORROW_DATE } from '../../data/mockData';
import { formatDateTimeID, formatShortDateID } from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { InventoryRecord } from '../../types';

export function AdminInventoryPage() {
  const { products, inventory, stockMovements, adjustInventory } = useApp();

  const [dateFilter, setDateFilter] = useState(TODAY_DATE);
  const [activeTab, setActiveTab] = useState<'STOCK' | 'MOVEMENTS'>('STOCK');

  // Adjust modal
  const [adjustTarget, setAdjustTarget] = useState<InventoryRecord | null>(null);
  const [delta, setDelta] = useState<number>(5);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');

  const filteredInventory = inventory.filter((i) =>
    dateFilter === 'ALL' ? true : i.serviceDate === dateFilter
  );

  const openAdjust = (rec: InventoryRecord) => {
    setAdjustTarget(rec);
    setDelta(5);
    setReason('');
    setErr('');
  };

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    if (!reason.trim()) {
      setErr('Alasan penyesuaian wajib diisi (BR-25).');
      return;
    }
    const ok = adjustInventory(adjustTarget.productId, adjustTarget.serviceDate, delta, reason.trim());
    if (ok) {
      setAdjustTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Inventory & Quota Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Sumber tunggal stok harian (kuota, terjual, ditahan checkout, sisa tersedia) dan audit pergerakan stok.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white border border-line p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('STOCK')}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition-colors ${
              activeTab === 'STOCK' ? 'bg-primary text-white' : 'text-muted'
            }`}
          >
            Tabel Stok & Kuota
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('MOVEMENTS')}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition-colors inline-flex items-center gap-1 ${
              activeTab === 'MOVEMENTS' ? 'bg-primary text-white' : 'text-muted'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Riwayat Pergerakan ({stockMovements.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'STOCK' ? (
        <>
          {/* Date filter */}
          <div className="bg-white rounded-2xl border border-line p-4 flex flex-wrap items-center gap-2">
            {[
              { val: TODAY_DATE, label: `Hari Ini (${TODAY_DATE.slice(5)})` },
              { val: TOMORROW_DATE, label: `Besok (${TOMORROW_DATE.slice(5)})` },
              { val: DAY3_DATE, label: `Lusa (${DAY3_DATE.slice(5)})` },
              { val: 'ALL', label: 'Semua Tanggal' },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setDateFilter(opt.val)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                  dateFilter === opt.val
                    ? 'bg-primary text-white'
                    : 'bg-canvas border border-line text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
            <input
              type="date"
              value={dateFilter === 'ALL' ? '' : dateFilter}
              onChange={(e) => setDateFilter(e.target.value || 'ALL')}
              className="h-9 px-3 rounded-xl border border-line text-xs ml-auto"
            />
          </div>

          <div className="bg-white rounded-2xl border border-line overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
                  <tr>
                    <th className="py-3 px-4 text-left">Produk</th>
                    <th className="py-3 px-4 text-left">Tanggal Layanan</th>
                    <th className="py-3 px-4 text-right">Kuota Total</th>
                    <th className="py-3 px-4 text-right">Terjual</th>
                    <th className="py-3 px-4 text-right">Ditahan (Pending)</th>
                    <th className="py-3 px-4 text-right">Tersedia</th>
                    <th className="py-3 px-4 text-left">Kondisi</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredInventory.map((rec) => {
                    const prod = products.find((p) => p.id === rec.productId);
                    if (!prod) return null;
                    const available = Math.max(0, rec.quotaTotal - rec.soldQty - rec.reservedQty);
                    const isLow = available <= rec.minStock;
                    return (
                      <tr key={rec.id} className="hover:bg-canvas/60">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <FoodImage
                              src={prod.image}
                              alt={prod.name}
                              className="w-11 h-9 rounded-lg object-cover border border-line shrink-0"
                            />
                            <span className="font-bold text-ink">{prod.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-muted tabular-nums">
                          {formatShortDateID(rec.serviceDate)}
                        </td>
                        <td className="py-3 px-4 text-right font-bold tabular-nums">{rec.quotaTotal}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-leaf-strong font-semibold">
                          {rec.soldQty}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums text-muted">
                          {rec.reservedQty}
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold tabular-nums text-ink">
                          {available}
                        </td>
                        <td className="py-3 px-4">
                          {available === 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brick-soft text-brick text-[11px] font-bold">
                              Habis
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-saffron-soft text-saffron-strong text-[11px] font-bold">
                              <AlertTriangle className="w-3 h-3" /> Menipis
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-leaf-soft text-leaf-strong text-[11px] font-bold">
                              Aman
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openAdjust(rec)}
                            className="px-3 py-1.5 rounded-lg border border-line text-xs font-bold text-ink hover:border-primary hover:text-primary inline-flex items-center gap-1"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>Sesuaikan Stok</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Stock Movements History Table */
        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
                <tr>
                  <th className="py-3 px-4 text-left">Waktu</th>
                  <th className="py-3 px-4 text-left">Menu</th>
                  <th className="py-3 px-4 text-left">Tipe</th>
                  <th className="py-3 px-4 text-right">Jumlah</th>
                  <th className="py-3 px-4 text-right">Sisa Setelahnya</th>
                  <th className="py-3 px-4 text-left">Order / Alasan</th>
                  <th className="py-3 px-4 text-left">Aktor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stockMovements.map((m) => {
                  const prod = products.find((p) => p.id === m.productId);
                  return (
                    <tr key={m.id} className="hover:bg-canvas/60 text-xs">
                      <td className="py-3 px-4 text-muted tabular-nums">
                        {formatDateTimeID(m.createdAt)}
                      </td>
                      <td className="py-3 px-4 font-bold text-ink">
                        {prod?.name || m.productId}
                        <span className="block text-[11px] font-normal text-muted">
                          Tgl: {m.serviceDate}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                            m.type === 'COMMIT'
                              ? 'bg-leaf-soft text-leaf-strong'
                              : m.type === 'RESERVE'
                              ? 'bg-saffron-soft text-saffron-strong'
                              : m.type === 'RELEASE' || m.type === 'RETURN'
                              ? 'bg-info-soft text-info'
                              : 'bg-primary-soft text-primary'
                          }`}
                        >
                          {m.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold tabular-nums">
                        {m.qty > 0 ? `+${m.qty}` : m.qty}
                      </td>
                      <td className="py-3 px-4 text-right font-bold tabular-nums text-ink">
                        {m.balanceAfter}
                      </td>
                      <td className="py-3 px-4 text-muted">
                        {m.orderNumber && (
                          <span className="font-mono font-bold text-primary mr-1">
                            {m.orderNumber}
                          </span>
                        )}
                        {m.reason}
                      </td>
                      <td className="py-3 px-4 text-ink">{m.actorName}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Adjust Modal (BR-25) */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleAdjust}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">Penyesuaian Kuota Stok (BR-25)</h3>
            <div className="p-3 rounded-xl bg-canvas border border-line text-xs space-y-1">
              <p className="font-bold text-ink">
                {products.find((p) => p.id === adjustTarget.productId)?.name}
              </p>
              <p className="text-muted tabular-nums">
                Tanggal: {adjustTarget.serviceDate} • Kuota Saat Ini: {adjustTarget.quotaTotal} (Terjual{' '}
                {adjustTarget.soldQty}, Ditahan {adjustTarget.reservedQty})
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Perubahan Kuota (+/-)
              </label>
              <input
                type="number"
                value={delta}
                onChange={(e) => setDelta(Number(e.target.value))}
                required
                className="w-full h-10 px-3 rounded-xl border border-line text-sm font-bold tabular-nums"
              />
              <p className="text-[11px] text-muted mt-1 tabular-nums">
                Kuota baru menjadi: <strong>{adjustTarget.quotaTotal + delta}</strong> porsi
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Alasan Penyesuaian <span className="text-brick">*</span>
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setErr('');
                }}
                placeholder="Contoh: Tambahan stok bahan baku pagi / bahan tidak layak olah..."
                className="w-full p-3 rounded-xl border border-line text-sm"
              />
              {err && <p className="text-xs text-brick mt-1">{err}</p>}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan Penyesuaian
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
