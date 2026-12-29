import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  MapPin,
  LogOut,
  Plus,
  Trash2,
  ClipboardList,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  formatDateID,
  formatRupiah,
  isValidWhatsapp,
  normalizeWhatsapp,
  ORDER_STATUS_META,
} from '../../utils/format';

export function ProfilePage() {
  const {
    activeCustomer,
    orders,
    serviceAreas,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    updateCustomerProfile,
    saveCustomerAddress,
    deleteCustomerAddress,
    showToast,
  } = useApp();

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [loginInput, setLoginInput] = useState('rina.marlina@example.com');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');

  const [editName, setEditName] = useState(activeCustomer?.name || '');
  const [editPhone, setEditPhone] = useState(activeCustomer?.phoneWa || '');
  const [editEmail, setEditEmail] = useState(activeCustomer?.email || '');

  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Rumah');
  const [addrRecName, setAddrRecName] = useState('');
  const [addrRecPhone, setAddrRecPhone] = useState('');
  const [addrZoneId, setAddrZoneId] = useState(serviceAreas[0]?.id || '');
  const [addrLine, setAddrLine] = useState('');
  const [addrNote, setAddrNote] = useState('');

  if (!activeCustomer) {
    return (
      <div className="bg-canvas min-h-[80vh] py-12 px-4 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-line max-w-md w-full p-6 md:p-8 space-y-6">
          <div className="text-center">
            <h1 className="page-title">
              Akun Suapan Pertama
            </h1>
            <p className="text-xs text-muted mt-1">
              Masuk untuk menyimpan alamat &amp; melacak riwayat pesanan, atau gunakan Guest Checkout langsung saat membayar.
            </p>
          </div>

          <div className="flex p-1 rounded-full bg-canvas border border-line">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className={`flex-1 py-2 rounded-full text-xs font-bold ${
                authTab === 'login' ? 'bg-primary text-white' : 'text-muted'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`flex-1 py-2 rounded-full text-xs font-bold ${
                authTab === 'register' ? 'bg-primary text-white' : 'text-muted'
              }`}
            >
              Daftar Baru
            </button>
          </div>

          {authTab === 'login' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loginCustomer(loginInput);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">
                  Email atau Nomor WhatsApp
                </label>
                <input
                  type="text"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-line text-sm"
                />
                <p className="text-[11px] text-muted mt-1">
                  Demo akun: <code>rina.marlina@example.com</code> atau <code>081388779900</code>
                </p>
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold"
              >
                Masuk ke Akun
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (regName.trim().length < 2 || !isValidWhatsapp(regPhone)) {
                  showToast('Lengkapi nama dan nomor WhatsApp yang valid.', 'error');
                  return;
                }
                registerCustomer(regName.trim(), normalizeWhatsapp(regPhone), regEmail.trim());
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                  className="w-full h-11 px-3.5 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nomor WhatsApp</label>
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="081234567890"
                  required
                  className="w-full h-11 px-3.5 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Email (Opsional)</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-line text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold"
              >
                Buat Akun Pelanggan
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const myOrders = orders.filter(
    (o) => o.customerId === activeCustomer.id || o.customerPhone === activeCustomer.phoneWa
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidWhatsapp(editPhone)) {
      showToast('Format nomor WhatsApp tidak valid.', 'error');
      return;
    }
    updateCustomerProfile(editName.trim(), normalizeWhatsapp(editPhone), editEmail.trim());
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const area = serviceAreas.find((a) => a.id === addrZoneId);
    if (!area || addrLine.trim().length < 8) {
      showToast('Lengkapi alamat dan pilih kecamatan.', 'error');
      return;
    }
    saveCustomerAddress({
      label: addrLabel,
      recipientName: addrRecName || activeCustomer.name,
      recipientPhone: normalizeWhatsapp(addrRecPhone || activeCustomer.phoneWa),
      addressLine: addrLine.trim(),
      kelurahan: area.kelurahan,
      kecamatan: area.kecamatan,
      city: area.city,
      postalCode: '16425',
      zoneId: area.id,
      courierNote: addrNote.trim(),
      isDefault: activeCustomer.addresses.length === 0,
    });
    setAddrModalOpen(false);
    setAddrLine('');
    setAddrNote('');
  };

  return (
    <div className="bg-canvas min-h-screen py-8 md:py-10">
      <div className="max-w-[1100px] mx-auto px-4 md:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-tint text-primary flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="page-title">
                {activeCustomer.name}
              </h1>
              <p className="text-xs text-muted">
                WhatsApp: +{activeCustomer.phoneWa} · Bergabung {formatDateID(activeCustomer.joinedAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logoutCustomer}
            className="px-4 py-2 rounded-md border border-line bg-white text-xs font-bold text-[#C0504D] hover:bg-[#FDECEC] inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar (Simulasi Guest)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Profile & Saved Addresses */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-2xl border border-line p-5 space-y-3.5"
            >
              <h2 className="text-base font-bold text-ink">Informasi Profil</h2>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Nama</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">WhatsApp</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-bold"
              >
                Simpan Perubahan Profil
              </button>
            </form>

            {/* Saved Addresses */}
            <div className="bg-white rounded-2xl border border-line p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-ink">Daftar Alamat</h2>
                <button
                  type="button"
                  onClick={() => setAddrModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Alamat</span>
                </button>
              </div>

              {activeCustomer.addresses.length === 0 ? (
                <p className="text-xs text-muted">Belum ada alamat tersimpan.</p>
              ) : (
                <div className="space-y-3">
                  {activeCustomer.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-3.5 rounded-xl border border-line bg-canvas/60 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                          <MapPin className="w-3.5 h-3.5 text-primary" />
                          <span>{addr.label}</span>
                          {addr.isDefault && (
                            <span className="text-[10px] text-[#4F6B45] inline-flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" /> Utama
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteCustomerAddress(addr.id)}
                          aria-label="Hapus alamat"
                          className="text-muted hover:text-[#C0504D]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-ink">
                        {addr.recipientName} (+{addr.recipientPhone})
                      </p>
                      <p className="text-xs text-muted">
                        {addr.addressLine}, {addr.kecamatan}, {addr.city}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Order History */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-line p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-primary" />
                <span>Riwayat Transaksi ({myOrders.length})</span>
              </h2>
              <Link to="/orders" className="text-xs font-bold text-primary hover:underline">
                Lacak Pesanan
              </Link>
            </div>

            {myOrders.length === 0 ? (
              <p className="text-sm text-muted py-6 text-center">
                Belum ada riwayat transaksi.
              </p>
            ) : (
              <div className="divide-y divide-line">
                {myOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  return (
                    <div
                      key={order.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-ink">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold border ${meta.bg} ${meta.text} ${meta.border}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted">
                          {formatDateID(order.serviceDate)} · {order.items.length} item
                        </p>
                        <p className="text-sm font-extrabold text-ink tabular-nums">
                          {formatRupiah(order.totalAmount)}
                        </p>
                      </div>
                      <Link
                        to={`/orders/${order.id}`}
                        className="self-start sm:self-center px-4 py-2 rounded-md border border-line hover:border-primary text-xs font-bold text-ink"
                      >
                        Detail &amp; Invoice
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      {addrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleAddAddress}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-3.5 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">Tambah Alamat Baru</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Label</label>
                <input
                  type="text"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Kecamatan</label>
                <select
                  value={addrZoneId}
                  onChange={(e) => setAddrZoneId(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl border border-line text-sm bg-white"
                >
                  {serviceAreas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.kecamatan} ({a.zoneName})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Penerima</label>
                <input
                  type="text"
                  value={addrRecName}
                  onChange={(e) => setAddrRecName(e.target.value)}
                  placeholder={activeCustomer.name}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">No. HP Penerima</label>
                <input
                  type="tel"
                  value={addrRecPhone}
                  onChange={(e) => setAddrRecPhone(e.target.value)}
                  placeholder={activeCustomer.phoneWa}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Alamat Lengkap</label>
              <textarea
                rows={2}
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border border-line text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Catatan Kurir</label>
              <input
                type="text"
                value={addrNote}
                onChange={(e) => setAddrNote(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-line text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddrModalOpen(false)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan Alamat
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
