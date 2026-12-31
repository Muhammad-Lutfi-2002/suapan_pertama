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
import { Button, ButtonLink } from '../../components/ui/Button';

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
      <div className="flex min-h-[75vh] items-center justify-center bg-canvas px-4 py-8">
        <div className="w-full max-w-md space-y-5 rounded-2xl border border-line bg-white p-5 sm:p-8">
          <div className="text-center">
            <h1 className="page-title">
              Akun Suapan Pertama
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Masuk untuk menyimpan alamat &amp; melacak riwayat pesanan, atau gunakan Guest Checkout langsung saat membayar.
            </p>
          </div>

          <div className="flex rounded-full border border-line bg-canvas p-1" role="tablist" aria-label="Pilih mode akun">
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'login'}
              onClick={() => setAuthTab('login')}
              className={`min-h-11 flex-1 rounded-full text-xs font-bold transition-colors ${
                authTab === 'login' ? 'bg-primary text-white' : 'text-muted'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'register'}
              onClick={() => setAuthTab('register')}
              className={`min-h-11 flex-1 rounded-full text-xs font-bold transition-colors ${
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
                <label htmlFor="login-identifier" className="mb-1.5 block text-xs font-bold text-ink">
                  Email atau Nomor WhatsApp
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line px-3.5 text-base sm:text-sm"
                />
                <p className="mt-1 text-[11px] text-muted">
                  Demo akun: <code>rina.marlina@example.com</code> atau <code>081388779900</code>
                </p>
              </div>
              <Button type="submit" size="lg" fullWidth>
                Masuk ke Akun
              </Button>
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
                <label htmlFor="register-name" className="mb-1 block text-xs font-bold text-ink">
                  Nama Lengkap
                </label>
                <input
                  id="register-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                  className="h-12 w-full rounded-xl border border-line px-3.5 text-base sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="register-phone" className="mb-1 block text-xs font-bold text-ink">
                  Nomor WhatsApp
                </label>
                <input
                  id="register-phone"
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="081234567890"
                  required
                  className="h-12 w-full rounded-xl border border-line px-3.5 text-base sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="register-email" className="mb-1 block text-xs font-bold text-ink">
                  Email (Opsional)
                </label>
                <input
                  id="register-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line px-3.5 text-base sm:text-sm"
                />
              </div>
              <Button type="submit" size="lg" fullWidth>
                Buat Akun Pelanggan
              </Button>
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
    <div className="min-h-screen bg-canvas py-5 md:py-10">
      <div className="mx-auto max-w-[1100px] space-y-5 px-4 md:space-y-8 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tint text-primary">
              <User className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="page-title">
                {activeCustomer.name}
              </h1>
              <p className="text-xs text-muted">
                WhatsApp: +{activeCustomer.phoneWa} · Bergabung {formatDateID(activeCustomer.joinedAt)}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={logoutCustomer}
            className="border-line text-brick hover:border-brick hover:bg-error-soft hover:text-brick"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Keluar (Simulasi Guest)</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 md:gap-6 lg:grid-cols-12">
          {/* Profile & Saved Addresses */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleSaveProfile}
              className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-5"
            >
              <h2 className="text-base font-bold text-ink">Informasi Profil</h2>
              <div>
                <label htmlFor="profile-name" className="mb-1 block text-xs font-semibold text-muted">
                  Nama
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line px-3 text-base sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="profile-phone" className="mb-1 block text-xs font-semibold text-muted">
                  WhatsApp
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line px-3 text-base sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="profile-email" className="mb-1 block text-xs font-semibold text-muted">
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line px-3 text-base sm:text-sm"
                />
              </div>
              <Button type="submit" size="lg" fullWidth>
                Simpan Perubahan Profil
              </Button>
            </form>

            {/* Saved Addresses */}
            <div className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-ink">Daftar Alamat</h2>
                <Button variant="soft" size="sm" onClick={() => setAddrModalOpen(true)}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tambah Alamat</span>
                </Button>
              </div>

              {activeCustomer.addresses.length === 0 ? (
                <p className="text-xs text-muted">Belum ada alamat tersimpan.</p>
              ) : (
                <div className="space-y-3">
                  {activeCustomer.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="space-y-1 rounded-xl border border-line bg-canvas/60 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                          <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                          <span>{addr.label}</span>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-leaf-strong">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Utama
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteCustomerAddress(addr.id)}
                          aria-label={`Hapus alamat ${addr.label}`}
                          className="-mr-2 -my-2 grid h-11 w-11 place-items-center rounded-full text-muted transition-colors hover:bg-error-soft hover:text-brick"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-ink">
                        {addr.recipientName} (+{addr.recipientPhone})
                      </p>
                      <p className="text-xs leading-relaxed text-muted">
                        {addr.addressLine}, {addr.kecamatan}, {addr.city}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Order History */}
          <div className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-5 md:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <ClipboardList className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Riwayat Transaksi ({myOrders.length})</span>
              </h2>
              <Link
                to="/orders"
                className="-my-2 inline-flex min-h-11 items-center px-2 text-xs font-bold text-primary hover:underline"
              >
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
                      <ButtonLink
                        to={`/orders/${order.id}`}
                        variant="secondary"
                        size="sm"
                        className="self-start sm:self-center"
                      >
                        Detail &amp; Invoice
                      </ButtonLink>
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
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tambah alamat baru"
        >
          <form
            onSubmit={handleAddAddress}
            className="max-h-[92dvh] w-full max-w-md space-y-3.5 overflow-y-auto rounded-t-3xl border border-line bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-6"
          >
            <h3 className="text-lg font-bold text-ink">Tambah Alamat Baru</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Label</label>
                <input
                  type="text"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line px-3 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Kecamatan</label>
                <select
                  value={addrZoneId}
                  onChange={(e) => setAddrZoneId(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line bg-white px-2.5 text-base sm:text-sm"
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
                  className="h-12 w-full rounded-xl border border-line px-3 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">No. HP Penerima</label>
                <input
                  type="tel"
                  value={addrRecPhone}
                  onChange={(e) => setAddrRecPhone(e.target.value)}
                  placeholder={activeCustomer.phoneWa}
                  className="h-12 w-full rounded-xl border border-line px-3 text-base sm:text-sm"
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
                className="h-12 w-full rounded-xl border border-line px-3 text-base sm:text-sm"
              />
            </div>
            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setAddrModalOpen(false)} className="sm:w-auto">
                Batal
              </Button>
              <Button type="submit" className="sm:w-auto">
                Simpan Alamat
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
