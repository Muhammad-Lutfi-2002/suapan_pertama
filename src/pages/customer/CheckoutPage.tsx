import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import {
  CheckCircle2,
  MapPin,
  Store,
  Truck,
  Bike,
  Package,
  Clock,
  CreditCard,
  QrCode,
  Building2,
  Smartphone,
  ShieldCheck,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DELIVERY_TIME_SLOTS, TODAY_DATE } from '../../data/mockData';
import {
  formatDateID,
  formatRupiah,
  isValidWhatsapp,
  normalizeWhatsapp,
} from '../../utils/format';
import { DeliveryMethodCode, PaymentMethod } from '../../types';
import { FoodImage } from '../../components/common/FoodImage';
import { Button } from '../../components/ui/Button';

const customerSchema = z.object({
  customerName: z.string().min(2, 'Nama minimal 2 karakter').max(60),
  customerPhone: z.string().refine(isValidWhatsapp, 'Nomor WhatsApp harus diawali 08 atau +62 (10-14 digit)'),
});

export function CheckoutPage() {
  const {
    cart,
    products,
    activeCustomer,
    deliveryMethods,
    serviceAreas,
    content,
    settings,
    getProductAvailability,
    validateVoucher,
    createOrder,
    showToast,
  } = useApp();

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const targetDate = searchParams.get('date') || cart[0]?.serviceDate || TODAY_DATE;
  const initialVoucher = searchParams.get('voucher') || '';

  const checkoutItems = useMemo(
    () => cart.filter((c) => c.serviceDate === targetDate),
    [cart, targetDate]
  );

  // Idempotency key per checkout session (BR-06)
  const [idempotencyKey] = useState(
    () => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [isGuestMode, setIsGuestMode] = useState(!activeCustomer);
  const pageTopRef = useRef<HTMLDivElement>(null);
  const isFirstStepRender = useRef(true);

  // Tiap langkah checkout punya tinggi berbeda; gulirkan kembali ke atas
  // konten agar judul langkah baru selalu terlihat setelah tombol "Lanjut".
  useEffect(() => {
    if (isFirstStepRender.current) {
      isFirstStepRender.current = false;
      return;
    }
    const container = pageTopRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const headerOffset = 64 + 20;
    const top = container.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(top, 0), behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [step]);

  // Step 1: Customer info
  const [customerName, setCustomerName] = useState(activeCustomer?.name || '');
  const [customerPhone, setCustomerPhone] = useState(activeCustomer?.phoneWa || '');
  const [customerEmail, setCustomerEmail] = useState(activeCustomer?.email || '');

  // Step 2: Delivery Method & Address
  const defaultAddress =
    activeCustomer?.addresses.find((a) => a.isDefault) || activeCustomer?.addresses[0];
  const [selectedMethod, setSelectedMethod] = useState<DeliveryMethodCode>('INTERNAL');
  const [selectedAddressId, setSelectedAddressId] = useState<string>(defaultAddress?.id || 'custom');
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    defaultAddress?.zoneId || serviceAreas[0]?.id || ''
  );
  const [recipientName, setRecipientName] = useState(
    defaultAddress?.recipientName || activeCustomer?.name || ''
  );
  const [recipientPhone, setRecipientPhone] = useState(
    defaultAddress?.recipientPhone || activeCustomer?.phoneWa || ''
  );
  const [addressLine, setAddressLine] = useState(defaultAddress?.addressLine || '');
  const [courierNote, setCourierNote] = useState(defaultAddress?.courierNote || '');

  // Step 3: Schedule
  const [selectedSlot, setSelectedSlot] = useState(DELIVERY_TIME_SLOTS[1].label);
  const [customerNote, setCustomerNote] = useState('');

  // Step 4: Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [vaBank, setVaBank] = useState(settings.enabledVaBanks[0] || 'BCA');
  const [voucherCode, setVoucherCode] = useState(initialVoucher);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formErrorTick, setFormErrorTick] = useState(0);
  const errorRef = useRef<HTMLDivElement>(null);

  const reportFormError = (message: string) => {
    setFormError(message);
    setFormErrorTick((tick) => tick + 1);
  };

  // Di ponsel/tablet tombol lanjut menempel di bawah layar; tanpa ini pesan
  // validasi di bagian atas halaman tidak terlihat saat tombol ditekan.
  useEffect(() => {
    if (formErrorTick === 0) return;
    const el = errorRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }, [formErrorTick]);

  const subtotal = checkoutItems.reduce((sum, ci) => {
    const avail = getProductAvailability(ci.productId, targetDate);
    return sum + avail.effectivePrice * ci.quantity;
  }, 0);

  const activeArea = serviceAreas.find((a) => a.id === selectedZoneId);
  const shippingFee = useMemo(() => {
    if (selectedMethod === 'PICKUP') return 0;
    if (!activeArea) return 0;
    if (selectedMethod === 'INTERNAL') return activeArea.internalFee;
    if (selectedMethod === 'GOSEND') return activeArea.gosendEstimateFee;
    if (selectedMethod === 'SHOPEE_DELIVERY') return activeArea.shopeeEstimateFee;
    return 0;
  }, [selectedMethod, activeArea]);

  const voucherRes = voucherCode
    ? validateVoucher(voucherCode, subtotal, selectedMethod)
    : null;
  const discountTotal = voucherRes?.valid ? voucherRes.discountAmount : 0;
  const shippingDiscount = voucherRes?.valid
    ? Math.min(shippingFee, voucherRes.shippingDiscount)
    : 0;
  const grandTotal = Math.max(0, subtotal - discountTotal + shippingFee - shippingDiscount);

  const handleSelectSavedAddress = (addrId: string) => {
    setSelectedAddressId(addrId);
    const addr = activeCustomer?.addresses.find((a) => a.id === addrId);
    if (addr) {
      setSelectedZoneId(addr.zoneId);
      setRecipientName(addr.recipientName);
      setRecipientPhone(addr.recipientPhone);
      setAddressLine(`${addr.addressLine}, ${addr.kelurahan}, ${addr.kecamatan}`);
      setCourierNote(addr.courierNote || '');
    }
  };

  const validateStepAndNext = (targetStep: 1 | 2 | 3 | 4 | 5) => {
    setFormError('');
    if (targetStep > 1) {
      const check = customerSchema.safeParse({ customerName, customerPhone });
      if (!check.success) {
        reportFormError(check.error.issues[0].message);
        setStep(1);
        return;
      }
    }
    if (targetStep > 2 && selectedMethod !== 'PICKUP') {
      if (!selectedZoneId || !activeArea) {
        reportFormError('Pilih kecamatan/wilayah layanan yang tersedia.');
        setStep(2);
        return;
      }
      if (subtotal < activeArea.minSpend) {
        reportFormError(
          `Minimal belanja untuk ${activeArea.kecamatan} adalah ${formatRupiah(activeArea.minSpend)}.`
        );
        setStep(2);
        return;
      }
      if (addressLine.trim().length < 10) {
        reportFormError('Lengkapi alamat tujuan minimal 10 karakter.');
        setStep(2);
        return;
      }
      if (!isValidWhatsapp(recipientPhone || customerPhone)) {
        reportFormError('Nomor telepon penerima tidak valid.');
        setStep(2);
        return;
      }
    }
    setStep(targetStep);
  };

  const handleSubmitOrder = () => {
    setFormError('');
    const check = customerSchema.safeParse({ customerName, customerPhone });
    if (!check.success) {
      reportFormError(check.error.issues[0].message);
      setStep(1);
      return;
    }
    if (selectedMethod !== 'PICKUP' && addressLine.trim().length < 10) {
      reportFormError('Alamat pengiriman belum lengkap.');
      setStep(2);
      return;
    }
    if (!agreedTerms) {
      reportFormError('Centang persetujuan syarat dan kebijakan pembatalan.');
      return;
    }

    setSubmitting(true);
    const channelLabel =
      paymentMethod === 'QRIS'
        ? 'QRIS Dinamis'
        : paymentMethod === 'VA'
        ? `${vaBank} Virtual Account`
        : 'ShopeePay (Simulasi)';

    const res = createOrder({
      idempotencyKey,
      serviceDate: targetDate,
      items: checkoutItems,
      customerName: customerName.trim(),
      customerPhone: normalizeWhatsapp(customerPhone),
      customerEmail: customerEmail.trim() || undefined,
      isGuest: isGuestMode || !activeCustomer,
      deliveryMethod: selectedMethod,
      zoneId: selectedZoneId,
      addressText:
        selectedMethod === 'PICKUP'
          ? content.storeAddress
          : `${addressLine.trim()}${activeArea ? `, Kec. ${activeArea.kecamatan}, ${activeArea.city}` : ''}`,
      recipientName: (recipientName || customerName).trim(),
      recipientPhone: normalizeWhatsapp(recipientPhone || customerPhone),
      courierNote: courierNote.trim(),
      slotLabel: selectedSlot,
      customerNote: customerNote.trim(),
      voucherCode: voucherRes?.valid ? voucherRes.voucher?.code : undefined,
      paymentMethod,
      paymentChannel: channelLabel,
    });

    setSubmitting(false);
    if (!res.ok || !res.order) {
      reportFormError(res.error || 'Gagal membuat pesanan.');
      showToast(res.error || 'Gagal membuat pesanan.', 'error', { title: 'Pesanan belum dibuat' });
      return;
    }

    if (res.order.totalAmount === 0) {
      navigate(`/orders/${res.order.id}`);
    } else {
      navigate(`/payment/${res.order.id}`);
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-16 text-center">
        <h1 className="page-title">
          Tidak ada item untuk di-checkout
        </h1>
        <p className="text-sm text-muted mt-2 mb-5">
          Silakan pilih menu terlebih dahulu dari katalog kami.
        </p>
        <Button size="lg" onClick={() => navigate('/menu')}>
          Ke Katalog Menu
        </Button>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1, label: 'Data Pemesan' },
    { num: 2, label: 'Penerimaan' },
    { num: 3, label: 'Jadwal' },
    { num: 4, label: 'Pembayaran' },
    { num: 5, label: 'Ringkasan' },
  ] as const;

  const getMethodIcon = (code: DeliveryMethodCode) => {
    if (code === 'PICKUP') return Store;
    if (code === 'INTERNAL') return Bike;
    if (code === 'GOSEND') return Truck;
    return Package;
  };

  return (
    <div ref={pageTopRef} className="min-h-screen bg-canvas py-5 md:py-10">
      <div className="mx-auto max-w-[1200px] space-y-4 px-4 md:space-y-6 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="page-title">Checkout Pesanan</h1>
            <p className="text-sm text-muted">
              Jadwal Layanan: <strong className="text-ink">{formatDateID(targetDate)}</strong>
            </p>
          </div>
          <Link
            to="/cart"
            className="-mx-2 inline-flex min-h-11 items-center px-2 text-xs font-semibold text-primary hover:underline"
          >
            Kembali ke Keranjang
          </Link>
        </div>

        {/* Step Indicator */}
        <div className="bg-white rounded-2xl border border-line p-3">
          <div className="md:hidden">
            <div className="flex items-center">
              {stepsMeta.map((s, index) => {
                const isCurrent = step === s.num;
                const isDone = step > s.num;
                return (
                  <div
                    key={s.num}
                    className={`flex items-center ${index < stepsMeta.length - 1 ? 'flex-1' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => validateStepAndNext(s.num)}
                      aria-label={`Langkah ${s.num}: ${s.label}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full"
                    >
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-full border text-xs font-bold tabular-nums transition-colors ${
                          isCurrent
                            ? 'border-primary bg-primary text-white'
                            : isDone
                            ? 'border-leaf bg-leaf-soft text-leaf-strong'
                            : 'border-line text-muted'
                        }`}
                      >
                        {isDone ? '✓' : s.num}
                      </span>
                    </button>
                    {index < stepsMeta.length - 1 && (
                      <span
                        className={`h-0.5 flex-1 rounded-full ${isDone ? 'bg-leaf' : 'bg-line'}`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-1 text-center text-xs font-semibold text-ink">
              Langkah {step} dari {stepsMeta.length} · {stepsMeta[step - 1].label}
            </p>
          </div>

          <div className="hidden items-center justify-between gap-2 overflow-x-auto md:flex">
            {stepsMeta.map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => validateStepAndNext(s.num)}
                aria-current={step === s.num ? 'step' : undefined}
                className={`flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                  step === s.num
                    ? 'bg-primary text-white'
                    : step > s.num
                    ? 'bg-leaf-soft text-leaf-strong'
                    : 'text-muted hover:bg-canvas'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white/25 border border-current flex items-center justify-center text-[11px] tabular-nums">
                  {step > s.num ? '✓' : s.num}
                </span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {formError && (
          <div
            ref={errorRef}
            role="alert"
            className="p-4 rounded-xl bg-brick-soft border border-brick/25 flex items-center gap-2.5 text-sm text-brick font-medium"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form Steps */}
          <div className="lg:col-span-8 space-y-5">
            <details className="group lg:hidden bg-white rounded-xl border border-line">
              <summary className="flex min-h-12 list-none cursor-pointer items-center justify-between gap-3 px-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2">
                  <ChevronDown className="w-4 h-4 text-muted transition-transform group-open:rotate-180" />
                  <span>Rincian biaya</span>
                </span>
                <span className="tabular-nums text-primary">{formatRupiah(grandTotal)}</span>
              </summary>
              <dl className="space-y-2 border-t border-line px-4 py-3 text-sm tabular-nums">
                {[
                  ['Subtotal', subtotal],
                  ['Ongkos kirim', shippingFee],
                  ['Diskon', -discountTotal],
                  ['Potongan ongkir', -shippingDiscount],
                ].map(([label, value]) =>
                  value === 0 && String(label) !== 'Subtotal' ? null : (
                    <div key={label} className="flex justify-between">
                      <dt className="text-muted">{label}</dt>
                      <dd>{Number(value) < 0 ? '-' : ''}{formatRupiah(Math.abs(Number(value)))}</dd>
                    </div>
                  )
                )}
              </dl>
            </details>
            {/* Step 1: Customer Information */}
            {step === 1 && (
              <section className="bg-white rounded-2xl border border-line p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-ink">
                    Langkah 1 — Informasi Pemesan
                  </h2>
                  {activeCustomer && (
                    <div className="inline-flex rounded-full border border-line bg-canvas p-1 text-xs">
                      <button
                        type="button"
                        aria-pressed={!isGuestMode}
                        onClick={() => {
                          setIsGuestMode(false);
                          setCustomerName(activeCustomer.name);
                          setCustomerPhone(activeCustomer.phoneWa);
                          setCustomerEmail(activeCustomer.email);
                        }}
                        className={`min-h-11 rounded-full px-4 font-semibold transition-colors ${
                          !isGuestMode ? 'bg-primary text-white' : 'text-muted'
                        }`}
                      >
                        Akun ({activeCustomer.name.split(' ')[0]})
                      </button>
                      <button
                        type="button"
                        aria-pressed={isGuestMode}
                        onClick={() => setIsGuestMode(true)}
                        className={`min-h-11 rounded-full px-4 font-semibold transition-colors ${
                          isGuestMode ? 'bg-primary text-white' : 'text-muted'
                        }`}
                      >
                        Guest Checkout
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">
                      Nama Lengkap Pemesan <span className="text-brick">*</span>
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Rina Marlina"
                      className="w-full h-11 px-3.5 rounded-xl border border-line text-base focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">
                      Nomor WhatsApp Aktif <span className="text-brick">*</span>
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="081234567890"
                      className="w-full h-11 px-3.5 rounded-xl border border-line text-base focus:outline-none focus:border-primary"
                    />
                    <p className="text-[11px] text-muted mt-1">
                      Digunakan untuk verifikasi pelacakan pesanan &amp; info kurir.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="email@contoh.com"
                    className="w-full h-11 px-3.5 rounded-xl border border-line text-base focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="cta-bar lg:static lg:justify-end lg:pt-2">
                  <Button size="lg" onClick={() => validateStepAndNext(2)} className="max-lg:flex-1">
                    Lanjut ke Metode Penerimaan
                  </Button>
                </div>
              </section>
            )}

            {/* Step 2: Delivery Method */}
            {step === 2 && (
              <section className="bg-white rounded-2xl border border-line p-6 space-y-5">
                <h2 className="text-lg font-bold text-ink">
                  Langkah 2 — Metode Penerimaan &amp; Alamat
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {deliveryMethods
                    .sort((a, b) => a.sortOrder - b.sortOrder)
                    .map((m) => {
                      const Icon = getMethodIcon(m.code);
                      const disabled = !m.isActive || !m.isVerified;
                      const estFee =
                        m.code === 'PICKUP'
                          ? 0
                          : m.code === 'INTERNAL'
                          ? activeArea?.internalFee ?? 10000
                          : m.code === 'GOSEND'
                          ? activeArea?.gosendEstimateFee ?? 18000
                          : activeArea?.shopeeEstimateFee ?? 17000;

                      return (
                        <button
                          key={m.code}
                          type="button"
                          disabled={disabled}
                          onClick={() => setSelectedMethod(m.code)}
                          className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between gap-2 ${
                            disabled
                              ? 'opacity-60 bg-canvas border-line cursor-not-allowed'
                              : selectedMethod === m.code
                              ? 'border-primary bg-tint-soft'
                              : 'border-line bg-white hover:border-primary'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-full bg-white border border-line flex items-center justify-center text-primary shrink-0">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-ink">{m.name}</p>
                                <p className="text-[11px] text-muted">{m.baseEstimateMinutes}</p>
                              </div>
                            </div>
                            <span className="text-sm font-extrabold text-ink tabular-nums shrink-0">
                              {disabled ? 'Nonaktif' : formatRupiah(estFee)}
                            </span>
                          </div>
                          <p className="text-xs text-muted leading-snug">{m.description}</p>
                          {disabled && (
                            <p className="text-[11px] font-semibold text-brick">
                              {m.customerNote}
                            </p>
                          )}
                        </button>
                      );
                    })}
                </div>

                {selectedMethod === 'PICKUP' ? (
                  <div className="p-4 rounded-2xl bg-canvas border border-line space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-ink">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span>Lokasi Pengambilan (Dapur Suapan Pertama)</span>
                    </div>
                    <p className="text-sm text-ink">{content.storeAddress}</p>
                    <p className="text-xs text-muted">
                      Jam operasional: {content.operationalHoursText}. Kode pickup akan muncul setelah pembayaran terverifikasi.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 pt-2 border-t border-line">
                    {activeCustomer && activeCustomer.addresses.length > 0 && !isGuestMode && (
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          Pilih Alamat Tersimpan
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {activeCustomer.addresses.map((addr) => (
                            <button
                              key={addr.id}
                              type="button"
                              onClick={() => handleSelectSavedAddress(addr.id)}
                              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                                selectedAddressId === addr.id
                                  ? 'border-primary bg-tint-soft text-ink'
                                  : 'border-line text-muted'
                              }`}
                            >
                              {addr.label} — {addr.kecamatan}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAddressId('custom');
                              setAddressLine('');
                            }}
                            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                              selectedAddressId === 'custom'
                                ? 'border-primary bg-tint-soft text-ink'
                                : 'border-line text-muted'
                            }`}
                          >
                            + Alamat Baru
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          Kecamatan / Area Layanan <span className="text-brick">*</span>
                        </label>
                        <select
                          value={selectedZoneId}
                          onChange={(e) => setSelectedZoneId(e.target.value)}
                          className="w-full h-11 px-3 rounded-xl border border-line bg-white text-sm text-ink focus:outline-none focus:border-primary"
                        >
                          {serviceAreas
                            .filter((a) => a.isActive)
                            .map((a) => (
                              <option key={a.id} value={a.id}>
                                Kec. {a.kecamatan}, {a.city} ({a.zoneName})
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          Nama Penerima <span className="text-brick">*</span>
                        </label>
                        <input
                          type="text"
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          placeholder="Nama penerima di lokasi"
                          className="w-full h-11 px-3.5 rounded-xl border border-line text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          Telepon Penerima <span className="text-brick">*</span>
                        </label>
                        <input
                          type="tel"
                          value={recipientPhone}
                          onChange={(e) => setRecipientPhone(e.target.value)}
                          placeholder="081234567890"
                          className="w-full h-11 px-3.5 rounded-xl border border-line text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          Catatan untuk Kurir (Opsional)
                        </label>
                        <input
                          type="text"
                          maxLength={200}
                          value={courierNote}
                          onChange={(e) => setCourierNote(e.target.value)}
                          placeholder="Pagar putih, titip satpam..."
                          className="w-full h-11 px-3.5 rounded-xl border border-line text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ink mb-1.5">
                        Alamat Lengkap (Jalan, No. Rumah, RT/RW, Patokan) <span className="text-brick">*</span>
                      </label>
                      <textarea
                        rows={3}
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        placeholder="Jl. Mawar No. 12 RT 02/04, samping Masjid Al-Ikhlas..."
                        className="w-full p-3 rounded-xl border border-line text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                )}

                <div className="hidden justify-between gap-3 pt-2 lg:flex">
                  <Button variant="secondary" size="lg" onClick={() => setStep(1)}>
                    Sebelumnya
                  </Button>
                  <Button size="lg" onClick={() => validateStepAndNext(3)}>
                    Lanjut ke Jadwal
                  </Button>
                </div>
                <div className="cta-bar lg:hidden">
                  <Button variant="secondary" size="lg" onClick={() => setStep(1)} className="shrink-0 px-4">
                    Kembali
                  </Button>
                  <Button size="lg" onClick={() => validateStepAndNext(3)} className="min-w-0 flex-1">
                    Lanjut ke Jadwal
                  </Button>
                </div>
              </section>
            )}

            {/* Step 3: Schedule */}
            {step === 3 && (
              <section className="bg-white rounded-2xl border border-line p-6 space-y-5">
                <h2 className="text-lg font-bold text-ink">
                  Langkah 3 — Jadwal {selectedMethod === 'PICKUP' ? 'Pengambilan' : 'Pengantaran'}
                </h2>

                <div className="p-3.5 rounded-xl bg-canvas border border-line flex items-center justify-between text-sm">
                  <span className="text-muted">Tanggal Pesanan</span>
                  <strong className="text-ink">{formatDateID(targetDate)}</strong>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-2">
                    Pilih Slot Waktu (Jam Operasional {settings.openHour} – {settings.closeHour} WIB)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {DELIVERY_TIME_SLOTS.map((slot) => {
                      const isFull = slot.used >= slot.capacity;
                      const remaining = slot.capacity - slot.used;
                      return (
                        <button
                          key={slot.label}
                          type="button"
                          disabled={isFull}
                          onClick={() => setSelectedSlot(slot.label)}
                          className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
                            isFull
                              ? 'bg-tint border-line opacity-60 cursor-not-allowed'
                              : selectedSlot === slot.label
                              ? 'border-primary bg-tint-soft'
                              : 'border-line bg-white hover:border-primary'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-sm font-bold text-ink">
                            <Clock className="w-4 h-4 text-primary" />
                            <span>{slot.label}</span>
                          </div>
                          <span
                            className={`text-xs font-semibold tabular-nums ${
                              isFull ? 'text-brick' : 'text-leaf-strong'
                            }`}
                          >
                            {isFull ? 'Slot Penuh' : `Sisa ${remaining} slot`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    Catatan Umum Pesanan (Opsional)
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Contoh: Tolong sertakan sendok plastik 4 buah..."
                    className="w-full h-11 px-3.5 rounded-xl border border-line text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="hidden justify-between gap-3 pt-2 lg:flex">
                  <Button variant="secondary" size="lg" onClick={() => setStep(2)}>
                    Sebelumnya
                  </Button>
                  <Button size="lg" onClick={() => validateStepAndNext(4)}>
                    Lanjut ke Pembayaran
                  </Button>
                </div>
                <div className="cta-bar lg:hidden">
                  <Button variant="secondary" size="lg" onClick={() => setStep(2)} className="shrink-0 px-4">
                    Kembali
                  </Button>
                  <Button size="lg" onClick={() => validateStepAndNext(4)} className="min-w-0 flex-1">
                    Lanjut ke Pembayaran
                  </Button>
                </div>
              </section>
            )}

            {/* Step 4: Payment Method */}
            {step === 4 && (
              <section className="bg-white rounded-2xl border border-line p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Langkah 4 — Metode Pembayaran (Simulasi Demo)
                  </h2>
                  <p className="text-xs text-muted mt-1">
                    Pembayaran ini adalah simulasi UI frontend. Tidak memproses transaksi atau dana sungguhan.
                  </p>
                </div>

                <div className="space-y-3">
                  {settings.enableQris && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('QRIS')}
                      className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-colors ${
                        paymentMethod === 'QRIS'
                          ? 'border-primary bg-tint-soft'
                          : 'border-line hover:border-primary'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-line flex items-center justify-center text-primary">
                          <QrCode className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-ink">QRIS Dinamis</p>
                          <p className="text-xs text-muted">
                            Scan lewat GoPay, OVO, Dana, ShopeePay, atau Mobile Banking · Batas {settings.qrisExpiryMinutes} menit
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-primary">Simulasi</span>
                    </button>
                  )}

                  {settings.enableVa && (
                    <div
                      className={`p-4 rounded-2xl border transition-colors ${
                        paymentMethod === 'VA'
                          ? 'border-primary bg-tint-soft'
                          : 'border-line'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('VA')}
                        className="w-full text-left flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white border border-line flex items-center justify-center text-primary">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-ink">Virtual Account Bank</p>
                            <p className="text-xs text-muted">
                              Transfer nominal tertutup otomatis · Batas {settings.vaExpiryMinutes} menit
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-primary">Simulasi</span>
                      </button>

                      {paymentMethod === 'VA' && (
                        <div className="mt-3 pt-3 border-t border-line flex flex-wrap gap-2">
                          {settings.enabledVaBanks.map((bank) => (
                            <button
                              key={bank}
                              type="button"
                              onClick={() => setVaBank(bank)}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border ${
                                vaBank === bank
                                  ? 'bg-primary text-white border-primary'
                                  : 'bg-white text-ink border-line'
                              }`}
                            >
                              VA {bank}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {settings.enableShopeePay && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('SHOPEEPAY')}
                      className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-colors ${
                        paymentMethod === 'SHOPEEPAY'
                          ? 'border-primary bg-tint-soft'
                          : 'border-line hover:border-primary'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-line flex items-center justify-center text-primary">
                          <Smartphone className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-ink">ShopeePay</p>
                          <p className="text-xs text-muted">
                            Pembayaran dompet digital melalui halaman simulasi pengalihan
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-primary">Simulasi</span>
                    </button>
                  )}
                </div>

                <div className="hidden justify-between gap-3 pt-2 lg:flex">
                  <Button variant="secondary" size="lg" onClick={() => setStep(3)}>
                    Sebelumnya
                  </Button>
                  <Button size="lg" onClick={() => validateStepAndNext(5)}>
                    Tinjau Ringkasan Pesanan
                  </Button>
                </div>
                <div className="cta-bar lg:hidden">
                  <Button variant="secondary" size="lg" onClick={() => setStep(3)} className="shrink-0 px-4">
                    Kembali
                  </Button>
                  <Button size="lg" onClick={() => validateStepAndNext(5)} className="min-w-0 flex-1">
                    Tinjau Ringkasan
                  </Button>
                </div>
              </section>
            )}

            {/* Step 5: Final Review */}
            {step === 5 && (
              <section className="bg-white rounded-2xl border border-line p-6 space-y-5">
                <h2 className="text-lg font-bold text-ink">
                  Langkah 5 — Tinjau &amp; Buat Pesanan
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-xl bg-canvas border border-line space-y-1">
                    <p className="text-xs font-bold text-primary">Pemesan &amp; Jadwal</p>
                    <p className="font-bold text-ink">{customerName}</p>
                    <p className="text-xs text-muted">WA: +{normalizeWhatsapp(customerPhone)}</p>
                    <p className="text-xs text-ink pt-1">
                      {formatDateID(targetDate)} · {selectedSlot}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-canvas border border-line space-y-1">
                    <p className="text-xs font-bold text-primary">Penerimaan &amp; Pembayaran</p>
                    <p className="font-bold text-ink">
                      {deliveryMethods.find((m) => m.code === selectedMethod)?.name}
                    </p>
                    <p className="text-xs text-muted line-clamp-2">
                      {selectedMethod === 'PICKUP'
                        ? content.storeAddress
                        : `${addressLine} (${activeArea?.kecamatan})`}
                    </p>
                    <p className="text-xs font-semibold text-ink pt-1">
                      Bayar via: {paymentMethod === 'VA' ? `VA ${vaBank}` : paymentMethod}
                    </p>
                  </div>
                </div>

                {/* Items snapshot */}
                <div className="divide-y divide-line border border-line rounded-xl overflow-hidden">
                  {checkoutItems.map((ci) => {
                    const prod = products.find((p) => p.id === ci.productId);
                    if (!prod) return null;
                    const avail = getProductAvailability(ci.productId, targetDate);
                    return (
                      <div key={ci.id} className="p-3.5 flex items-center justify-between gap-3 bg-white">
                        <div className="flex items-center gap-3 min-w-0">
                          <FoodImage
                            src={prod.image}
                            alt={prod.name}
                            className="w-14 h-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-ink truncate">
                              {ci.quantity}x {prod.name}
                            </p>
                            {ci.note && (
                              <p className="text-xs text-muted truncate">"{ci.note}"</p>
                            )}
                          </div>
                        </div>
                        <span className="text-sm font-bold text-ink tabular-nums shrink-0">
                          {formatRupiah(avail.effectivePrice * ci.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-tint-soft border border-line cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-primary"
                  />
                  <span className="text-xs text-ink leading-relaxed">
                    Saya menyetujui kebijakan pemesanan &amp; pembatalan bertingkat Suapan Pertama (pesanan diproses setelah pembayaran terverifikasi; pembatalan setelah dimasak mengikuti persetujuan admin).
                  </span>
                </label>

                <div className="hidden justify-between gap-3 pt-2 lg:flex">
                  <Button variant="secondary" size="lg" onClick={() => setStep(4)}>
                    Ubah Pembayaran
                  </Button>
                  <Button
                    size="lg"
                    loading={submitting}
                    disabled={submitting}
                    onClick={handleSubmitOrder}
                  >
                    {!submitting && <CreditCard className="h-4 w-4" aria-hidden="true" />}
                    <span>
                      {submitting
                        ? 'Membuat Pesanan...'
                        : `Buat Pesanan & Bayar · ${formatRupiah(grandTotal)}`}
                    </span>
                  </Button>
                </div>
                <div className="cta-bar lg:hidden">
                  <Button variant="secondary" size="lg" onClick={() => setStep(4)} className="shrink-0 px-4">
                    Ubah
                  </Button>
                  <Button
                    size="lg"
                    loading={submitting}
                    disabled={submitting}
                    onClick={handleSubmitOrder}
                    className="min-w-0 flex-1 px-4"
                  >
                    {!submitting && <CreditCard className="h-4 w-4" aria-hidden="true" />}
                    <span className="truncate">
                      {submitting ? 'Memproses...' : `Buat Pesanan · ${formatRupiah(grandTotal)}`}
                    </span>
                  </Button>
                </div>
              </section>
            )}
          </div>

          {/* Right Sticky Order Summary */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-line p-5 space-y-4 lg:sticky lg:top-24">
            <h3 className="text-base font-bold text-ink">Ringkasan Transaksi</h3>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {checkoutItems.map((ci) => {
                const prod = products.find((p) => p.id === ci.productId);
                if (!prod) return null;
                const avail = getProductAvailability(ci.productId, targetDate);
                return (
                  <div key={ci.id} className="flex justify-between gap-2 text-xs">
                    <span className="text-ink">
                      {ci.quantity}x {prod.name}
                    </span>
                    <span className="font-semibold text-ink tabular-nums shrink-0">
                      {formatRupiah(avail.effectivePrice * ci.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-line">
              <label className="block text-xs font-semibold text-muted mb-1">
                Kode Voucher
              </label>
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="HEMAT10 / ONGKIR10"
                className="w-full h-9 px-3 rounded-lg border border-line text-xs font-mono"
              />
              {voucherCode && voucherRes && (
                <p
                  className={`text-[11px] mt-1 font-medium ${
                    voucherRes.valid ? 'text-leaf-strong' : 'text-brick'
                  }`}
                >
                  {voucherRes.valid
                    ? `Voucher ${voucherRes.voucher?.code} diterapkan.`
                    : voucherRes.reason}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-line space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-semibold tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-leaf-strong">
                  <span>Diskon Voucher</span>
                  <span className="font-semibold tabular-nums">-{formatRupiah(discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Ongkos Kirim</span>
                <span className="font-semibold tabular-nums">{formatRupiah(shippingFee)}</span>
              </div>
              {shippingDiscount > 0 && (
                <div className="flex justify-between text-leaf-strong">
                  <span>Potongan Ongkir</span>
                  <span className="font-semibold tabular-nums">-{formatRupiah(shippingDiscount)}</span>
                </div>
              )}
              <div className="pt-2.5 border-t border-line flex justify-between items-baseline">
                <span className="font-bold text-ink">Total Bayar</span>
                <span className="text-xl font-extrabold text-ink tabular-nums">
                  {formatRupiah(grandTotal)}
                </span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2 text-[11px] text-muted">
              <ShieldCheck className="w-4 h-4 text-leaf shrink-0" />
              <span>Stok dikunci saat pesanan dibuat. Pembayaran diverifikasi otomatis.</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
