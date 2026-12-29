import { useState } from 'react';
import { Search, Eye, X, MapPin, ShieldBan, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_STATUS_META, formatRupiah, formatShortDateID } from '../../utils/format';
import { Customer } from '../../types';

export function AdminCustomersPage() {
  const { customers, orders, toggleCustomerStatus } = useApp();

  const [query, setQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const filtered = customers.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phoneWa.includes(q)
    );
  });

  const getCustomerMetrics = (cust: Customer) => {
    const custOrders = orders.filter(
      (o) => o.customerId === cust.id || o.customerPhone === cust.phoneWa
    );
    const totalSpend = custOrders
      .filter((o) => o.status !== 'DIBATALKAN' && o.status !== 'KEDALUWARSA')
      .reduce((s, o) => s + o.totalAmount, 0);
    return { custOrders, totalSpend };
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Customer Management</h1>
        <p className="text-xs text-muted mt-0.5">
          Lihat daftar pelanggan terdaftar, riwayat belanja, alamat tersimpan, dan kontrol akses akun.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-line p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, email, atau nomor WhatsApp..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-line text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
              <tr>
                <th className="py-3 px-4 text-left">Pelanggan</th>
                <th className="py-3 px-4 text-left">WhatsApp & Email</th>
                <th className="py-3 px-4 text-right">Total Pesanan</th>
                <th className="py-3 px-4 text-right">Total Belanja</th>
                <th className="py-3 px-4 text-left">Bergabung</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((c) => {
                const { custOrders, totalSpend } = getCustomerMetrics(c);
                return (
                  <tr key={c.id} className="hover:bg-canvas/60 text-xs">
                    <td className="py-3 px-4">
                      <p className="font-bold text-sm text-ink">{c.name}</p>
                      <p className="text-[11px] text-muted">
                        {c.addresses.length} alamat tersimpan
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold tabular-nums text-ink">{c.phoneWa}</p>
                      <p className="text-[11px] text-muted">{c.email}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-ink">
                      {custOrders.length}x
                    </td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-primary">
                      {formatRupiah(totalSpend)}
                    </td>
                    <td className="py-3 px-4 text-muted tabular-nums">
                      {formatShortDateID(c.joinedAt)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                          c.status === 'AKTIF'
                            ? 'bg-[#E5F2EB] text-[#2F7A5A]'
                            : 'bg-[#FDECEC] text-[#B3261E]'
                        }`}
                      >
                        {c.status === 'AKTIF' ? 'Aktif' : 'Diblokir'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(c)}
                          className="p-1.5 rounded-lg border border-line text-muted hover:text-primary"
                          title="Lihat Detail"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCustomerStatus(c.id)}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 ${
                            c.status === 'AKTIF'
                              ? 'border-[#F2B8B5] text-[#B3261E] hover:bg-[#FDECEC]'
                              : 'border-[#B8DEC8] text-[#2F7A5A] hover:bg-[#E5F2EB]'
                          }`}
                        >
                          {c.status === 'AKTIF' ? (
                            <>
                              <ShieldBan className="w-3.5 h-3.5" />
                              <span>Blokir</span>
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Aktifkan</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Slide-Over Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/40">
          <div className="flex-1" onClick={() => setSelectedCustomer(null)} />
          <div className="w-full max-w-md bg-white h-full overflow-y-auto p-6 shadow-2xl border-l border-line space-y-5">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <h2 className="text-lg font-bold text-ink">{selectedCustomer.name}</h2>
                <p className="text-xs text-muted">{selectedCustomer.email}</p>
                <p className="text-xs text-primary font-semibold tabular-nums mt-0.5">
                  WA: {selectedCustomer.phoneWa}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-lg text-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedCustomer.internalNote && (
              <div className="p-3 rounded-xl bg-canvas border border-line text-xs text-ink">
                <strong>Catatan Admin:</strong> {selectedCustomer.internalNote}
              </div>
            )}

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-muted">
                Alamat Tersimpan ({selectedCustomer.addresses.length})
              </h3>
              {selectedCustomer.addresses.length === 0 ? (
                <p className="text-xs text-muted">Belum ada alamat tersimpan.</p>
              ) : (
                selectedCustomer.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-3 rounded-xl border border-line text-xs space-y-1"
                  >
                    <p className="font-bold text-ink">
                      <MapPin className="w-3.5 h-3.5 inline mr-1 text-primary" />
                      {addr.label} {addr.isDefault && '(Utama)'}
                    </p>
                    <p className="text-muted">{addr.addressLine}</p>
                    <p className="text-[11px] text-muted">
                      {addr.kelurahan}, {addr.kecamatan}, {addr.city}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-muted">
                Riwayat Pesanan
              </h3>
              {getCustomerMetrics(selectedCustomer).custOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 rounded-xl border border-line text-xs flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-mono font-bold text-ink">{ord.orderNumber}</p>
                    <p className="text-[11px] text-muted tabular-nums">
                      {formatShortDateID(ord.serviceDate)} • {ord.items.length} item
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold tabular-nums text-primary">
                      {formatRupiah(ord.totalAmount)}
                    </p>
                    <span
                      className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                        ORDER_STATUS_META[ord.status].bg
                      } ${ORDER_STATUS_META[ord.status].text}`}
                    >
                      {ORDER_STATUS_META[ord.status].label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
