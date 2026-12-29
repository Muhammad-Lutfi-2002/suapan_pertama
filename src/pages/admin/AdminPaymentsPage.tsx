import { useState } from 'react';
import { CreditCard, AlertTriangle, CheckCircle2, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PAYMENT_STATUS_META, formatDateTimeID, formatRupiah } from '../../utils/format';
import { Payment } from '../../types';

export function AdminPaymentsPage() {
  const { payments, orders, processPaymentException } = useApp();

  const [statusFilter, setStatusFilter] = useState<'ALL' | 'EXCEPTION' | Payment['status']>('ALL');
  const [query, setQuery] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [nextStatus, setNextStatus] = useState<Payment['status']>('REFUNDED');
  const [note, setNote] = useState('');
  const [noteErr, setNoteErr] = useState('');

  const exceptionStatuses: Payment['status'][] = ['MISMATCH', 'REFUND_REQUIRED', 'GAGAL'];

  const filtered = payments.filter((p) => {
    if (statusFilter === 'EXCEPTION' && !exceptionStatuses.includes(p.status)) return false;
    if (
      statusFilter !== 'ALL' &&
      statusFilter !== 'EXCEPTION' &&
      p.status !== statusFilter
    ) {
      return false;
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      if (
        !p.orderNumber.toLowerCase().includes(q) &&
        !p.customerName.toLowerCase().includes(q) &&
        !p.providerRef.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const paidTotal = payments
    .filter((p) => p.status === 'BERHASIL')
    .reduce((s, p) => s + p.amount, 0);
  const pendingTotal = payments
    .filter((p) => p.status === 'PENDING')
    .reduce((s, p) => s + p.amount, 0);
  const exceptionCount = payments.filter((p) => exceptionStatuses.includes(p.status)).length;

  const openModal = (pay: Payment) => {
    setSelectedPayment(pay);
    setNextStatus(pay.status === 'REFUND_REQUIRED' ? 'REFUNDED' : 'BERHASIL');
    setNote(pay.note || '');
    setNoteErr('');
  };

  const handleResolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment) return;
    if (!note.trim()) {
      setNoteErr('Catatan penyelesaian / rekonsiliasi wajib diisi.');
      return;
    }
    processPaymentException(selectedPayment.id, nextStatus, note.trim());
    setSelectedPayment(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Payment Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Ledger pembayaran gateway demo, rekonsiliasi harian, dan antrean penanganan refund / mismatch.
          </p>
        </div>
      </div>

      {/* Reconciliation Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-line p-4">
          <p className="text-xs font-semibold text-muted">Total Pembayaran Lunas (Paid)</p>
          <p className="text-2xl font-extrabold text-[#2F7A5A] mt-1 tabular-nums">
            {formatRupiah(paidTotal)}
          </p>
          <p className="text-[11px] text-muted mt-1">
            {payments.filter((p) => p.status === 'BERHASIL').length} transaksi berhasil
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-line p-4">
          <p className="text-xs font-semibold text-muted">Menunggu Pembayaran (Pending)</p>
          <p className="text-2xl font-extrabold text-ink mt-1 tabular-nums">
            {formatRupiah(pendingTotal)}
          </p>
          <p className="text-[11px] text-muted mt-1">
            {payments.filter((p) => p.status === 'PENDING').length} transaksi aktif
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-line p-4">
          <p className="text-xs font-semibold text-muted">Antrean Pengecualian / Refund</p>
          <p className="text-2xl font-extrabold text-[#B3261E] mt-1 tabular-nums">
            {exceptionCount} transaksi
          </p>
          <p className="text-[11px] text-muted mt-1">
            Perlu verifikasi admin atau tindak lanjut refund
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-line p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor order, nama customer, atau ref provider..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-line text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-10 px-3 rounded-xl border border-line text-sm bg-white"
        >
          <option value="ALL">Semua Status</option>
          <option value="EXCEPTION">Antrean Pengecualian & Refund</option>
          <option value="PENDING">Pending</option>
          <option value="BERHASIL">Paid (Berhasil)</option>
          <option value="REFUND_REQUIRED">Refund Required</option>
          <option value="REFUNDED">Refunded</option>
          <option value="MISMATCH">Mismatch</option>
          <option value="KEDALUWARSA">Expired</option>
          <option value="DIBATALKAN">Cancelled</option>
        </select>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
              <tr>
                <th className="py-3 px-4 text-left">Referensi & Order</th>
                <th className="py-3 px-4 text-left">Pelanggan</th>
                <th className="py-3 px-4 text-left">Metode / Channel</th>
                <th className="py-3 px-4 text-right">Nominal</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-left">Waktu</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((pay) => {
                const meta = PAYMENT_STATUS_META[pay.status];
                const ord = orders.find((o) => o.id === pay.orderId);
                return (
                  <tr key={pay.id} className="hover:bg-canvas/60">
                    <td className="py-3 px-4">
                      <p className="font-mono font-bold text-xs text-ink">{pay.orderNumber}</p>
                      <p className="font-mono text-[11px] text-muted">{pay.providerRef}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-ink">{pay.customerName}</p>
                      {ord && (
                        <p className="text-[11px] text-muted">Order: {ord.status}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        <CreditCard className="w-3.5 h-3.5 text-primary" />
                        {pay.method}
                      </span>
                      <p className="text-[11px] text-muted">{pay.channel}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-ink">
                      {formatRupiah(pay.amount)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold ${meta.bg} ${meta.text}`}
                      >
                        {pay.status === 'BERHASIL' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : exceptionStatuses.includes(pay.status) ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : null}
                        {meta.label}
                      </span>
                      {pay.note && (
                        <p className="text-[11px] text-muted mt-1 max-w-[180px] truncate" title={pay.note}>
                          {pay.note}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-muted tabular-nums">
                      {formatDateTimeID(pay.paidAt || pay.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openModal(pay)}
                        className="px-3 py-1.5 rounded-lg border border-line text-xs font-bold text-ink hover:border-primary hover:text-primary"
                      >
                        Kelola
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolution Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleResolve}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">
              Rekonsiliasi & Status Pembayaran
            </h3>
            <div className="p-3 rounded-xl bg-canvas border border-line text-xs space-y-1">
              <p>
                <strong>Order:</strong> {selectedPayment.orderNumber} ({selectedPayment.customerName})
              </p>
              <p>
                <strong>Nominal:</strong> {formatRupiah(selectedPayment.amount)} ({selectedPayment.channel})
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Ubah Status Transaksi
              </label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as Payment['status'])}
                className="w-full h-10 px-3 rounded-xl border border-line text-sm bg-white"
              >
                <option value="BERHASIL">Paid (Verifikasi Manual)</option>
                <option value="REFUNDED">Refunded (Dana Dikembalikan)</option>
                <option value="REFUND_REQUIRED">Refund Required</option>
                <option value="MISMATCH">Mismatch (Nominal Selisih)</option>
                <option value="GAGAL">Failed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Catatan Admin / Bukti Rekonsiliasi <span className="text-[#C0504D]">*</span>
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setNoteErr('');
                }}
                placeholder="Contoh: Dana direfund via transfer BCA atas nama customer..."
                className="w-full p-3 rounded-xl border border-line text-sm"
              />
              {noteErr && <p className="text-xs text-[#C0504D] mt-1">{noteErr}</p>}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
