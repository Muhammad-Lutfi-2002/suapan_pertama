import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/format';
import { Button, ButtonLink } from '../../components/ui/Button';

function SuccessCheck() {
  return (
    <span className="grid h-12 w-12 shrink-0 animate-pop place-items-center rounded-full bg-leaf text-white">
      <motion.svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: 0.12 }}
        />
      </motion.svg>
    </span>
  );
}

export function PaymentPage() {
  const { orderId } = useParams();
  const {
    orders,
    payments,
    settings,
    simulatePaymentResult,
    changePaymentMethod,
    showToast,
  } = useApp();

  const targetOrder =
    orders.find((o) => o.id === orderId) ||
    orders.find((o) => o.status === 'MENUNGGU_PEMBAYARAN') ||
    orders[0];

  const activePayment = payments.find(
    (p) => p.orderId === targetOrder?.id && p.status !== 'DIBATALKAN'
  );

  const [secondsLeft, setSecondsLeft] = useState(1800);
  const [vaTab, setVaTab] = useState<'atm' | 'mobile'>('mobile');
  const [showMethodSwitcher, setShowMethodSwitcher] = useState(false);

  useEffect(() => {
    if (!activePayment?.expiresAt) return;
    const update = () => {
      const diff = Math.max(
        0,
        Math.floor((new Date(activePayment.expiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(diff);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [activePayment?.expiresAt]);

  if (!targetOrder || !activePayment) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center">
        <h1 className="page-title">
          Transaksi pembayaran tidak ditemukan
        </h1>
        <ButtonLink to="/orders" size="lg" className="mt-4">
          Lihat Pesanan Saya
        </ButtonLink>
      </div>
    );
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    showToast(`${label} disalin ke clipboard.`, 'info', {
      title: 'Tersalin',
      dedupeKey: `copy-${label}`,
    });
  };

  const isPaid =
    activePayment.status === 'BERHASIL' || targetOrder.status !== 'MENUNGGU_PEMBAYARAN';
  const isExpired =
    activePayment.status === 'KEDALUWARSA' || targetOrder.status === 'KEDALUWARSA';
  const isFailed = activePayment.status === 'GAGAL';
  const canSimulate = !isPaid && !isExpired;

  return (
    <div className="min-h-screen bg-canvas py-4 md:py-12">
      <div className="mx-auto max-w-2xl space-y-4 px-4 md:space-y-5">
        {/* Clear DEMO Notice */}
        <div className="flex items-start gap-2.5 rounded-xl border border-saffron/40 bg-saffron-soft/80 px-3.5 py-3 text-xs leading-relaxed text-ink">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <strong>Halaman Simulasi Pembayaran (DEMO)</strong> — QRIS, nomor Virtual Account, dan ShopeePay di bawah bersifat simulasi frontend. Gunakan panel simulasi untuk menguji skenario Berhasil, Gagal, atau Kedaluwarsa.
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          {/* Status Banner */}
          {isPaid && !isExpired ? (
            <div className="flex items-center gap-3 border-b border-leaf/25 bg-leaf-soft p-4 sm:p-6">
              <SuccessCheck />
              <div className="min-w-0">
                <h1 className="text-base font-bold text-leaf-strong sm:text-lg">
                  Pembayaran Simulasi Berhasil
                </h1>
                <p className="text-xs leading-relaxed text-ink">
                  Pesanan {targetOrder.orderNumber} telah diteruskan ke dapur dan stok berhasil di-commit.
                </p>
              </div>
            </div>
          ) : isExpired ? (
            <div className="flex items-center gap-3 border-b border-line bg-tint p-4 sm:p-6">
              <XCircle className="h-8 w-8 shrink-0 text-muted" aria-hidden="true" />
              <div className="min-w-0">
                <h1 className="text-base font-bold text-ink sm:text-lg">
                  Pembayaran Kedaluwarsa
                </h1>
                <p className="text-xs leading-relaxed text-muted">
                  Batas waktu habis. Reservasi stok untuk pesanan ini telah dilepas kembali.
                </p>
              </div>
            </div>
          ) : isFailed ? (
            <div className="flex items-center gap-3 border-b border-brick/25 bg-error-soft p-4 sm:p-6">
              <AlertTriangle className="h-8 w-8 shrink-0 text-brick" aria-hidden="true" />
              <div className="min-w-0">
                <h1 className="text-base font-bold text-brick sm:text-lg">
                  Pembayaran Simulasi Gagal
                </h1>
                <p className="text-xs leading-relaxed text-ink">
                  Anda dapat mencoba kembali atau mengganti metode pembayaran selama batas waktu masih berlaku.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-tint-soft p-4 sm:p-5">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-muted">
                  Nomor Pesanan · <strong className="font-mono text-ink">{targetOrder.orderNumber}</strong>
                </span>
                <h1 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                  Menunggu Pembayaran ({activePayment.channel})
                </h1>
              </div>
              <div
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-bold tabular-nums text-primary"
                role="timer"
                aria-label={`Sisa waktu pembayaran ${mm} menit ${ss} detik`}
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>{mm}:{ss}</span>
              </div>
            </div>
          )}

          {/* Body */}
          <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
            {/* Total Amount */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas p-4">
              <div>
                <p className="text-xs text-muted">Total Pembayaran</p>
                <p className="text-2xl font-extrabold tabular-nums text-ink">
                  {formatRupiah(activePayment.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(String(activePayment.amount), 'Nominal pembayaran')}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-xs font-semibold text-ink transition-colors hover:border-primary active:bg-tint-soft"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Salin Nominal</span>
              </button>
            </div>

            {/* Method Specific Display */}
            {!isPaid && !isExpired && (
              <>
                {activePayment.method === 'QRIS' && (
                  <div className="space-y-3 text-center">
                    <div className="relative inline-block rounded-2xl border-2 border-dashed border-primary bg-white p-3 sm:p-4">
                      {/* Decorative Demo QR SVG */}
                      <svg
                        width="196"
                        height="196"
                        viewBox="0 0 120 120"
                        className="mx-auto h-auto w-full max-w-[196px]"
                        role="img"
                        aria-label="QRIS Demo Placeholder"
                      >
                        <rect width="120" height="120" fill="var(--color-surface)" />
                        <rect x="8" y="8" width="32" height="32" fill="none" stroke="var(--color-ink)" strokeWidth="6" />
                        <rect x="18" y="18" width="12" height="12" fill="var(--color-ink)" />
                        <rect x="80" y="8" width="32" height="32" fill="none" stroke="var(--color-ink)" strokeWidth="6" />
                        <rect x="90" y="18" width="12" height="12" fill="var(--color-ink)" />
                        <rect x="8" y="80" width="32" height="32" fill="none" stroke="var(--color-ink)" strokeWidth="6" />
                        <rect x="18" y="90" width="12" height="12" fill="var(--color-ink)" />
                        <rect x="48" y="12" width="8" height="8" fill="var(--color-ink)" />
                        <rect x="64" y="12" width="8" height="8" fill="var(--color-ink)" />
                        <rect x="48" y="28" width="16" height="8" fill="var(--color-ink)" />
                        <rect x="12" y="50" width="12" height="8" fill="var(--color-ink)" />
                        <rect x="32" y="50" width="16" height="8" fill="var(--color-ink)" />
                        <rect x="56" y="48" width="12" height="12" fill="var(--color-primary)" />
                        <rect x="76" y="50" width="12" height="8" fill="var(--color-ink)" />
                        <rect x="96" y="50" width="14" height="8" fill="var(--color-ink)" />
                        <rect x="50" y="70" width="8" height="14" fill="var(--color-ink)" />
                        <rect x="66" y="70" width="14" height="8" fill="var(--color-ink)" />
                        <rect x="88" y="70" width="16" height="16" fill="var(--color-ink)" />
                        <rect x="50" y="94" width="20" height="8" fill="var(--color-ink)" />
                        <rect x="80" y="96" width="12" height="12" fill="var(--color-ink)" />
                        <rect x="100" y="94" width="10" height="14" fill="var(--color-ink)" />
                      </svg>
                      <span className="mt-2 inline-block rounded-md bg-tint px-3 py-0.5 text-[11px] font-extrabold text-primary">
                        QRIS DEMO — BUKAN QR ASLI
                      </span>
                    </div>
                    <p className="mx-auto max-w-sm text-xs text-muted">
                      NMID Demo: ID1020304050 · Suapan Pertama Homemade Kitchen.
                    </p>
                  </div>
                )}

                {activePayment.method === 'VA' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
                      <div className="min-w-0">
                        <p className="text-xs text-muted">Nomor Virtual Account ({activePayment.channel})</p>
                        <p className="mt-0.5 break-all font-mono text-xl font-bold text-ink">
                          {activePayment.vaNumber}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-primary">
                          Nomor Virtual Account Simulasi (Dummy)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(activePayment.vaNumber || '', 'Nomor VA')}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-tint px-4 text-xs font-bold text-ink transition-colors hover:bg-rose-soft active:bg-rose-soft"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Salin VA</span>
                      </button>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-line">
                      <div className="flex border-b border-line bg-canvas">
                        <button
                          type="button"
                          onClick={() => setVaTab('mobile')}
                          aria-pressed={vaTab === 'mobile'}
                          className={`min-h-11 flex-1 py-2.5 text-xs font-bold transition-colors ${
                            vaTab === 'mobile' ? 'bg-white text-primary' : 'text-muted'
                          }`}
                        >
                          Mobile Banking
                        </button>
                        <button
                          type="button"
                          onClick={() => setVaTab('atm')}
                          aria-pressed={vaTab === 'atm'}
                          className={`min-h-11 flex-1 py-2.5 text-xs font-bold transition-colors ${
                            vaTab === 'atm' ? 'bg-white text-primary' : 'text-muted'
                          }`}
                        >
                          ATM
                        </button>
                      </div>
                      <ol className="list-inside list-decimal space-y-2 p-4 text-xs leading-relaxed text-ink">
                        {vaTab === 'mobile' ? (
                          <>
                            <li>Buka aplikasi Mobile Banking pilihan Anda.</li>
                            <li>Pilih menu Transfer → Virtual Account.</li>
                            <li>Masukkan nomor VA simulasi di atas dan pastikan nominal sama persis.</li>
                            <li>Konfirmasi PIN dan selesaikan transaksi.</li>
                          </>
                        ) : (
                          <>
                            <li>Masukkan kartu ATM dan PIN Anda.</li>
                            <li>Pilih menu Transaksi Lainnya → Transfer → Ke Rekening Virtual Account.</li>
                            <li>Masukkan nomor VA simulasi dan periksa nama merchant Suapan Pertama.</li>
                          </>
                        )}
                      </ol>
                    </div>
                  </div>
                )}

                {activePayment.method === 'SHOPEEPAY' && (
                  <div className="space-y-2 rounded-2xl border border-line bg-canvas p-5 text-center">
                    <p className="text-sm font-bold text-ink">
                      Simulasi Pengalihan ShopeePay
                    </p>
                    <p className="mx-auto max-w-sm text-xs leading-relaxed text-muted">
                      Pada implementasi live dengan payment gateway terverifikasi, tombol bayar akan membuka aplikasi ShopeePay untuk konfirmasi PIN.
                    </p>
                  </div>
                )}

                {/* Simulation Controls */}
                <div className="space-y-3 border-t border-line pt-4">
                  <p className="text-xs font-bold text-muted">
                    Panel Simulasi Status Pembayaran
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <Button
                      variant="primary"
                      onClick={() => simulatePaymentResult(targetOrder.id, 'BERHASIL')}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Simulasi Bayar Berhasil
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => simulatePaymentResult(targetOrder.id, 'GAGAL')}
                      className="border-brick/40 text-brick hover:border-brick hover:bg-error-soft hover:text-brick"
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      Simulasi Gagal
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => simulatePaymentResult(targetOrder.id, 'KEDALUWARSA')}
                    >
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      Simulasi Kedaluwarsa
                    </Button>
                  </div>

                  {/* Change Payment Method */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowMethodSwitcher((v) => !v)}
                      aria-expanded={showMethodSwitcher}
                      className="-mx-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-bold text-primary hover:underline"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ganti Metode Pembayaran</span>
                    </button>

                    {showMethodSwitcher && (
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {settings.enableQris && (
                          <button
                            type="button"
                            onClick={() => {
                              changePaymentMethod(targetOrder.id, 'QRIS', 'QRIS Dinamis');
                              setShowMethodSwitcher(false);
                            }}
                            className="min-h-11 rounded-full border border-line px-4 text-xs font-semibold transition-colors hover:border-primary active:bg-tint-soft"
                          >
                            QRIS Dinamis
                          </button>
                        )}
                        {settings.enableVa &&
                          settings.enabledVaBanks.map((bank) => (
                            <button
                              key={bank}
                              type="button"
                              onClick={() => {
                                changePaymentMethod(targetOrder.id, 'VA', `${bank} Virtual Account`);
                                setShowMethodSwitcher(false);
                              }}
                              className="min-h-11 rounded-full border border-line px-4 text-xs font-semibold transition-colors hover:border-primary active:bg-tint-soft"
                            >
                              VA {bank}
                            </button>
                          ))}
                        {settings.enableShopeePay && (
                          <button
                            type="button"
                            onClick={() => {
                              changePaymentMethod(targetOrder.id, 'SHOPEEPAY', 'ShopeePay (Simulasi)');
                              setShowMethodSwitcher(false);
                            }}
                            className="min-h-11 rounded-full border border-line px-4 text-xs font-semibold transition-colors hover:border-primary active:bg-tint-soft"
                          >
                            ShopeePay
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <ButtonLink to={`/orders/${targetOrder.id}`} size="lg" className="max-sm:w-full">
                <span>Pantau Status Pesanan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <Link
                to="/menu"
                className="inline-flex min-h-11 items-center px-1 text-xs font-semibold text-muted hover:text-ink"
              >
                Kembali ke Menu
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: satu aksi utama di dalam jangkauan jempol */}
      {canSimulate && (
        <div className="cta-bar lg:hidden">
          <Button
            size="lg"
            fullWidth
            onClick={() => simulatePaymentResult(targetOrder.id, 'BERHASIL')}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Simulasi Bayar Berhasil
          </Button>
        </div>
      )}
    </div>
  );
}
