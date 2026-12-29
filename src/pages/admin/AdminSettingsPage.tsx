import { useState } from 'react';
import { Save, RotateCcw, Shield, History } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTimeID } from '../../utils/format';
import { ConfirmModal } from '../../components/common/ConfirmModal';

export function AdminSettingsPage() {
  const { settings, auditLogs, adminSession, updateSettings, resetDemoData } = useApp();

  const [storeName, setStoreName] = useState(settings.storeName);
  const [isStoreOpen, setIsStoreOpen] = useState(settings.isStoreOpen);
  const [isOrdersPaused, setIsOrdersPaused] = useState(settings.isOrdersPaused);
  const [pauseMessage, setPauseMessage] = useState(settings.pauseMessage);
  const [openHour, setOpenHour] = useState(settings.openHour);
  const [closeHour, setCloseHour] = useState(settings.closeHour);
  const [qrisExpiryMinutes, setQrisExpiryMinutes] = useState(settings.qrisExpiryMinutes);
  const [vaExpiryMinutes, setVaExpiryMinutes] = useState(settings.vaExpiryMinutes);
  const [leadTimeHours, setLeadTimeHours] = useState(settings.leadTimeHours);
  const [preOrderMaxDays, setPreOrderMaxDays] = useState(settings.preOrderMaxDays);
  const [enableQris, setEnableQris] = useState(settings.enableQris);
  const [enableVa, setEnableVa] = useState(settings.enableVa);
  const [enableShopeePay, setEnableShopeePay] = useState(settings.enableShopeePay);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      storeName,
      isStoreOpen,
      isOrdersPaused,
      pauseMessage,
      openHour,
      closeHour,
      qrisExpiryMinutes,
      vaExpiryMinutes,
      leadTimeHours,
      preOrderMaxDays,
      enableQris,
      enableVa,
      enableShopeePay,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Store Settings & Audit Log</h1>
          <p className="text-xs text-muted mt-0.5">
            Kontrol status buka/tutup toko, batas waktu bayar, metode gateway demo, dan log aktivitas admin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="self-start sm:self-auto px-4 py-2 rounded-md border border-line bg-white hover:bg-canvas text-xs font-bold text-muted inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Data Simulasi</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Store Status & Order Rules */}
          <div className="bg-white rounded-2xl border border-line p-5 space-y-4">
            <h2 className="text-base font-bold text-ink">Status Toko & Jam Layanan</h2>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Nama Usaha</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-line text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="p-3 rounded-xl border border-line flex items-center justify-between text-xs font-bold text-ink">
                <span>Toko Buka</span>
                <input
                  type="checkbox"
                  checked={isStoreOpen}
                  onChange={(e) => setIsStoreOpen(e.target.checked)}
                  className="accent-primary"
                />
              </label>
              <label className="p-3 rounded-xl border border-line flex items-center justify-between text-xs font-bold text-ink">
                <span>Jeda Pesanan (Pause)</span>
                <input
                  type="checkbox"
                  checked={isOrdersPaused}
                  onChange={(e) => setIsOrdersPaused(e.target.checked)}
                  className="accent-primary"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Pesan Saat Toko Tutup / Jeda
              </label>
              <input
                type="text"
                value={pauseMessage}
                onChange={(e) => setPauseMessage(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-line text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Jam Buka</label>
                <input
                  type="time"
                  value={openHour}
                  onChange={(e) => setOpenHour(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Jam Tutup</label>
                <input
                  type="time"
                  value={closeHour}
                  onChange={(e) => setCloseHour(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>
          </div>

          {/* Payment Expiry & Gateway Toggles */}
          <div className="bg-white rounded-2xl border border-line p-5 space-y-4">
            <h2 className="text-base font-bold text-ink">
              Aturan Pesanan & Gateway Pembayaran (DEMO)
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Batas Bayar QRIS/E-Wallet (Menit)
                </label>
                <input
                  type="number"
                  min={5}
                  value={qrisExpiryMinutes}
                  onChange={(e) => setQrisExpiryMinutes(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Batas Bayar Virtual Account (Menit)
                </label>
                <input
                  type="number"
                  min={15}
                  value={vaExpiryMinutes}
                  onChange={(e) => setVaExpiryMinutes(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Lead Time Pre-Order (Jam)
                </label>
                <input
                  type="number"
                  min={1}
                  value={leadTimeHours}
                  onChange={(e) => setLeadTimeHours(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Maksimal Hari Pre-Order
                </label>
                <input
                  type="number"
                  min={1}
                  value={preOrderMaxDays}
                  onChange={(e) => setPreOrderMaxDays(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-bold text-ink">Kanal Pembayaran Aktif (Simulasi):</p>
              <div className="flex flex-wrap gap-4 text-xs font-semibold">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={enableQris}
                    onChange={(e) => setEnableQris(e.target.checked)}
                    className="accent-primary"
                  />
                  QRIS
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={enableVa}
                    onChange={(e) => setEnableVa(e.target.checked)}
                    className="accent-primary"
                  />
                  Virtual Account ({settings.enabledVaBanks.join(', ')})
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={enableShopeePay}
                    onChange={(e) => setEnableShopeePay(e.target.checked)}
                    className="accent-primary"
                  />
                  ShopeePay
                </label>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-line flex items-center gap-2.5 text-xs text-ink">
              <Shield className="w-4 h-4 text-primary shrink-0" />
              <span>
                Sesi Aktif: <strong>{adminSession?.name}</strong> (Role: {adminSession?.role})
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </form>

      {/* Audit Logs */}
      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center gap-2">
          <History className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-bold text-ink">Audit Log Aktivitas Admin</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
              <tr>
                <th className="py-3 px-4 text-left">Waktu</th>
                <th className="py-3 px-4 text-left">Aktor & Role</th>
                <th className="py-3 px-4 text-left">Modul</th>
                <th className="py-3 px-4 text-left">Aksi</th>
                <th className="py-3 px-4 text-left">Detail Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {auditLogs.slice(0, 20).map((log) => (
                <tr key={log.id} className="hover:bg-canvas/60">
                  <td className="py-2.5 px-4 text-muted tabular-nums">
                    {formatDateTimeID(log.createdAt)}
                  </td>
                  <td className="py-2.5 px-4 font-bold text-ink">
                    {log.actorName}{' '}
                    <span className="text-[10px] font-semibold text-primary">({log.role})</span>
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-muted">{log.entity}</td>
                  <td className="py-2.5 px-4 font-bold text-ink">{log.action}</td>
                  <td className="py-2.5 px-4 text-muted">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={resetConfirmOpen}
        title="Reset Data Simulasi ke Awal?"
        description="Seluruh perubahan pesanan, stok, menu, dan pengaturan yang tersimpan di browser akan dikembalikan ke data awal demo."
        confirmLabel="Reset Sekarang"
        variant="danger"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setResetConfirmOpen(false);
        }}
      />
    </div>
  );
}
