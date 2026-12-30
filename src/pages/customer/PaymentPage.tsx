import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  AlertTriangle,
  XCircle,
  RefreshCw,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/format';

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
      <div className="max-w-[1200px] mx-auto px-4 py-16 text-center">
        <h1 className="page-title">
          Transaksi pembayaran tidak ditemukan
        </h1>
        <Link
          to="/orders"
          className="inline-flex mt-4 px-6 py-2.5 rounded-md bg-primary text-white text-sm font-semibold"
        >
          Lihat Pesanan Saya
        </Link>
      </div>
    );
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    showToast(`${label} disalin ke clipboard.`, 'info');
  };

  const isPaid =
    activePayment.status === 'BERHASIL' || targetOrder.status !== 'MENUNGGU_PEMBAYARAN';
  const isExpired =
    activePayment.status === 'KEDALUWARSA' || targetOrder.status === 'KEDALUWARSA';
  const isFailed = activePayment.status === 'GAGAL';

  return (
    <div className="bg-canvas min-h-screen py-8 md:py-12">
      <div className="max-w-2xl mx-auto px-4 space-y-5">
        {/* Clear DEMO Notice */}
        <div className="rounded-xl bg-saffron-soft/80 border border-saffron/40 px-4 py-3 flex items-start gap-3 text-xs text-ink">
          <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div>
            <strong>Halaman Simulasi Pembayaran (DEMO)</strong> — QRIS, nomor Virtual Account, dan ShopeePay di bawah bersifat simulasi frontend. Gunakan tombol simulasi di bawah untuk menguji skenario Berhasil, Gagal, atau Kedaluwarsa.
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          {/* Status Banner */}
          {isPaid && !isExpired ? (
            <div className="p-6 bg-leaf-soft border-b border-leaf/25 flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-leaf shrink-0" />
              <div>
                <h1 className="text-lg font-bold text-leaf-strong">
                  Pembayaran Simulasi Berhasil
                </h1>
                <p className="text-xs text-ink">
                  Pesanan {targetOrder.orderNumber} telah diteruskan ke dapur dan stok berhasil di-commit.
                </p>
              </div>
            </div>
          ) : isExpired ? (
            <div className="p-6 bg-tint border-b border-line flex items-center gap-3">
              <XCircle className="w-8 h-8 text-muted shrink-0" />
              <div>
                <h1 className="text-lg font-bold text-ink">
                  Pembayaran Kedaluwarsa
                </h1>
                <p className="text-xs text-muted">
                  Batas waktu habis. Reservasi stok untuk pesanan ini telah dilepas kembali.
                </p>
              </div>
            </div>
          ) : isFailed ? (
            <div className="p-6 bg-brick-soft border-b border-brick/25 flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-brick shrink-0" />
              <div>
                <h1 className="text-lg font-bold text-brick">
                  Pembayaran Simulasi Gagal
                </h1>
                <p className="text-xs text-ink">
                  Anda dapat mencoba kembali atau mengganti metode pembayaran selama batas waktu masih berlaku.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-5 bg-tint-soft border-b border-line flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-muted">
                  Nomor Pesanan · <strong className="font-mono text-ink">{targetOrder.orderNumber}</strong>
                </span>
                <h1 className="text-lg font-bold text-ink mt-0.5">
                  Menunggu Pembayaran ({activePayment.channel})
                </h1>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-white border border-line text-sm font-bold text-primary tabular-nums">
                <Clock className="w-4 h-4" />
                <span>{mm}:{ss}</span>
              </div>
            </div>
          )}

          {/* Body */}
          <div className="p-6 space-y-6">
            {/* Total Amount */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-canvas border border-line">
              <div>
                <p className="text-xs text-muted">Total Pembayaran</p>
                <p className="text-2xl font-extrabold text-ink tabular-nums">
                  {formatRupiah(activePayment.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(String(activePayment.amount), 'Nominal pembayaran')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-white text-xs font-semibold text-ink hover:border-primary"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Nominal</span>
              </button>
            </div>

            {/* Method Specific Display */}
            {!isPaid && !isExpired && (
              <>
                {activePayment.method === 'QRIS' && (
                  <div className="text-center space-y-3">
                    <div className="inline-block p-4 rounded-2xl bg-white border-2 border-dashed border-primary relative">
                      {/* Decorative Demo QR SVG */}
                      <svg
                        width="196"
                        height="196"
                        viewBox="0 0 120 120"
                        className="mx-auto"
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
                      <span className="mt-2 inline-block px-3 py-0.5 rounded-md bg-tint text-primary text-[11px] font-extrabold">
                        QRIS DEMO — BUKAN QR ASLI
                      </span>
                    </div>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                      NMID Demo: ID1020304050 · Suapan Pertama Homemade Kitchen.
                    </p>
                  </div>
                )}

                {activePayment.method === 'VA' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl border border-line flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-muted">Nomor Virtual Account ({activePayment.channel})</p>
                        <p className="text-xl font-mono font-bold text-ink mt-0.5">
                          {activePayment.vaNumber}
                        </p>
                        <p className="text-[11px] text-primary font-semibold mt-0.5">
                          Nomor Virtual Account Simulasi (Dummy)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(activePayment.vaNumber || '', 'Nomor VA')}
                        className="px-3.5 py-2 rounded-xl bg-tint text-ink text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin VA</span>
                      </button>
                    </div>

                    <div className="rounded-xl border border-line overflow-hidden">
                      <div className="flex border-b border-line bg-canvas">
                        <button
                          type="button"
                          onClick={() => setVaTab('mobile')}
                          className={`flex-1 py-2.5 text-xs font-bold ${
                            vaTab === 'mobile' ? 'bg-white text-primary' : 'text-muted'
                          }`}
                        >
                          Mobile Banking
                        </button>
                        <button
                          type="button"
                          onClick={() => setVaTab('atm')}
                          className={`flex-1 py-2.5 text-xs font-bold ${
                            vaTab === 'atm' ? 'bg-white text-primary' : 'text-muted'
                          }`}
                        >
                          ATM
                        </button>
                      </div>
                      <ol className="p-4 text-xs text-ink space-y-1.5 list-decimal list-inside">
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
                  <div className="p-6 rounded-2xl bg-canvas border border-line text-center space-y-2">
                    <p className="text-sm font-bold text-ink">
                      Simulasi Pengalihan ShopeePay
                    </p>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                      Pada implementasi live dengan payment gateway terverifikasi, tombol bayar akan membuka aplikasi ShopeePay untuk konfirmasi PIN.
                    </p>
                  </div>
                )}

                {/* Simulation Controls */}
                <div className="pt-4 border-t border-line space-y-3">
                  <p className="text-xs font-bold text-muted">
                    Panel Simulasi Status Pembayaran
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => simulatePaymentResult(targetOrder.id, 'BERHASIL')}
                      className="py-2.5 px-4 rounded-md bg-leaf hover:bg-leaf-strong text-white text-xs font-bold transition-colors"
                    >
                      Simulasi Bayar Berhasil
                    </button>
                    <button
                      type="button"
                      onClick={() => simulatePaymentResult(targetOrder.id, 'GAGAL')}
                      className="py-2.5 px-4 rounded-md border border-brick/40 text-brick hover:bg-brick-soft text-xs font-bold transition-colors"
                    >
                      Simulasi Gagal
                    </button>
                    <button
                      type="button"
                      onClick={() => simulatePaymentResult(targetOrder.id, 'KEDALUWARSA')}
                      className="py-2.5 px-4 rounded-md border border-line text-muted hover:bg-tint text-xs font-bold transition-colors"
                    >
                      Simulasi Kedaluwarsa
                    </button>
                  </div>

                  {/* Change Payment Method */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setShowMethodSwitcher((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Ganti Metode Pembayaran</span>
                    </button>

                    {showMethodSwitcher && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {settings.enableQris && (
                          <button
                            type="button"
                            onClick={() => {
                              changePaymentMethod(targetOrder.id, 'QRIS', 'QRIS Dinamis');
                              setShowMethodSwitcher(false);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-line text-xs font-semibold hover:border-primary"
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
                              className="px-3 py-1.5 rounded-lg border border-line text-xs font-semibold hover:border-primary"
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
                            className="px-3 py-1.5 rounded-lg border border-line text-xs font-semibold hover:border-primary"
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

            <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
              <Link
                to={`/orders/${targetOrder.id}`}
                className="px-6 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-bold inline-flex items-center gap-2"
              >
                <span>Pantau Status Pesanan</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/menu"
                className="text-xs font-semibold text-muted hover:text-ink"
              >
                Kembali ke Menu
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
