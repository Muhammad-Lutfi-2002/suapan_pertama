import { useState } from 'react';
import { CalendarDays, Copy, Plus, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DAY3_DATE, TODAY_DATE, TOMORROW_DATE } from '../../data/mockData';
import { formatDateID, formatRupiah } from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { DailyMenu } from '../../types';

export function AdminTodayMenuPage() {
  const {
    products,
    dailyMenus,
    inventory,
    upsertDailyMenu,
    copyDailyMenus,
    toggleDailyMenuStatus,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState(TODAY_DATE);
  const [copySourceDate, setCopySourceDate] = useState(TODAY_DATE);

  // Add / edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState('');
  const [dailyPrice, setDailyPrice] = useState<string>('');
  const [quotaTotal, setQuotaTotal] = useState<number>(20);
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('17:00');
  const [menuStatus, setMenuStatus] = useState<DailyMenu['status']>('TERSEDIA');

  const activeProducts = products.filter((p) => p.isActive && !p.isArchived);
  const dateMenus = dailyMenus
    .filter((dm) => dm.menuDate === selectedDate)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const openAddModal = () => {
    const unused = activeProducts.find(
      (p) => !dateMenus.some((dm) => dm.productId === p.id)
    );
    const target = unused || activeProducts[0];
    if (!target) return;
    setEditProductId(target.id);
    setDailyPrice('');
    setQuotaTotal(target.defaultDailyQuota || 20);
    setOpenTime('08:00');
    setCloseTime('17:00');
    setMenuStatus('TERSEDIA');
    setModalOpen(true);
  };

  const openEditModal = (dm: DailyMenu) => {
    const inv = inventory.find(
      (i) => i.productId === dm.productId && i.serviceDate === dm.menuDate
    );
    setEditProductId(dm.productId);
    setDailyPrice(dm.dailyPrice ? String(dm.dailyPrice) : '');
    setQuotaTotal(inv?.quotaTotal ?? 20);
    setOpenTime(dm.openTime);
    setCloseTime(dm.closeTime);
    setMenuStatus(dm.status);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProductId) return;
    const parsedDailyPrice = dailyPrice.trim() ? Number(dailyPrice) : undefined;
    const existing = dateMenus.find((d) => d.productId === editProductId);

    upsertDailyMenu(
      {
        id: existing?.id,
        productId: editProductId,
        menuDate: selectedDate,
        dailyPrice: parsedDailyPrice && parsedDailyPrice > 0 ? parsedDailyPrice : undefined,
        openTime,
        closeTime,
        status: menuStatus,
        sortOrder: existing?.sortOrder ?? dateMenus.length + 1,
        isActive: true,
      },
      Math.max(1, quotaTotal)
    );
    setModalOpen(false);
  };

  const presetDates = [
    { value: TODAY_DATE, label: 'Hari Ini' },
    { value: TOMORROW_DATE, label: 'Besok' },
    { value: DAY3_DATE, label: 'Lusa' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Today&apos;s Menu Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Jadwalkan menu harian, kuota porsi, harga harian khusus, dan jam buka per tanggal layanan.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="self-start md:self-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Menu ke Tanggal Ini</span>
        </button>
      </div>

      {/* Date Selector & Copy Tool */}
      <div className="bg-white rounded-2xl border border-line p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {presetDates.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setSelectedDate(d.value)}
              className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors ${
                selectedDate === d.value
                  ? 'bg-primary text-white'
                  : 'bg-canvas text-ink border border-line hover:bg-primary-soft'
              }`}
            >
              {d.label} ({d.value.slice(5)})
            </button>
          ))}
          <div className="flex items-center gap-2 ml-1">
            <CalendarDays className="w-4 h-4 text-primary" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-9 px-3 rounded-xl border border-line text-xs font-semibold text-ink"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-line">
          <span className="text-xs text-muted">Salin dari tanggal:</span>
          <input
            type="date"
            value={copySourceDate}
            onChange={(e) => setCopySourceDate(e.target.value)}
            className="h-9 px-2.5 rounded-xl border border-line text-xs text-ink"
          />
          <button
            type="button"
            onClick={() => copyDailyMenus(copySourceDate, selectedDate)}
            disabled={copySourceDate === selectedDate}
            className="px-3.5 py-2 rounded-xl border border-line bg-canvas hover:bg-primary-soft disabled:opacity-50 text-xs font-bold text-ink inline-flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5 text-primary" />
            <span>Salin ke {selectedDate.slice(5)}</span>
          </button>
        </div>
      </div>

      {/* Active Date Heading */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-ink">
          Jadwal Menu: <span className="text-primary">{formatDateID(selectedDate)}</span>
        </p>
        <span className="text-xs text-muted tabular-nums">
          Total {dateMenus.length} menu terjadwal
        </span>
      </div>

      {/* Menu Grid / Table */}
      {dateMenus.length === 0 ? (
        <div className="bg-white rounded-2xl border border-line p-10 text-center space-y-3">
          <p className="text-sm font-bold text-ink">Belum ada menu terjadwal untuk tanggal ini.</p>
          <p className="text-xs text-muted">
            Tambahkan menu satu per satu atau salin jadwal dari tanggal lain.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-md bg-primary text-white text-xs font-bold"
            >
              Tambah Menu
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
                <tr>
                  <th className="py-3 px-4 text-left">Menu</th>
                  <th className="py-3 px-4 text-right">Harga Berlaku</th>
                  <th className="py-3 px-4 text-left">Jam Jual</th>
                  <th className="py-3 px-4 text-left">Progres Kuota</th>
                  <th className="py-3 px-4 text-left">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {dateMenus.map((dm) => {
                  const prod = products.find((p) => p.id === dm.productId);
                  if (!prod) return null;
                  const inv = inventory.find(
                    (i) => i.productId === dm.productId && i.serviceDate === dm.menuDate
                  );
                  const total = inv?.quotaTotal ?? prod.defaultDailyQuota;
                  const sold = inv?.soldQty ?? 0;
                  const reserved = inv?.reservedQty ?? 0;
                  const remaining = Math.max(0, total - sold - reserved);
                  const pct = total > 0 ? Math.min(100, Math.round(((sold + reserved) / total) * 100)) : 0;
                  const activePrice = dm.dailyPrice && dm.dailyPrice > 0 ? dm.dailyPrice : prod.promoPrice || prod.basePrice;

                  return (
                    <tr key={dm.id} className="hover:bg-canvas/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <FoodImage
                            src={prod.image}
                            alt={prod.name}
                            className="w-12 h-9 rounded-lg object-cover border border-line shrink-0"
                          />
                          <div>
                            <p className="font-bold text-ink">{prod.name}</p>
                            <p className="text-[11px] text-muted">
                              Normal: <span className="tabular-nums">{formatRupiah(prod.basePrice)}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-bold tabular-nums">
                        <span className="text-primary">{formatRupiah(activePrice)}</span>
                        {dm.dailyPrice && (
                          <span className="block text-[10px] text-leaf-strong font-semibold">
                            Harga Harian
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-muted tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {dm.openTime} – {dm.closeTime}
                        </span>
                      </td>
                      <td className="py-3 px-4 w-56">
                        <div className="flex items-center justify-between text-[11px] font-semibold mb-1 tabular-nums">
                          <span className="text-ink">
                            Sisa {remaining} / {total}
                          </span>
                          <span className="text-muted">
                            Terjual {sold}{reserved > 0 ? ` (+${reserved} hold)` : ''}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-sunken overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              remaining === 0 ? 'bg-brick' : 'bg-primary'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1 bg-canvas p-1 rounded-lg border border-line">
                          {(['TERSEDIA', 'HABIS', 'DITUTUP'] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => toggleDailyMenuStatus(dm.id, st)}
                              className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors ${
                                dm.status === st
                                  ? st === 'TERSEDIA'
                                    ? 'bg-leaf-soft text-leaf-strong'
                                    : st === 'HABIS'
                                    ? 'bg-brick-soft text-brick'
                                    : 'bg-ink text-white'
                                  : 'text-muted hover:text-ink'
                              }`}
                            >
                              {st === 'TERSEDIA' ? (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Tersedia
                                </span>
                              ) : st === 'HABIS' ? (
                                <span className="inline-flex items-center gap-1">
                                  <XCircle className="w-3 h-3" /> Habis
                                </span>
                              ) : (
                                'Tutup'
                              )}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(dm)}
                          className="px-3 py-1.5 rounded-lg border border-line text-xs font-bold text-ink hover:border-primary hover:text-primary"
                        >
                          Ubah Kuota / Harga
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Add / Edit Daily Menu */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">
              Atur Menu Harian ({selectedDate})
            </h3>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Pilih Produk</label>
              <select
                value={editProductId}
                onChange={(e) => {
                  const id = e.target.value;
                  setEditProductId(id);
                  const prod = activeProducts.find((p) => p.id === id);
                  if (prod) setQuotaTotal(prod.defaultDailyQuota);
                }}
                className="w-full h-10 px-3 rounded-xl border border-line text-sm bg-white"
              >
                {activeProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatRupiah(p.basePrice)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Kuota Porsi Harian
                </label>
                <input
                  type="number"
                  min={1}
                  value={quotaTotal}
                  onChange={(e) => setQuotaTotal(Number(e.target.value))}
                  required
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Harga Khusus Harian (Opsional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={dailyPrice}
                  onChange={(e) => setDailyPrice(e.target.value)}
                  placeholder="Kosongkan = harga normal"
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Jam Buka Jual</label>
                <input
                  type="time"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Jam Tutup Jual</label>
                <input
                  type="time"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Status Awal</label>
              <select
                value={menuStatus}
                onChange={(e) => setMenuStatus(e.target.value as DailyMenu['status'])}
                className="w-full h-10 px-3 rounded-xl border border-line text-sm bg-white"
              >
                <option value="TERSEDIA">Tersedia</option>
                <option value="HABIS">Habis</option>
                <option value="DITUTUP">Ditutup</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold"
              >
                Simpan Jadwal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
