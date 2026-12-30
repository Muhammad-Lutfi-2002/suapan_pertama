import { useState } from 'react';
import { Sparkles, ArrowUpDown, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, formatShortDateID } from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { Product } from '../../types';

export function AdminNewArrivalsPage() {
  const {
    products,
    categories,
    settings,
    updateNewArrivalConfig,
    updateSettings,
  } = useApp();

  const [editing, setEditing] = useState<Product | null>(null);
  const [newUntil, setNewUntil] = useState('');
  const [sortOrder, setSortOrder] = useState(1);

  const visibleProducts = products
    .filter((p) => !p.isArchived)
    .sort((a, b) => {
      if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
      return a.newSortOrder - b.newSortOrder;
    });

  const newCount = visibleProducts.filter((p) => p.isNew).length;

  const openConfigModal = (p: Product) => {
    setEditing(p);
    setNewUntil(p.newUntil || '2026-12-15');
    setSortOrder(p.newSortOrder || 1);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateNewArrivalConfig(editing.id, true, newUntil || undefined, sortOrder);
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">New Arrivals Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Atur menu yang mendapat label NEW, batas tanggal tayang, dan urutan tampil di homepage.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-white border border-line text-xs font-semibold text-ink">
          Aktif di New Arrivals: <strong className="text-primary tabular-nums">{newCount}</strong> menu
        </div>
      </div>

      {/* Auto Rule Settings */}
      <div className="bg-white rounded-2xl border border-line p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-soft flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-ink">Aturan Otomatis Label NEW</p>
            <p className="text-xs text-muted">
              Produk baru otomatis direkomendasikan memakai label NEW selama jumlah hari tertentu sejak dibuat.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            type="number"
            min={1}
            max={60}
            value={settings.autoApproveNewArrivalsDays}
            onChange={(e) =>
              updateSettings({
                autoApproveNewArrivalsDays: Math.max(1, Number(e.target.value) || 14),
              })
            }
            className="w-20 h-9 px-3 rounded-xl border border-line text-sm font-bold text-center tabular-nums"
          />
          <span className="text-xs text-muted font-semibold">hari</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
              <tr>
                <th className="py-3 px-4 text-left">Menu</th>
                <th className="py-3 px-4 text-left">Kategori</th>
                <th className="py-3 px-4 text-left">Tanggal Dibuat</th>
                <th className="py-3 px-4 text-left">Status Label NEW</th>
                <th className="py-3 px-4 text-left">Batas Tayang</th>
                <th className="py-3 px-4 text-center">Urutan</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleProducts.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <tr key={p.id} className="hover:bg-canvas/60">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <FoodImage
                          src={p.image}
                          alt={p.name}
                          className="w-12 h-9 rounded-lg object-cover border border-line shrink-0"
                        />
                        <div>
                          <p className="font-bold text-ink">{p.name}</p>
                          <p className="text-[11px] text-muted tabular-nums">
                            {formatRupiah(p.basePrice)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted">{cat?.name || '-'}</td>
                    <td className="py-3 px-4 text-xs text-muted tabular-nums">
                      {formatShortDateID(p.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          updateNewArrivalConfig(
                            p.id,
                            !p.isNew,
                            p.newUntil || '2026-12-15',
                            p.isNew ? 0 : Math.max(1, newCount + 1)
                          )
                        }
                        className={`px-3 py-1 rounded-md text-[11px] font-bold transition-colors ${
                          p.isNew
                            ? 'bg-primary text-white'
                            : 'bg-sunken text-muted hover:bg-primary-soft hover:text-ink'
                        }`}
                      >
                        {p.isNew ? 'Label NEW Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted tabular-nums">
                      {p.isNew && p.newUntil ? (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-primary" />
                          s/d {formatShortDateID(p.newUntil)}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-4 text-center text-xs font-bold tabular-nums text-ink">
                      {p.isNew ? `#${p.newSortOrder}` : '-'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openConfigModal(p)}
                        className="px-3 py-1.5 rounded-lg border border-line text-xs font-bold text-ink hover:border-primary hover:text-primary inline-flex items-center gap-1"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5" />
                        <span>Atur</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleSaveConfig}
            className="bg-white rounded-2xl border border-line max-w-sm w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">Atur New Arrival</h3>
            <p className="text-xs text-muted">{editing.name}</p>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Tampilkan Label NEW Sampai Tanggal
              </label>
              <input
                type="date"
                value={newUntil}
                onChange={(e) => setNewUntil(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-xl border border-line text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Urutan Tampil (Angka kecil tampil lebih dulu)
              </label>
              <input
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(Math.max(1, Number(e.target.value)))}
                className="w-full h-10 px-3 rounded-xl border border-line text-sm tabular-nums"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
