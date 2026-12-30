import { useState } from 'react';
import {
  Truck,
  UserCheck,
  MapPin,
  ShieldCheck,
  Plus,
  Edit2,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DELIVERY_STATUS_META,
  formatRupiah,
  formatShortDateID,
} from '../../utils/format';
import { Courier, Delivery, DeliveryStatus, IntegrationMode, ServiceArea } from '../../types';

type TabKey = 'QUEUE' | 'AREAS' | 'COURIERS' | 'METHODS';

const STATUS_PROGRESSION: DeliveryStatus[] = [
  'COURIER_ASSIGNED',
  'AT_PICKUP',
  'PICKED_UP',
  'ON_DELIVERY',
  'DELIVERED',
  'FAILED',
];

export function AdminDeliveriesPage() {
  const {
    deliveries,
    couriers,
    serviceAreas,
    deliveryMethods,
    assignDeliveryCourier,
    updateDeliveryStatus,
    updateDeliveryMethodConfig,
    saveServiceArea,
    saveCourier,
  } = useApp();

  const [tab, setTab] = useState<TabKey>('QUEUE');
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);

  // Assign Courier Modal
  const [assignTarget, setAssignTarget] = useState<Delivery | null>(null);
  const [selectedCourierId, setSelectedCourierId] = useState('');
  const [courierName, setCourierName] = useState('');
  const [courierPhone, setCourierPhone] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [providerBookingRef, setProviderBookingRef] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [actualCost, setActualCost] = useState<string>('');

  // Service Area Modal
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [editArea, setEditArea] = useState<ServiceArea | null>(null);
  const [areaForm, setAreaForm] = useState({
    kecamatan: '',
    kelurahan: '',
    city: 'Jakarta Selatan',
    zoneName: 'Zona 1',
    internalFee: 10000,
    gosendEstimateFee: 18000,
    shopeeEstimateFee: 17000,
    minSpend: 50000,
    isActive: true,
  });

  // Courier Modal
  const [courierModalOpen, setCourierModalOpen] = useState(false);
  const [editCourier, setEditCourier] = useState<Courier | null>(null);
  const [courierForm, setCourierForm] = useState<Omit<Courier, 'id'>>({
    courierType: 'INTERNAL',
    name: '',
    phone: '',
    vehicleType: 'Motor Box',
    plateNumber: '',
    isActive: true,
  });

  const activeDeliveries = deliveries
    .filter((d) => d.methodCode !== 'PICKUP')
    .filter((d) => (onlyUnassigned ? d.status === 'UNASSIGNED' : true));

  const openAssignModal = (d: Delivery) => {
    setAssignTarget(d);
    const firstInternal = couriers.find((c) => c.isActive && c.courierType === 'INTERNAL');
    if (d.methodCode === 'INTERNAL' && firstInternal) {
      setSelectedCourierId(firstInternal.id);
      setCourierName(firstInternal.name);
      setCourierPhone(firstInternal.phone);
      setPlateNumber(firstInternal.plateNumber);
      setProviderBookingRef(`INT-${d.orderNumber}`);
    } else {
      setSelectedCourierId('');
      setCourierName(d.courierNameSnapshot || '');
      setCourierPhone(d.courierPhoneSnapshot || '');
      setPlateNumber(d.plateSnapshot || '');
      setProviderBookingRef(d.providerBookingRef || '');
    }
    setTrackingUrl(d.trackingUrl || '');
    setActualCost(d.actualCourierCost ? String(d.actualCourierCost) : String(d.feeCharged));
  };

  const handleCourierSelect = (id: string) => {
    setSelectedCourierId(id);
    const found = couriers.find((c) => c.id === id);
    if (found) {
      setCourierName(found.name);
      setCourierPhone(found.phone);
      setPlateNumber(found.plateNumber);
    }
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !courierName.trim()) return;
    assignDeliveryCourier(assignTarget.id, {
      courierId: selectedCourierId || undefined,
      courierName: courierName.trim(),
      courierPhone: courierPhone.trim(),
      plateNumber: plateNumber.trim(),
      providerBookingRef: providerBookingRef.trim() || `MAN-${Date.now().toString().slice(-6)}`,
      trackingUrl: trackingUrl.trim() || undefined,
      actualCourierCost: actualCost ? Number(actualCost) : undefined,
    });
    setAssignTarget(null);
  };

  const openAreaModal = (area?: ServiceArea) => {
    if (area) {
      setEditArea(area);
      setAreaForm({ ...area });
    } else {
      setEditArea(null);
      setAreaForm({
        kecamatan: '',
        kelurahan: '',
        city: 'Jakarta Selatan',
        zoneName: 'Zona 1',
        internalFee: 10000,
        gosendEstimateFee: 18000,
        shopeeEstimateFee: 17000,
        minSpend: 50000,
        isActive: true,
      });
    }
    setAreaModalOpen(true);
  };

  const openCourierModal = (c?: Courier) => {
    if (c) {
      setEditCourier(c);
      setCourierForm({ ...c });
    } else {
      setEditCourier(null);
      setCourierForm({
        courierType: 'INTERNAL',
        name: '',
        phone: '',
        vehicleType: 'Motor Box',
        plateNumber: '',
        isActive: true,
      });
    }
    setCourierModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Delivery & Logistics Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Tugaskan kurir toko atau input manual booking GoSend, kelola zona ongkir, dan verifikasi provider (BR-D03).
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'QUEUE', label: `Antrean Pengiriman (${deliveries.filter((d) => d.methodCode !== 'PICKUP').length})` },
          { key: 'AREAS', label: `Area Layanan & Ongkir (${serviceAreas.length})` },
          { key: 'COURIERS', label: `Data Kurir (${couriers.length})` },
          { key: 'METHODS', label: 'Konfigurasi & Verifikasi Provider' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as TabKey)}
            className={`px-4 py-2 rounded-md text-xs font-bold transition-colors ${
              tab === t.key
                ? 'bg-primary text-white'
                : 'bg-white border border-line text-ink hover:bg-canvas'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Delivery Queue */}
      {tab === 'QUEUE' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white rounded-2xl border border-line px-4 py-3">
            <label className="flex items-center gap-2 text-xs font-bold text-ink">
              <input
                type="checkbox"
                checked={onlyUnassigned}
                onChange={(e) => setOnlyUnassigned(e.target.checked)}
                className="accent-primary"
              />
              Hanya tampilkan pesanan &ldquo;Belum Ada Kurir&rdquo; (
              {deliveries.filter((d) => d.methodCode !== 'PICKUP' && d.status === 'UNASSIGNED').length})
            </label>
          </div>

          <div className="bg-white rounded-2xl border border-line overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
                  <tr>
                    <th className="py-3 px-4 text-left">Order & Jadwal</th>
                    <th className="py-3 px-4 text-left">Penerima & Alamat</th>
                    <th className="py-3 px-4 text-left">Metode & Mode</th>
                    <th className="py-3 px-4 text-left">Kurir / Ref Booking</th>
                    <th className="py-3 px-4 text-left">Status Kirim</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {activeDeliveries.map((del) => {
                    const meta = DELIVERY_STATUS_META[del.status];
                    return (
                      <tr key={del.id} className="hover:bg-canvas/60">
                        <td className="py-3 px-4">
                          <p className="font-mono font-bold text-xs text-ink">
                            {del.orderNumber}
                          </p>
                          <p className="text-[11px] text-muted tabular-nums">
                            {formatShortDateID(del.scheduledDate)} • {del.scheduledSlot}
                          </p>
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <p className="font-bold text-xs text-ink">
                            {del.recipientName} ({del.recipientPhone})
                          </p>
                          <p className="text-[11px] text-muted line-clamp-2">{del.addressText}</p>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <p className="font-bold text-ink">{del.methodNameSnapshot}</p>
                          <p className="text-[11px] text-muted">
                            Mode: {del.bookingMode} • Ongkir {formatRupiah(del.feeCharged)}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          {del.courierNameSnapshot ? (
                            <div>
                              <p className="font-bold text-ink">{del.courierNameSnapshot}</p>
                              <p className="text-[11px] text-muted">
                                {del.plateSnapshot} • {del.providerBookingRef}
                              </p>
                            </div>
                          ) : (
                            <span className="text-[11px] text-brick font-semibold">
                              Belum ditugaskan
                            </span>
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
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openAssignModal(del)}
                              className="px-3 py-1.5 rounded-lg bg-primary text-white text-[11px] font-bold inline-flex items-center gap-1"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>{del.courierNameSnapshot ? 'Ubah Kurir' : 'Tugaskan Kurir'}</span>
                            </button>
                            <select
                              value={del.status}
                              onChange={(e) =>
                                updateDeliveryStatus(del.id, e.target.value as DeliveryStatus)
                              }
                              className="h-8 px-2 rounded-lg border border-line text-[11px] font-semibold bg-white"
                            >
                              <option value="UNASSIGNED">Belum Ada Kurir</option>
                              {STATUS_PROGRESSION.map((st) => (
                                <option key={st} value={st}>
                                  {DELIVERY_STATUS_META[st].label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Service Areas */}
      {tab === 'AREAS' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => openAreaModal()}
              className="px-4 py-2 rounded-md bg-primary text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Area Layanan</span>
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-line overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
                  <tr>
                    <th className="py-3 px-4 text-left">Kecamatan / Kelurahan</th>
                    <th className="py-3 px-4 text-left">Zona</th>
                    <th className="py-3 px-4 text-right">Kurir Toko</th>
                    <th className="py-3 px-4 text-right">Est. GoSend</th>
                    <th className="py-3 px-4 text-right">Est. Shopee</th>
                    <th className="py-3 px-4 text-right">Min. Order</th>
                    <th className="py-3 px-4 text-left">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {serviceAreas.map((a) => (
                    <tr key={a.id} className="hover:bg-canvas/60 text-xs">
                      <td className="py-3 px-4">
                        <p className="font-bold text-ink">
                          <MapPin className="w-3.5 h-3.5 inline mr-1 text-primary" />
                          {a.kecamatan} — {a.kelurahan}
                        </p>
                        <p className="text-[11px] text-muted">{a.city}</p>
                      </td>
                      <td className="py-3 px-4 font-semibold">{a.zoneName}</td>
                      <td className="py-3 px-4 text-right font-bold tabular-nums">
                        {formatRupiah(a.internalFee)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">
                        {formatRupiah(a.gosendEstimateFee)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">
                        {formatRupiah(a.shopeeEstimateFee)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">
                        {formatRupiah(a.minSpend)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            a.isActive ? 'bg-leaf-soft text-leaf-strong' : 'bg-sunken text-muted'
                          }`}
                        >
                          {a.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openAreaModal(a)}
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
        </div>
      )}

      {/* Tab 3: Couriers */}
      {tab === 'COURIERS' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => openCourierModal()}
              className="px-4 py-2 rounded-md bg-primary text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kurir</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {couriers.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-line p-4 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-primary">
                      {c.courierType}
                    </span>
                    <h3 className="text-sm font-bold text-ink">{c.name}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCourierModal(c)}
                    className="p-1.5 rounded-lg border border-line text-muted hover:text-primary"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-muted tabular-nums">{c.phone}</p>
                <p className="text-xs text-ink">
                  {c.vehicleType} • <strong className="font-mono">{c.plateNumber}</strong>
                </p>
                <span
                  className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold ${
                    c.isActive ? 'bg-leaf-soft text-leaf-strong' : 'bg-sunken text-muted'
                  }`}
                >
                  {c.isActive ? 'Siap Bertugas' : 'Nonaktif'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Delivery Methods & Verification Config (BR-D03) */}
      {tab === 'METHODS' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-canvas border border-line flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="text-xs text-ink space-y-1">
              <p className="font-bold">Aturan Verifikasi Layanan Pengiriman Pihak Ketiga (BR-D03)</p>
              <p className="text-muted">
                Sesuai SRS Bab 5A.2, <strong>Pengiriman Shopee</strong> tidak boleh diaktifkan ke pelanggan sebelum tim bisnis memverifikasi jenis layanan & akun mitra (flag <code className="font-mono">isVerified = true</code>). Sementara <strong>GoSend</strong> beroperasi dalam mode <code className="font-mono">MANUAL</code> pada tahap MVP.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {deliveryMethods.map((m) => (
              <div
                key={m.code}
                className="bg-white rounded-2xl border border-line p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-primary" />
                      <h3 className="text-base font-bold text-ink">{m.name}</h3>
                    </div>
                    <p className="text-xs text-muted mt-1">{m.description}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold shrink-0 ${
                      m.isActive ? 'bg-leaf-soft text-leaf-strong' : 'bg-sunken text-muted'
                    }`}
                  >
                    {m.isActive ? 'Aktif di Checkout' : 'Nonaktif'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-line text-xs">
                  <div>
                    <label className="block font-bold text-muted mb-1">Mode Integrasi</label>
                    <select
                      value={m.integrationMode}
                      onChange={(e) =>
                        updateDeliveryMethodConfig(m.code, {
                          integrationMode: e.target.value as IntegrationMode,
                        })
                      }
                      className="w-full h-9 px-2.5 rounded-xl border border-line bg-white font-semibold"
                    >
                      <option value="NONE">NONE (Belum Tersedia)</option>
                      <option value="MANUAL">MANUAL (Input Resi/Kurir)</option>
                      <option value="API">API (Otomatis)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-muted mb-1">Verifikasi Bisnis</label>
                    <button
                      type="button"
                      onClick={() =>
                        updateDeliveryMethodConfig(m.code, { isVerified: !m.isVerified })
                      }
                      className={`w-full h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                        m.isVerified
                          ? 'bg-leaf-soft border-leaf/30 text-leaf-strong'
                          : 'bg-saffron-soft border-saffron/40 text-saffron-strong'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{m.isVerified ? 'Terverifikasi' : 'Belum Diverifikasi'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-muted">
                    Estimasi: {m.baseEstimateMinutes}
                  </span>
                  <button
                    type="button"
                    disabled={!m.isVerified && m.code === 'SHOPEE_DELIVERY' && !m.isActive}
                    onClick={() => updateDeliveryMethodConfig(m.code, { isActive: !m.isActive })}
                    className="px-4 py-1.5 rounded-md bg-primary disabled:opacity-40 text-white text-xs font-bold"
                  >
                    {m.isActive ? 'Nonaktifkan Metode' : 'Aktifkan Metode'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assign Courier Modal */}
      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleAssignSubmit}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">
              Tugaskan Kurir ({assignTarget.orderNumber})
            </h3>
            <p className="text-xs text-muted">
              Metode: <strong>{assignTarget.methodNameSnapshot}</strong> ({assignTarget.bookingMode})
            </p>

            {assignTarget.methodCode === 'INTERNAL' && (
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Pilih Kurir Internal
                </label>
                <select
                  value={selectedCourierId}
                  onChange={(e) => handleCourierSelect(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm bg-white"
                >
                  <option value="">-- Pilih Kurir --</option>
                  {couriers
                    .filter((c) => c.isActive && c.courierType === 'INTERNAL')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.plateNumber})
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nama Kurir *</label>
                <input
                  type="text"
                  required
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="Nama driver"
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">No. HP Driver</label>
                <input
                  type="text"
                  value={courierPhone}
                  onChange={(e) => setCourierPhone(e.target.value)}
                  placeholder="0812..."
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Plat Nomor</label>
                <input
                  type="text"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)}
                  placeholder="B 1234 XYZ"
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Ref Booking Provider
                </label>
                <input
                  type="text"
                  value={providerBookingRef}
                  onChange={(e) => setProviderBookingRef(e.target.value)}
                  placeholder="GS-882910"
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Link Tracking (Opsional)
                </label>
                <input
                  type="url"
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Biaya Aktual Kurir (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={actualCost}
                  onChange={(e) => setActualCost(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignTarget(null)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan & Tugaskan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Service Area Modal */}
      {areaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveServiceArea({ id: editArea?.id, ...areaForm });
              setAreaModalOpen(false);
            }}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-3 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">
              {editArea ? 'Edit Area Layanan' : 'Tambah Area Layanan'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Kecamatan *</label>
                <input
                  type="text"
                  required
                  value={areaForm.kecamatan}
                  onChange={(e) => setAreaForm({ ...areaForm, kecamatan: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Kelurahan *</label>
                <input
                  type="text"
                  required
                  value={areaForm.kelurahan}
                  onChange={(e) => setAreaForm({ ...areaForm, kelurahan: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Kota</label>
                <input
                  type="text"
                  value={areaForm.city}
                  onChange={(e) => setAreaForm({ ...areaForm, city: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nama Zona</label>
                <input
                  type="text"
                  value={areaForm.zoneName}
                  onChange={(e) => setAreaForm({ ...areaForm, zoneName: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Ongkir Kurir Toko</label>
                <input
                  type="number"
                  value={areaForm.internalFee}
                  onChange={(e) => setAreaForm({ ...areaForm, internalFee: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Est. GoSend</label>
                <input
                  type="number"
                  value={areaForm.gosendEstimateFee}
                  onChange={(e) =>
                    setAreaForm({ ...areaForm, gosendEstimateFee: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                checked={areaForm.isActive}
                onChange={(e) => setAreaForm({ ...areaForm, isActive: e.target.checked })}
                className="accent-primary"
              />
              Area layanan aktif
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAreaModalOpen(false)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan Area
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Courier Modal */}
      {courierModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveCourier({ id: editCourier?.id, ...courierForm });
              setCourierModalOpen(false);
            }}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-3 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">
              {editCourier ? 'Edit Data Kurir' : 'Tambah Kurir Baru'}
            </h3>
            <div>
              <label className="block text-xs font-bold text-ink mb-1">Nama Kurir *</label>
              <input
                type="text"
                required
                value={courierForm.name}
                onChange={(e) => setCourierForm({ ...courierForm, name: e.target.value })}
                className="w-full h-9 px-3 rounded-xl border border-line text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Tipe</label>
                <select
                  value={courierForm.courierType}
                  onChange={(e) =>
                    setCourierForm({
                      ...courierForm,
                      courierType: e.target.value as Courier['courierType'],
                    })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm bg-white"
                >
                  <option value="INTERNAL">INTERNAL</option>
                  <option value="THIRD_PARTY">THIRD_PARTY</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">No. Telepon *</label>
                <input
                  type="text"
                  required
                  value={courierForm.phone}
                  onChange={(e) => setCourierForm({ ...courierForm, phone: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Kendaraan</label>
                <input
                  type="text"
                  value={courierForm.vehicleType}
                  onChange={(e) => setCourierForm({ ...courierForm, vehicleType: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Plat Nomor</label>
                <input
                  type="text"
                  value={courierForm.plateNumber}
                  onChange={(e) => setCourierForm({ ...courierForm, plateNumber: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-line text-sm font-mono"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                checked={courierForm.isActive}
                onChange={(e) => setCourierForm({ ...courierForm, isActive: e.target.checked })}
                className="accent-primary"
              />
              Kurir aktif
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCourierModalOpen(false)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan Kurir
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
