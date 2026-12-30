import { useState } from 'react';
import { Plus, Edit2, TicketPercent } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, formatShortDateID } from '../../utils/format';
import { DeliveryMethodCode, Voucher } from '../../types';

export function AdminPromotionsPage() {
  const { vouchers, saveVoucher, toggleVoucherActive } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Voucher | null>(null);
  const [form, setForm] = useState<Omit<Voucher, 'id' | 'usedCount'>>({
    code: '',
    title: '',
    type: 'PERCENT',
    value: 10,
    maxDiscount: 20000,
    minSpend: 50000,
    quotaTotal: 100,
    validFrom: '2026-11-01',
    validTo: '2026-12-31',
    appliesToMethod: 'ALL',
    isActive: true,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: '',
      title: '',
      type: 'PERCENT',
      value: 10,
      maxDiscount: 20000,
      minSpend: 50000,
      quotaTotal: 100,
      validFrom: '2026-11-01',
      validTo: '2026-12-31',
      appliesToMethod: 'ALL',
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (v: Voucher) => {
    setEditing(v);
    setForm({
      code: v.code,
      title: v.title,
      type: v.type,
      value: v.value,
      maxDiscount: v.maxDiscount,
      minSpend: v.minSpend,
      quotaTotal: v.quotaTotal,
      validFrom: v.validFrom,
      validTo: v.validTo,
      appliesToMethod: v.appliesToMethod,
      isActive: v.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    saveVoucher({
      id: editing?.id,
      ...form,
      code: form.code.trim().toUpperCase(),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Promotion & Voucher Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Kelola kode promo diskon persentase, potongan nominal, dan subsidi ongkir.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="self-start sm:self-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Voucher Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
              <tr>
                <th className="py-3 px-4 text-left">Kode & Judul</th>
                <th className="py-3 px-4 text-left">Benefit</th>
                <th className="py-3 px-4 text-right">Min. Belanja</th>
                <th className="py-3 px-4 text-left">Cakupan</th>
                <th className="py-3 px-4 text-right">Pemakaian</th>
                <th className="py-3 px-4 text-left">Masa Berlaku</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {vouchers.map((v) => (
                <tr key={v.id} className="hover:bg-canvas/60 text-xs">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-primary-soft text-primary font-mono font-extrabold">
                        {v.code}
                      </span>
                    </div>
                    <p className="font-bold text-ink mt-1">{v.title}</p>
                  </td>
                  <td className="py-3 px-4 font-bold text-ink tabular-nums">
                    {v.type === 'PERCENT' && (
                      <span>
                        Diskon {v.value}%
                        {v.maxDiscount ? ` (maks. ${formatRupiah(v.maxDiscount)})` : ''}
                      </span>
                    )}
                    {v.type === 'FIXED' && <span>Potongan {formatRupiah(v.value)}</span>}
                    {v.type === 'FREE_SHIPPING' && (
                      <span>Potongan Ongkir {formatRupiah(v.maxDiscount || v.value)}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-muted">
                    {formatRupiah(v.minSpend)}
                  </td>
                  <td className="py-3 px-4 text-muted">{v.appliesToMethod}</td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums">
                    {v.usedCount} / {v.quotaTotal}
                  </td>
                  <td className="py-3 px-4 text-muted tabular-nums">
                    {formatShortDateID(v.validFrom)} – {formatShortDateID(v.validTo)}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleVoucherActive(v.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                        v.isActive ? 'bg-leaf-soft text-leaf-strong' : 'bg-sunken text-muted'
                      }`}
                    >
                      {v.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(v)}
                      className="p-1.5 rounded-lg border border-line text-muted hover:text-primary"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Voucher Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-3.5 shadow-xl"
          >
            <div className="flex items-center gap-2">
              <TicketPercent className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-bold text-ink">
                {editing ? `Edit Voucher ${editing.code}` : 'Buat Voucher Baru'}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Kode Voucher *</label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="HEMAT10"
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Tipe Promo</label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value as Voucher['type'] })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm bg-white"
                >
                  <option value="PERCENT">Diskon Persentase (%)</option>
                  <option value="FIXED">Potongan Tetap (Rp)</option>
                  <option value="FREE_SHIPPING">Potongan Ongkir</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Judul Promo *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Diskon 10% Masakan Rumahan"
                className="w-full h-9 px-3 rounded-xl border border-line text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  {form.type === 'PERCENT' ? 'Persentase (%)' : 'Nilai Potongan (Rp)'}
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Maks. Diskon (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.maxDiscount ?? 0}
                  onChange={(e) =>
                    setForm({ ...form, maxDiscount: Number(e.target.value) || undefined })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Minimal Belanja (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.minSpend}
                  onChange={(e) => setForm({ ...form, minSpend: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Kuota Klaim</label>
                <input
                  type="number"
                  min={1}
                  value={form.quotaTotal}
                  onChange={(e) => setForm({ ...form, quotaTotal: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-ink mb-1">Berlaku Dari</label>
                <input
                  type="date"
                  value={form.validFrom}
                  onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                  className="w-full h-9 px-2 rounded-xl border border-line text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-ink mb-1">Berakhir</label>
                <input
                  type="date"
                  value={form.validTo}
                  onChange={(e) => setForm({ ...form, validTo: e.target.value })}
                  className="w-full h-9 px-2 rounded-xl border border-line text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-ink mb-1">Metode</label>
                <select
                  value={form.appliesToMethod}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      appliesToMethod: e.target.value as 'ALL' | DeliveryMethodCode,
                    })
                  }
                  className="w-full h-9 px-2 rounded-xl border border-line text-xs bg-white"
                >
                  <option value="ALL">Semua</option>
                  <option value="PICKUP">Pickup</option>
                  <option value="INTERNAL">Kurir Toko</option>
                  <option value="GOSEND">GoSend</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-primary"
              />
              Aktifkan voucher ini
            </label>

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
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan Voucher
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
