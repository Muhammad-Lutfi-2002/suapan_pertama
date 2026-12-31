import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bike,
  Building2,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  MapPin,
  Package,
  QrCode,
  ShieldCheck,
  Smartphone,
  Store,
  Truck,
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
import { CheckoutStepper } from '../../components/checkout/CheckoutStepper';
import { EASE_SOFT, stepSlide } from '../../lib/motion';
import { cn } from '../../lib/cn';

const customerSchema = z.object({
  customerName: z.string().trim().min(2, 'Nama minimal 2 karakter').max(60),
  customerPhone: z
    .string()
    .refine(isValidWhatsapp, 'Nomor WhatsApp harus diawali 08 atau +62 (10–14 digit)'),
});

const STEPS = [
  { num: 1, label: 'Data Pemesan', shortLabel: 'Pemesan' },
  { num: 2, label: 'Penerimaan', shortLabel: 'Terima' },
  { num: 3, label: 'Jadwal', shortLabel: 'Jadwal' },
  { num: 4, label: 'Pembayaran', shortLabel: 'Bayar' },
  { num: 5, label: 'Ringkasan', shortLabel: 'Tinjau' },
] as const;

type StepNumber = 1 | 2 | 3 | 4 | 5;

interface FieldErrors {
  customerName?: string;
  customerPhone?: string;
  zoneId?: string;
  recipientPhone?: string;
  addressLine?: string;
  terms?: string;
}

const firstError = (errors: FieldErrors) =>
  [errors.customerName, errors.customerPhone, errors.zoneId, errors.recipientPhone, errors.addressLine, errors.terms].find(
    Boolean
  ) ?? '';

const fieldClass = (invalid?: boolean) =>
  cn(
    'h-12 w-full rounded-xl border bg-white px-3.5 text-base text-ink placeholder:text-muted/55 transition-colors focus:outline-none focus:border-primary',
    invalid ? 'border-brick bg-error-soft/40 focus:border-brick' : 'border-line'
  );

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-brick">
      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function StepHeading({
  kicker,
  title,
  description,
  aside,
}: {
  kicker: string;
  title: string;
  description: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="max-w-xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">{kicker}</p>
        <h2 className="mt-1 font-editorial text-[1.7rem] font-medium leading-tight text-primary sm:text-[2rem]">
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {aside}
    </div>
  );
}

function RadioMark({ checked, errored = false }: { checked: boolean; errored?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors',
        checked
          ? 'border-primary bg-primary text-white'
          : errored
            ? 'border-brick bg-white'
            : 'border-line-strong bg-white'
      )}
    >
      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
  );
}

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
  } = useApp();

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const targetDate = searchParams.get('date') || cart[0]?.serviceDate || TODAY_DATE;
  const initialVoucher = searchParams.get('voucher') || '';

  const checkoutItems = useMemo(
    () => cart.filter((c) => c.serviceDate === targetDate),
    [cart, targetDate]
  );

  // Idempotency key per checkout session (BR-06) — mencegah pesanan ganda.
  const [idempotencyKey] = useState(
    () => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  const [step, setStep] = useState<StepNumber>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isGuestMode, setIsGuestMode] = useState(!activeCustomer);
  const pageTopRef = useRef<HTMLDivElement>(null);
  const isFirstStepRender = useRef(true);

  useEffect(() => {
    if (isFirstStepRender.current) {
      isFirstStepRender.current = false;
      return;
    }
    const container = pageTopRef.current;
    if (!container) return;
    const headerOffset = 64 + 20;
    const top = container.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(top, 0), behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [step, reduceMotion]);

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

  // Submission & contextual validation
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorStep, setErrorStep] = useState<number | null>(null);
  const [formErrorTick, setFormErrorTick] = useState(0);
  const errorRef = useRef<HTMLDivElement>(null);

  const reportFormError = (message: string) => {
    setFormError(message);
    setFormErrorTick((tick) => tick + 1);
  };

  useEffect(() => {
    if (formErrorTick === 0) return;
    const el = errorRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }, [formErrorTick, reduceMotion]);

  // Begitu kolom yang salah diperbaiki, tanda galat pada stepper ikut pulih.
  useEffect(() => {
    if (errorStep === null) return;
    const unresolved =
      errorStep === 1
        ? Boolean(fieldErrors.customerName || fieldErrors.customerPhone)
        : errorStep === 2
          ? Boolean(fieldErrors.zoneId || fieldErrors.recipientPhone || fieldErrors.addressLine)
          : errorStep === 5
            ? Boolean(fieldErrors.terms)
            : false;
    if (!unresolved) {
      setErrorStep(null);
      setFormError('');
    }
  }, [fieldErrors, errorStep]);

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
      setFieldErrors((prev) => ({ ...prev, zoneId: undefined, addressLine: undefined, recipientPhone: undefined }));
    }
  };

  const validateCustomer = (): FieldErrors => {
    const errors: FieldErrors = {};
    const check = customerSchema.safeParse({ customerName, customerPhone });
    if (!check.success) {
      for (const issue of check.error.issues) {
        const key = issue.path[0];
        if (key === 'customerName') errors.customerName = issue.message;
        if (key === 'customerPhone') errors.customerPhone = issue.message;
      }
    }
    return errors;
  };

  const validateDelivery = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (selectedMethod === 'PICKUP') return errors;
    if (!selectedZoneId || !activeArea) {
      errors.zoneId = 'Pilih kecamatan/wilayah layanan yang tersedia.';
      return errors;
    }
    if (subtotal < activeArea.minSpend) {
      errors.zoneId = `Minimal belanja untuk ${activeArea.kecamatan} adalah ${formatRupiah(activeArea.minSpend)}.`;
    }
    if (addressLine.trim().length < 10) {
      errors.addressLine = 'Lengkapi alamat tujuan minimal 10 karakter.';
    }
    if (!isValidWhatsapp(recipientPhone || customerPhone)) {
      errors.recipientPhone = 'Nomor telepon penerima tidak valid.';
    }
    return errors;
  };

  /** Navigasi bebas ke belakang; ke depan selalu tervalidasi per langkah. */
  const goToStep = (target: number) => {
    if (submitting || target === step) return;
    if (target < step) {
      setDirection(-1);
      setFormError('');
      setFieldErrors({});
      setErrorStep(null);
      setStep(target as StepNumber);
      return;
    }

    for (let s = 1; s < target; s++) {
      if (s === 1) {
        const errors = validateCustomer();
        if (Object.keys(errors).length) {
          setDirection(step < 1 ? 1 : -1);
          setStep(1);
          setFieldErrors(errors);
          setErrorStep(1);
          reportFormError(firstError(errors));
          return;
        }
      }
      if (s === 2) {
        const errors = validateDelivery();
        if (Object.keys(errors).length) {
          setDirection(step < 2 ? 1 : -1);
          setStep(2);
          setFieldErrors(errors);
          setErrorStep(2);
          reportFormError(firstError(errors));
          return;
        }
      }
      if (s === 4 && !agreedTerms) {
        // Persetujuan baru diminta di langkah 5; langkah 4 tidak menghalangi.
      }
    }

    setDirection(1);
    setFormError('');
    setFieldErrors({});
    setErrorStep(null);
    setStep(target as StepNumber);
  };

  const handleSubmitOrder = () => {
    if (submitting) return;

    const customerErrors = validateCustomer();
    if (Object.keys(customerErrors).length) {
      setDirection(-1);
      setStep(1);
      setFieldErrors(customerErrors);
      setErrorStep(1);
      reportFormError(firstError(customerErrors));
      return;
    }
    const deliveryErrors = validateDelivery();
    if (Object.keys(deliveryErrors).length) {
      setStep(2);
      setFieldErrors(deliveryErrors);
      setErrorStep(2);
      reportFormError(firstError(deliveryErrors));
      return;
    }
    if (!agreedTerms) {
      setFieldErrors({ terms: 'Centang persetujuan syarat dan kebijakan pembatalan.' });
      setErrorStep(5);
      reportFormError('Centang persetujuan syarat dan kebijakan pembatalan.');
      return;
    }

    setFormError('');
    setFieldErrors({});
    setErrorStep(null);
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

    if (!res.ok || !res.order) {
      setSubmitting(false);
      reportFormError(res.error || 'Gagal membuat pesanan.');
      return;
    }

    // Biarkan tombol tetap terkunci selama navigasi agar tidak dobel.
    navigate(`/order-confirmation/${res.order.id}`);
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">Checkout</p>
        <h1 className="page-title mt-2">Tidak ada item untuk di-checkout</h1>
        <p className="mb-5 mt-2 text-sm text-muted">
          Silakan pilih menu terlebih dahulu dari katalog kami.
        </p>
        <Button size="lg" onClick={() => navigate('/menu')}>
          Ke Katalog Menu
        </Button>
      </div>
    );
  }

  const getMethodIcon = (code: DeliveryMethodCode) => {
    if (code === 'PICKUP') return Store;
    if (code === 'INTERNAL') return Bike;
    if (code === 'GOSEND') return Truck;
    return Package;
  };

  const paymentOptions: {
    value: PaymentMethod;
    title: string;
    description: string;
    Icon: typeof QrCode;
  }[] = [];
  if (settings.enableQris) {
    paymentOptions.push({
      value: 'QRIS',
      title: 'QRIS Dinamis',
      description: `Scan lewat GoPay, OVO, Dana, ShopeePay, atau Mobile Banking · batas ${settings.qrisExpiryMinutes} menit`,
      Icon: QrCode,
    });
  }
  if (settings.enableVa) {
    paymentOptions.push({
      value: 'VA',
      title: 'Virtual Account Bank',
      description: `Transfer nominal tertutup otomatis · batas ${settings.vaExpiryMinutes} menit`,
      Icon: Building2,
    });
  }
  if (settings.enableShopeePay) {
    paymentOptions.push({
      value: 'SHOPEEPAY',
      title: 'ShopeePay',
      description: 'Dompet digital melalui halaman simulasi pengalihan',
      Icon: Smartphone,
    });
  }

  const activePaymentLabel =
    paymentMethod === 'VA' ? `VA ${vaBank}` : paymentMethod === 'QRIS' ? 'QRIS Dinamis' : 'ShopeePay';

  const transition = { duration: reduceMotion ? 0 : 0.28, ease: EASE_SOFT };

  const stepFooter = (nextLabel: string) => (
    <>
      <div className="mt-7 hidden items-center justify-between gap-3 border-t border-line pt-5 lg:flex">
        <Button
          variant="secondary"
          size="lg"
          onClick={() => goToStep(step - 1)}
          disabled={step === 1 || submitting}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </Button>
        {step < 5 ? (
          <Button size="lg" onClick={() => goToStep(step + 1)}>
            <span>{nextLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button size="lg" loading={submitting} disabled={submitting} onClick={handleSubmitOrder}>
            {!submitting && <CreditCard className="h-4 w-4" aria-hidden="true" />}
            <span>{submitting ? 'Membuat Pesanan…' : `Buat Pesanan · ${formatRupiah(grandTotal)}`}</span>
          </Button>
        )}
      </div>

      <div className="cta-bar lg:hidden">
        <Button
          variant="secondary"
          size="lg"
          onClick={() => goToStep(step - 1)}
          disabled={step === 1 || submitting}
          aria-label="Kembali ke langkah sebelumnya"
          className="shrink-0 px-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        {step < 5 ? (
          <Button size="lg" onClick={() => goToStep(step + 1)} className="min-w-0 flex-1">
            <span className="truncate">{nextLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            size="lg"
            loading={submitting}
            disabled={submitting}
            onClick={handleSubmitOrder}
            className="min-w-0 flex-1 px-4"
          >
            {!submitting && <CreditCard className="h-4 w-4" aria-hidden="true" />}
            <span className="truncate">
              {submitting ? 'Memproses…' : `Buat Pesanan · ${formatRupiah(grandTotal)}`}
            </span>
          </Button>
        )}
      </div>
    </>
  );

  return (
    <div ref={pageTopRef} className="min-h-screen bg-canvas py-5 md:py-10">
      <div className="mx-auto max-w-[1200px] space-y-4 px-4 md:space-y-6 md:px-6">
        <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
              Checkout
            </p>
            <h1 className="page-title mt-1">Selesaikan Pesanan</h1>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>
                Jadwal layanan <strong className="font-semibold text-ink">{formatDateID(targetDate)}</strong>
              </span>
            </p>
          </div>
          <Link
            to="/cart"
            className="-mx-2 inline-flex min-h-11 items-center gap-1.5 self-start px-2 text-xs font-semibold text-primary hover:underline sm:self-auto"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Keranjang</span>
          </Link>
        </header>

        <CheckoutStepper
          steps={STEPS}
          current={step}
          errorStep={errorStep}
          onSelect={goToStep}
        />

        <p aria-live="polite" className="sr-only">
          Langkah {step} dari {STEPS.length}: {STEPS[step - 1].label}
        </p>

        <AnimatePresence initial={false}>
          {formError && (
            <motion.div
              ref={errorRef}
              key="form-error"
              initial={reduceMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_SOFT }}
              role="alert"
              className="flex items-center gap-2.5 rounded-2xl border border-brick/25 bg-error-soft p-4 text-sm font-medium text-brick"
            >
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left: form steps */}
          <div className="space-y-5 lg:col-span-8">
            <details className="group rounded-2xl border border-line bg-surface lg:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2">
                  <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                  <span>Rincian biaya · {checkoutItems.reduce((n, c) => n + c.quantity, 0)} porsi</span>
                </span>
                <span className="tabular-nums font-bold text-primary">{formatRupiah(grandTotal)}</span>
              </summary>
              <dl className="space-y-2 border-t border-line px-4 py-3 text-sm tabular-nums">
                {(
                  [
                    ['Subtotal', subtotal],
                    ['Ongkos kirim', shippingFee],
                    ['Diskon voucher', -discountTotal],
                    ['Potongan ongkir', -shippingDiscount],
                  ] as [string, number][]
                ).map(([label, value]) =>
                  value === 0 && label !== 'Subtotal' ? null : (
                    <div key={label} className="flex justify-between">
                      <dt className="text-muted">{label}</dt>
                      <dd className={value < 0 ? 'text-leaf-strong' : 'text-ink'}>
                        {value < 0 ? '-' : ''}
                        {formatRupiah(Math.abs(value))}
                      </dd>
                    </div>
                  )
                )}
              </dl>
            </details>

            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={reduceMotion ? undefined : stepSlide}
                initial={reduceMotion ? { opacity: 0 } : 'enter'}
                animate={reduceMotion ? { opacity: 1 } : 'center'}
                exit={reduceMotion ? { opacity: 0 } : 'exit'}
                transition={transition}
              >
                {/* STEP 1 — DATA PEMESAN */}
                {step === 1 && (
                  <section className="rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7 md:p-8">
                    <StepHeading
                      kicker={`Langkah 1 dari ${STEPS.length}`}
                      title="Informasi Pemesan"
                      description="Kami memakai nama dan WhatsApp aktif untuk mengirim kabar pesanan serta verifikasi pelacakan."
                      aside={
                        activeCustomer && (
                          <div
                            role="group"
                            aria-label="Pilih identitas pemesan"
                            className="inline-flex rounded-full border border-line bg-canvas p-1 text-xs"
                          >
                            <button
                              type="button"
                              aria-pressed={!isGuestMode}
                              onClick={() => {
                                setIsGuestMode(false);
                                setCustomerName(activeCustomer.name);
                                setCustomerPhone(activeCustomer.phoneWa);
                                setCustomerEmail(activeCustomer.email);
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  customerName: undefined,
                                  customerPhone: undefined,
                                }));
                              }}
                              className={cn(
                                'min-h-11 rounded-full px-4 font-semibold transition-colors',
                                !isGuestMode ? 'bg-primary text-white' : 'text-muted'
                              )}
                            >
                              Akun ({activeCustomer.name.split(' ')[0]})
                            </button>
                            <button
                              type="button"
                              aria-pressed={isGuestMode}
                              onClick={() => setIsGuestMode(true)}
                              className={cn(
                                'min-h-11 rounded-full px-4 font-semibold transition-colors',
                                isGuestMode ? 'bg-primary text-white' : 'text-muted'
                              )}
                            >
                              Tamu
                            </button>
                          </div>
                        )
                      }
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="checkout-name" className="mb-1.5 block text-xs font-bold text-ink">
                          Nama Lengkap Pemesan <span className="text-brick">*</span>
                        </label>
                        <input
                          id="checkout-name"
                          type="text"
                          autoComplete="name"
                          value={customerName}
                          onChange={(e) => {
                            setCustomerName(e.target.value);
                            if (fieldErrors.customerName) {
                              setFieldErrors((prev) => ({ ...prev, customerName: undefined }));
                            }
                          }}
                          placeholder="Contoh: Rina Marlina"
                          aria-invalid={Boolean(fieldErrors.customerName)}
                          aria-describedby={fieldErrors.customerName ? 'checkout-name-error' : undefined}
                          className={fieldClass(Boolean(fieldErrors.customerName))}
                        />
                        <FieldError id="checkout-name-error" message={fieldErrors.customerName} />
                      </div>
                      <div>
                        <label htmlFor="checkout-phone" className="mb-1.5 block text-xs font-bold text-ink">
                          Nomor WhatsApp Aktif <span className="text-brick">*</span>
                        </label>
                        <input
                          id="checkout-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={customerPhone}
                          onChange={(e) => {
                            setCustomerPhone(e.target.value);
                            if (fieldErrors.customerPhone) {
                              setFieldErrors((prev) => ({ ...prev, customerPhone: undefined }));
                            }
                          }}
                          placeholder="081234567890"
                          aria-invalid={Boolean(fieldErrors.customerPhone)}
                          aria-describedby={
                            fieldErrors.customerPhone ? 'checkout-phone-error' : 'checkout-phone-hint'
                          }
                          className={fieldClass(Boolean(fieldErrors.customerPhone))}
                        />
                        {!fieldErrors.customerPhone && (
                          <p id="checkout-phone-hint" className="mt-1.5 text-[11px] text-muted">
                            Dipakai untuk verifikasi pelacakan pesanan dan info kurir.
                          </p>
                        )}
                        <FieldError id="checkout-phone-error" message={fieldErrors.customerPhone} />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label htmlFor="checkout-email" className="mb-1.5 block text-xs font-bold text-ink">
                        Email <span className="font-normal text-muted">(opsional)</span>
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        autoComplete="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="email@contoh.com"
                        className={fieldClass(false)}
                      />
                    </div>

                    {stepFooter('Lanjut ke Penerimaan')}
                  </section>
                )}

                {/* STEP 2 — PENERIMAAN & ALAMAT */}
                {step === 2 && (
                  <section className="rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7 md:p-8">
                    <StepHeading
                      kicker={`Langkah 2 dari ${STEPS.length}`}
                      title="Metode Penerimaan"
                      description="Pilih cara pesanan sampai ke Anda, lalu lengkapi alamat pengiriman bila diperlukan."
                    />

                    <div
                      role="radiogroup"
                      aria-label="Metode penerimaan pesanan"
                      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                    >
                      {deliveryMethods
                        .slice()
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
                          const selected = selectedMethod === m.code;

                          return (
                            <button
                              key={m.code}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              disabled={disabled}
                              onClick={() => {
                                setSelectedMethod(m.code);
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  zoneId: undefined,
                                  addressLine: undefined,
                                  recipientPhone: undefined,
                                }));
                              }}
                              className={cn(
                                'flex flex-col justify-between gap-2.5 rounded-2xl border p-4 text-left transition-colors',
                                disabled
                                  ? 'cursor-not-allowed border-line bg-canvas opacity-60'
                                  : selected
                                    ? 'border-primary bg-primary-soft/40 shadow-sm'
                                    : 'border-line bg-surface hover:border-primary/60'
                              )}
                            >
                              <div className="flex w-full items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={cn(
                                      'grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors',
                                      selected
                                        ? 'border-primary bg-primary text-white'
                                        : 'border-line bg-white text-primary'
                                    )}
                                  >
                                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                                  </span>
                                  <span>
                                    <span className="block text-sm font-bold text-ink">{m.name}</span>
                                    <span className="block text-[11px] text-muted">
                                      {m.baseEstimateMinutes}
                                    </span>
                                  </span>
                                </div>
                                <span className="flex shrink-0 flex-col items-end gap-1.5">
                                  <span className="text-sm font-extrabold tabular-nums text-ink">
                                    {disabled ? 'Nonaktif' : formatRupiah(estFee)}
                                  </span>
                                  <RadioMark checked={selected} />
                                </span>
                              </div>
                              <p className="text-xs leading-snug text-muted">{m.description}</p>
                              {disabled && (
                                <p className="text-[11px] font-semibold text-brick">{m.customerNote}</p>
                              )}
                            </button>
                          );
                        })}
                    </div>

                    {selectedMethod === 'PICKUP' ? (
                      <div className="mt-5 space-y-2 rounded-2xl border border-line bg-canvas p-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-ink">
                          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                          <span>Lokasi Pengambilan (Dapur Suapan Pertama)</span>
                        </div>
                        <p className="text-sm text-ink">{content.storeAddress}</p>
                        <p className="text-xs leading-relaxed text-muted">
                          Jam operasional: {content.operationalHoursText}. Kode pickup akan muncul setelah
                          pembayaran terverifikasi.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-6 space-y-4 border-t border-line pt-5">
                        {activeCustomer && activeCustomer.addresses.length > 0 && !isGuestMode && (
                          <div>
                            <p className="mb-2 text-xs font-bold text-ink">Pilih Alamat Tersimpan</p>
                            <div className="flex flex-wrap gap-2">
                              {activeCustomer.addresses.map((addr) => (
                                <button
                                  key={addr.id}
                                  type="button"
                                  aria-pressed={selectedAddressId === addr.id}
                                  onClick={() => handleSelectSavedAddress(addr.id)}
                                  className={cn(
                                    'min-h-11 rounded-xl border px-3.5 text-xs font-semibold transition-colors',
                                    selectedAddressId === addr.id
                                      ? 'border-primary bg-primary-soft/40 text-ink'
                                      : 'border-line text-muted hover:border-primary/60'
                                  )}
                                >
                                  {addr.label} — {addr.kecamatan}
                                </button>
                              ))}
                              <button
                                type="button"
                                aria-pressed={selectedAddressId === 'custom'}
                                onClick={() => {
                                  setSelectedAddressId('custom');
                                  setAddressLine('');
                                }}
                                className={cn(
                                  'min-h-11 rounded-xl border px-3.5 text-xs font-semibold transition-colors',
                                  selectedAddressId === 'custom'
                                    ? 'border-primary bg-primary-soft/40 text-ink'
                                    : 'border-line text-muted hover:border-primary/60'
                                )}
                              >
                                + Alamat Baru
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="checkout-zone" className="mb-1.5 block text-xs font-bold text-ink">
                              Kecamatan / Area Layanan <span className="text-brick">*</span>
                            </label>
                            <select
                              id="checkout-zone"
                              value={selectedZoneId}
                              onChange={(e) => {
                                setSelectedZoneId(e.target.value);
                                if (fieldErrors.zoneId) {
                                  setFieldErrors((prev) => ({ ...prev, zoneId: undefined }));
                                }
                              }}
                              aria-invalid={Boolean(fieldErrors.zoneId)}
                              aria-describedby={fieldErrors.zoneId ? 'checkout-zone-error' : undefined}
                              className={cn(fieldClass(Boolean(fieldErrors.zoneId)), 'text-sm')}
                            >
                              {serviceAreas
                                .filter((a) => a.isActive)
                                .map((a) => (
                                  <option key={a.id} value={a.id}>
                                    Kec. {a.kecamatan}, {a.city} ({a.zoneName})
                                  </option>
                                ))}
                            </select>
                            <FieldError id="checkout-zone-error" message={fieldErrors.zoneId} />
                          </div>
                          <div>
                            <label htmlFor="checkout-recipient" className="mb-1.5 block text-xs font-bold text-ink">
                              Nama Penerima <span className="text-brick">*</span>
                            </label>
                            <input
                              id="checkout-recipient"
                              type="text"
                              autoComplete="name"
                              value={recipientName}
                              onChange={(e) => setRecipientName(e.target.value)}
                              placeholder="Nama penerima di lokasi"
                              className={fieldClass(false)}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="checkout-recipient-phone" className="mb-1.5 block text-xs font-bold text-ink">
                              Telepon Penerima <span className="text-brick">*</span>
                            </label>
                            <input
                              id="checkout-recipient-phone"
                              type="tel"
                              inputMode="tel"
                              value={recipientPhone}
                              onChange={(e) => {
                                setRecipientPhone(e.target.value);
                                if (fieldErrors.recipientPhone) {
                                  setFieldErrors((prev) => ({ ...prev, recipientPhone: undefined }));
                                }
                              }}
                              placeholder="081234567890"
                              aria-invalid={Boolean(fieldErrors.recipientPhone)}
                              aria-describedby={
                                fieldErrors.recipientPhone ? 'checkout-recipient-phone-error' : undefined
                              }
                              className={fieldClass(Boolean(fieldErrors.recipientPhone))}
                            />
                            <FieldError
                              id="checkout-recipient-phone-error"
                              message={fieldErrors.recipientPhone}
                            />
                          </div>
                          <div>
                            <label htmlFor="checkout-courier-note" className="mb-1.5 block text-xs font-bold text-ink">
                              Catatan untuk Kurir <span className="font-normal text-muted">(opsional)</span>
                            </label>
                            <input
                              id="checkout-courier-note"
                              type="text"
                              maxLength={200}
                              value={courierNote}
                              onChange={(e) => setCourierNote(e.target.value)}
                              placeholder="Pagar putih, titip satpam..."
                              className={fieldClass(false)}
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="checkout-address" className="mb-1.5 block text-xs font-bold text-ink">
                            Alamat Lengkap (Jalan, No. Rumah, RT/RW, Patokan){' '}
                            <span className="text-brick">*</span>
                          </label>
                          <textarea
                            id="checkout-address"
                            rows={3}
                            value={addressLine}
                            onChange={(e) => {
                              setAddressLine(e.target.value);
                              if (fieldErrors.addressLine) {
                                setFieldErrors((prev) => ({ ...prev, addressLine: undefined }));
                              }
                            }}
                            placeholder="Jl. Mawar No. 12 RT 02/04, samping Masjid Al-Ikhlas..."
                            aria-invalid={Boolean(fieldErrors.addressLine)}
                            aria-describedby={fieldErrors.addressLine ? 'checkout-address-error' : undefined}
                            className={cn(
                              'w-full rounded-xl border bg-white p-3 text-base text-ink placeholder:text-muted/55 transition-colors focus:outline-none focus:border-primary',
                              fieldErrors.addressLine
                                ? 'border-brick bg-error-soft/40 focus:border-brick'
                                : 'border-line'
                            )}
                          />
                          <FieldError id="checkout-address-error" message={fieldErrors.addressLine} />
                        </div>
                      </div>
                    )}

                    {stepFooter('Lanjut ke Jadwal')}
                  </section>
                )}

                {/* STEP 3 — JADWAL */}
                {step === 3 && (
                  <section className="rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7 md:p-8">
                    <StepHeading
                      kicker={`Langkah 3 dari ${STEPS.length}`}
                      title={`Jadwal ${selectedMethod === 'PICKUP' ? 'Pengambilan' : 'Pengantaran'}`}
                      description={`Pilih slot waktu di dalam jam operasional ${settings.openHour}–${settings.closeHour} WIB.`}
                    />

                    <div className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm">
                      <span className="text-muted">Tanggal pesanan</span>
                      <strong className="text-ink">{formatDateID(targetDate)}</strong>
                    </div>

                    <fieldset className="mt-5">
                      <legend className="mb-2 block text-xs font-bold text-ink">Pilih Slot Waktu</legend>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {DELIVERY_TIME_SLOTS.map((slot) => {
                          const isFull = slot.used >= slot.capacity;
                          const remaining = slot.capacity - slot.used;
                          const selected = selectedSlot === slot.label;
                          return (
                            <button
                              key={slot.label}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              disabled={isFull}
                              onClick={() => setSelectedSlot(slot.label)}
                              className={cn(
                                'flex items-center justify-between gap-2 rounded-xl border p-3.5 text-left transition-colors',
                                isFull
                                  ? 'cursor-not-allowed border-line bg-tint opacity-60'
                                  : selected
                                    ? 'border-primary bg-primary-soft/40'
                                    : 'border-line bg-surface hover:border-primary/60'
                              )}
                            >
                              <span className="flex items-center gap-2 text-sm font-bold text-ink">
                                <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                                <span>{slot.label}</span>
                              </span>
                              <span className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    'text-xs font-semibold tabular-nums',
                                    isFull ? 'text-brick' : 'text-leaf-strong'
                                  )}
                                >
                                  {isFull ? 'Slot penuh' : `Sisa ${remaining} slot`}
                                </span>
                                {!isFull && <RadioMark checked={selected} />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="mt-5">
                      <label htmlFor="checkout-note" className="mb-1.5 block text-xs font-bold text-ink">
                        Catatan Umum Pesanan <span className="font-normal text-muted">(opsional)</span>
                      </label>
                      <input
                        id="checkout-note"
                        type="text"
                        maxLength={200}
                        value={customerNote}
                        onChange={(e) => setCustomerNote(e.target.value)}
                        placeholder="Contoh: Tolong sertakan sendok plastik 4 buah..."
                        className={fieldClass(false)}
                      />
                    </div>

                    {stepFooter('Lanjut ke Pembayaran')}
                  </section>
                )}

                {/* STEP 4 — PEMBAYARAN */}
                {step === 4 && (
                  <section className="rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7 md:p-8">
                    <StepHeading
                      kicker={`Langkah 4 dari ${STEPS.length}`}
                      title="Metode Pembayaran"
                      description="Pilih cara membayar. Instruksi lengkap muncul setelah pesanan dibuat."
                    />

                    <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-saffron/40 bg-saffron-soft/70 px-3.5 py-3 text-xs leading-relaxed text-ink">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        Pembayaran pada versi ini adalah <strong>simulasi</strong> dan tidak memproses
                        transaksi atau dana sungguhan.
                      </span>
                    </div>

                    <div role="radiogroup" aria-label="Metode pembayaran" className="space-y-3">
                      {paymentOptions.map((option) => {
                        const selected = paymentMethod === option.value;
                        return (
                          <div
                            key={option.value}
                            className={cn(
                              'rounded-2xl border transition-colors',
                              selected ? 'border-primary bg-primary-soft/40' : 'border-line bg-surface'
                            )}
                          >
                            <button
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setPaymentMethod(option.value)}
                              className="flex w-full items-center justify-between gap-3 p-4 text-left"
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <span
                                  className={cn(
                                    'grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-colors',
                                    selected
                                      ? 'border-primary bg-primary text-white'
                                      : 'border-line bg-white text-primary'
                                  )}
                                >
                                  <option.Icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-sm font-bold text-ink">{option.title}</span>
                                  <span className="block text-xs leading-snug text-muted">
                                    {option.description}
                                  </span>
                                </span>
                              </span>
                              <span className="flex shrink-0 flex-col items-end gap-1">
                                <span className="rounded-full bg-saffron-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-saffron-strong">
                                  Simulasi
                                </span>
                                <RadioMark checked={selected} />
                              </span>
                            </button>

                            {option.value === 'VA' && selected && (
                              <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
                                {settings.enabledVaBanks.map((bank) => (
                                  <button
                                    key={bank}
                                    type="button"
                                    aria-pressed={vaBank === bank}
                                    onClick={() => setVaBank(bank)}
                                    className={cn(
                                      'min-h-11 rounded-xl border px-3.5 text-xs font-bold transition-colors',
                                      vaBank === bank
                                        ? 'border-primary bg-primary text-white'
                                        : 'border-line bg-white text-ink hover:border-primary'
                                    )}
                                  >
                                    VA {bank}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm">
                      <span className="text-muted">Total yang akan dibayar</span>
                      <strong className="text-lg font-extrabold tabular-nums text-ink">
                        {formatRupiah(grandTotal)}
                      </strong>
                    </div>

                    {stepFooter('Tinjau Ringkasan')}
                  </section>
                )}

                {/* STEP 5 — RINGKASAN */}
                {step === 5 && (
                  <section className="rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7 md:p-8">
                    <StepHeading
                      kicker={`Langkah 5 dari ${STEPS.length}`}
                      title="Tinjau Pesanan"
                      description="Pastikan semua detail sudah benar sebelum pesanan dibuat."
                    />

                    <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                      <div className="space-y-1 rounded-2xl border border-line bg-canvas p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-terracotta">
                            Pemesan &amp; Jadwal
                          </p>
                          <button
                            type="button"
                            onClick={() => goToStep(1)}
                            className="-my-1 min-h-9 rounded-lg px-2 text-xs font-bold text-primary hover:underline"
                          >
                            Ubah
                          </button>
                        </div>
                        <p className="font-bold text-ink">{customerName}</p>
                        <p className="text-xs text-muted">WA +{normalizeWhatsapp(customerPhone)}</p>
                        <p className="pt-1 text-xs text-ink">
                          {formatDateID(targetDate)} · {selectedSlot}
                        </p>
                      </div>

                      <div className="space-y-1 rounded-2xl border border-line bg-canvas p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-terracotta">
                            Penerimaan &amp; Pembayaran
                          </p>
                          <span className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => goToStep(2)}
                              className="-my-1 min-h-9 rounded-lg px-2 text-xs font-bold text-primary hover:underline"
                            >
                              Ubah
                            </button>
                          </span>
                        </div>
                        <p className="font-bold text-ink">
                          {deliveryMethods.find((m) => m.code === selectedMethod)?.name}
                        </p>
                        <p className="line-clamp-2 text-xs text-muted">
                          {selectedMethod === 'PICKUP'
                            ? content.storeAddress
                            : `${addressLine} (${activeArea?.kecamatan})`}
                        </p>
                        <p className="pt-1 text-xs font-semibold text-ink">Bayar via: {activePaymentLabel}</p>
                      </div>
                    </div>

                    <div className="mt-4 overflow-hidden rounded-2xl border border-line">
                      {checkoutItems.map((ci) => {
                        const prod = products.find((p) => p.id === ci.productId);
                        if (!prod) return null;
                        const avail = getProductAvailability(ci.productId, targetDate);
                        return (
                          <div
                            key={ci.id}
                            className="flex items-center justify-between gap-3 border-b border-line bg-surface p-3.5 last:border-b-0"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <FoodImage
                                src={prod.image}
                                alt={prod.name}
                                className="h-12 w-14 shrink-0 rounded-lg object-cover"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-ink">
                                  {ci.quantity}x {prod.name}
                                </p>
                                {ci.note && (
                                  <p className="truncate text-xs text-muted">&ldquo;{ci.note}&rdquo;</p>
                                )}
                              </div>
                            </div>
                            <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                              {formatRupiah(avail.effectivePrice * ci.quantity)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 rounded-2xl border border-line bg-canvas p-4 text-sm">
                      <dl className="space-y-2 tabular-nums">
                        <div className="flex justify-between">
                          <dt className="text-muted">Subtotal</dt>
                          <dd className="font-semibold text-ink">{formatRupiah(subtotal)}</dd>
                        </div>
                        {discountTotal > 0 && (
                          <div className="flex justify-between text-leaf-strong">
                            <dt>Diskon voucher</dt>
                            <dd className="font-semibold">-{formatRupiah(discountTotal)}</dd>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <dt className="text-muted">Ongkos kirim</dt>
                          <dd className="font-semibold text-ink">{formatRupiah(shippingFee)}</dd>
                        </div>
                        {shippingDiscount > 0 && (
                          <div className="flex justify-between text-leaf-strong">
                            <dt>Potongan ongkir</dt>
                            <dd className="font-semibold">-{formatRupiah(shippingDiscount)}</dd>
                          </div>
                        )}
                        <div className="flex items-baseline justify-between border-t border-line pt-2.5">
                          <dt className="font-bold text-ink">Total bayar</dt>
                          <dd className="text-xl font-extrabold text-ink">{formatRupiah(grandTotal)}</dd>
                        </div>
                      </dl>
                    </div>

                    <label
                      className={cn(
                        'mt-4 flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3.5',
                        fieldErrors.terms
                          ? 'border-brick/40 bg-error-soft/50'
                          : 'border-line bg-tint-soft'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => {
                          setAgreedTerms(e.target.checked);
                          if (fieldErrors.terms) {
                            setFieldErrors((prev) => ({ ...prev, terms: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.terms)}
                        aria-describedby={fieldErrors.terms ? 'checkout-terms-error' : undefined}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
                      />
                      <span className="text-xs leading-relaxed text-ink">
                        Saya menyetujui kebijakan pemesanan &amp; pembatalan bertingkat Suapan Pertama
                        (pesanan diproses setelah pembayaran terverifikasi; pembatalan setelah dimasak
                        mengikuti persetujuan admin).
                      </span>
                    </label>
                    <FieldError id="checkout-terms-error" message={fieldErrors.terms} />

                    {stepFooter(`Buat Pesanan · ${formatRupiah(grandTotal)}`)}
                  </section>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: sticky receipt */}
          <aside className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
            <div className="rounded-3xl border border-line bg-surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
                    Nota Pesanan
                  </p>
                  <h3 className="mt-0.5 font-editorial text-2xl font-medium text-primary">Suapan Pertama</h3>
                </div>
                <ShieldCheck className="h-5 w-5 shrink-0 text-leaf" aria-hidden="true" />
              </div>
              <p className="mt-1 text-[11px] text-muted">
                {formatDateID(targetDate)} · {selectedSlot}
              </p>

              <div className="my-4 border-t border-dashed border-line-strong" aria-hidden="true" />

              <ul className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
                {checkoutItems.map((ci) => {
                  const prod = products.find((p) => p.id === ci.productId);
                  if (!prod) return null;
                  const avail = getProductAvailability(ci.productId, targetDate);
                  return (
                    <li key={ci.id} className="flex justify-between gap-2 text-xs">
                      <span className="text-ink">
                        <span className="font-bold tabular-nums">{ci.quantity}x</span> {prod.name}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-ink">
                        {formatRupiah(avail.effectivePrice * ci.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="my-4 border-t border-dashed border-line-strong" aria-hidden="true" />

              <div>
                <label htmlFor="checkout-voucher" className="mb-1.5 block text-xs font-semibold text-muted">
                  Kode Voucher
                </label>
                <input
                  id="checkout-voucher"
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  placeholder="HEMAT10 / ONGKIR10"
                  className="h-11 w-full rounded-xl border border-line bg-white px-3 font-mono text-base uppercase placeholder:text-muted/55 focus:border-primary focus:outline-none sm:text-xs"
                />
                {voucherCode && voucherRes && (
                  <p
                    className={cn(
                      'mt-1.5 flex items-start gap-1 text-[11px] font-medium',
                      voucherRes.valid ? 'text-leaf-strong' : 'text-brick'
                    )}
                  >
                    {voucherRes.valid ? (
                      <Check className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {voucherRes.valid
                        ? `Voucher ${voucherRes.voucher?.code} diterapkan.`
                        : voucherRes.reason}
                    </span>
                  </p>
                )}
              </div>

              <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-semibold text-ink">{formatRupiah(subtotal)}</dd>
                </div>
                {discountTotal > 0 && (
                  <div className="flex justify-between text-leaf-strong">
                    <dt>Diskon voucher</dt>
                    <dd className="font-semibold">-{formatRupiah(discountTotal)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted">Ongkos kirim</dt>
                  <dd className="font-semibold text-ink">{formatRupiah(shippingFee)}</dd>
                </div>
                {shippingDiscount > 0 && (
                  <div className="flex justify-between text-leaf-strong">
                    <dt>Potongan ongkir</dt>
                    <dd className="font-semibold">-{formatRupiah(shippingDiscount)}</dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-line pt-3">
                  <dt className="font-bold text-ink">Total bayar</dt>
                  <dd className="text-xl font-extrabold text-ink">{formatRupiah(grandTotal)}</dd>
                </div>
              </dl>

              <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                <span>Stok dikunci saat pesanan dibuat. Pembayaran diverifikasi otomatis.</span>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
