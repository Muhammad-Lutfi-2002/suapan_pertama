import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CreditCard,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  createGatewayPayment,
  fetchGatewayPaymentStatus,
  type GatewayPaymentSnapshot,
} from '../../lib/paymentsApi';
import { formatRupiah } from '../../utils/format';
import { Button } from '../ui/Button';
import type { Order, Payment } from '../../types';

type Phase =
  | 'checking'
  | 'idle'
  | 'creating'
  | 'awaiting'
  | 'verifying'
  | 'failed'
  | 'mismatch'
  | 'refunded'
  | 'error';

const POLL_INTERVAL_MS = 4000;

function openCheckoutPage(url: string) {
  const embedded = window.self !== window.top;
  if (embedded) {
    window.open(url, '_blank', 'noopener,noreferrer');
  } else {
    window.location.assign(url);
  }
}

export function StripeCheckoutPanel({ order, payment }: { order: Order; payment: Payment }) {
  const { applyGatewayPaymentResult, attachGatewayReference } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [phase, setPhase] = useState<Phase>(() => {
    const flag = searchParams.get('gateway');
    if (flag === 'return') return 'verifying';
    return 'checking';
  });
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(() =>
    searchParams.get('gateway') === 'cancel'
      ? 'Anda kembali dari halaman Stripe sebelum menyelesaikan pembayaran.'
      : null
  );
  const [offline, setOffline] = useState(false);

  const handlersRef = useRef({ applyGatewayPaymentResult, attachGatewayReference, localStatus: payment.status });
  handlersRef.current = { applyGatewayPaymentResult, attachGatewayReference, localStatus: payment.status };

  // Bersihkan penanda ?gateway=... dari URL setelah dibaca sekali.
  useEffect(() => {
    if (!searchParams.get('gateway')) return;
    navigate({ pathname: location.pathname, search: '' }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applySnapshot = useCallback(
    (
      snapshot: GatewayPaymentSnapshot
    ): 'paid' | 'failed' | 'expired' | 'mismatch' | 'refunded' | 'pending' | 'idle' => {
      const handlers = handlersRef.current;
      if (snapshot.providerRef) {
        handlers.attachGatewayReference(order.id, snapshot.providerRef);
      }

      switch (snapshot.status) {
        case 'BERHASIL':
          handlers.applyGatewayPaymentResult(order.id, 'BERHASIL', {
            providerRef: snapshot.providerRef ?? undefined,
            paidAt: snapshot.paidAt ?? undefined,
          });
          return 'paid';
        case 'GAGAL':
          if (handlers.localStatus !== 'GAGAL') {
            handlers.applyGatewayPaymentResult(order.id, 'GAGAL');
          }
          setPhase('failed');
          setMessage('Gateway menandai percobaan pembayaran terakhir gagal.');
          return 'failed';
        case 'KEDALUWARSA':
          if (handlers.localStatus !== 'KEDALUWARSA') {
            handlers.applyGatewayPaymentResult(order.id, 'KEDALUWARSA');
          }
          return 'expired';
        case 'MISMATCH':
          setPhase('mismatch');
          return 'mismatch';
        case 'REFUNDED':
          setPhase('refunded');
          return 'refunded';
        case 'DIBATALKAN':
          setPhase('idle');
          return 'idle';
        default:
          if (snapshot.checkoutUrl) {
            setCheckoutUrl(snapshot.checkoutUrl);
            setPhase('awaiting');
            return 'pending';
          }
          setPhase('idle');
          return 'idle';
      }
    },
    [order.id]
  );

  // Pemeriksaan awal saat panel muncul: status resmi selalu datang dari server.
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const { payment: snapshot, offline: isOffline } = await fetchGatewayPaymentStatus(order.id);
      if (cancelled) return;
      setOffline(isOffline);
      if (isOffline || !snapshot) {
        setPhase((current) =>
          current === 'checking' || current === 'verifying' ? 'idle' : current
        );
        return;
      }
      applySnapshot(snapshot);
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [order.id, applySnapshot]);

  // Polling selama menunggu / memverifikasi pembayaran.
  useEffect(() => {
    if (phase !== 'awaiting' && phase !== 'verifying') return;
    let stopped = false;

    const tick = async () => {
      const { payment: snapshot, offline: isOffline } = await fetchGatewayPaymentStatus(order.id);
      if (stopped) return;
      if (isOffline) {
        setOffline(true);
        return;
      }
      setOffline(false);
      if (!snapshot) return;
      const outcome = applySnapshot(snapshot);
      if (outcome === 'paid' || outcome === 'failed' || outcome === 'expired' || outcome === 'mismatch' || outcome === 'refunded') {
        stopped = true;
      }
    };

    const initial = window.setTimeout(
      () => {
        void tick();
      },
      phase === 'verifying' ? 600 : 1500
    );
    const interval = window.setInterval(() => {
      void tick();
    }, POLL_INTERVAL_MS);

    return () => {
      stopped = true;
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [phase, order.id, applySnapshot]);

  const handlePay = async () => {
    if (phase === 'creating' || offline) return;
    setMessage(null);
    setPhase('creating');

    const result = await createGatewayPayment({
      orderId: order.id,
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      serviceType: order.serviceType,
      serviceDate: order.serviceDate,
      zoneId: order.zoneId,
      shippingFee: order.shippingFee,
      voucherCode: order.voucherCode,
      items: order.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      paymentMethod: payment.method === 'NONE' ? 'QRIS' : payment.method,
      paymentChannel: payment.channel,
      expiresAt: payment.expiresAt,
      expectedTotal: order.totalAmount,
    });

    if (!result.ok) {
      setPhase('error');
      setMessage(
        result.code === 'TOTAL_MISMATCH'
          ? `Total katalog terbaru ${formatRupiah(result.serverTotal ?? 0)} berbeda dengan total pesanan ini. Kembali ke checkout untuk membuat pesanan dengan harga terbaru.`
          : result.error
      );
      return;
    }

    if (result.providerRef) {
      attachGatewayReference(order.id, result.providerRef);
    }

    if (result.status === 'BERHASIL') {
      applyGatewayPaymentResult(order.id, 'BERHASIL', { providerRef: result.providerRef ?? undefined });
      return;
    }

    if (!result.checkoutUrl) {
      setPhase('error');
      setMessage('Gateway tidak mengembalikan halaman pembayaran. Coba lagi beberapa saat.');
      return;
    }

    setCheckoutUrl(result.checkoutUrl);
    setPhase('awaiting');
    openCheckoutPage(result.checkoutUrl);
  };

  return (
    <section
      aria-labelledby="stripe-gateway-title"
      className="rounded-2xl border border-primary/25 bg-primary-soft/40 p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-primary/20 bg-surface text-primary"
          aria-hidden="true"
        >
          {phase === 'awaiting' || phase === 'verifying' ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <ShieldCheck className="h-5 w-5" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="stripe-gateway-title" className="text-sm font-bold text-ink">
              Bayar Online via Stripe
            </h2>
            <span className="rounded-full border border-primary/20 bg-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
              Terverifikasi server
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Pembayaran diproses oleh Stripe Checkout dan baru dianggap berhasil setelah server memverifikasi dana
            diterima — bukan dari redirect halaman.
          </p>

          <div className="mt-3.5 space-y-2.5">
            {phase === 'checking' && (
              <p className="flex items-center gap-2 text-xs font-medium text-muted" role="status">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Memeriksa status pembayaran di gateway…
              </p>
            )}

            {offline && phase !== 'awaiting' && (
              <p className="rounded-xl border border-line bg-surface px-3.5 py-3 text-xs leading-relaxed text-muted">
                Gateway pembayaran belum aktif di lingkungan ini. Gunakan panel simulasi di bawah untuk menguji
                status pembayaran.
              </p>
            )}

            {(phase === 'awaiting' || phase === 'verifying') && (
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-3">
                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-primary" aria-hidden="true" />
                  <div className="text-xs leading-relaxed text-ink" role="status">
                    <p className="font-semibold">
                      {phase === 'verifying'
                        ? 'Memverifikasi pembayaran Anda…'
                        : 'Menunggu penyelesaian di Stripe Checkout'}
                    </p>
                    <p className="mt-0.5 text-muted">
                      Selesaikan pembayaran di halaman Stripe, lalu kembali ke tab ini. Status diperiksa otomatis
                      setiap beberapa detik.
                    </p>
                  </div>
                </div>
                {checkoutUrl && (
                  <a
                    href={checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/30 bg-surface px-4 text-xs font-bold text-primary transition-colors hover:bg-primary-soft"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Buka Halaman Pembayaran Stripe</span>
                  </a>
                )}
              </div>
            )}

            {phase === 'mismatch' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-saffron/40 bg-saffron-soft px-3.5 py-3 text-xs leading-relaxed text-ink" role="alert">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-saffron-strong" aria-hidden="true" />
                <span>
                  Pembayaran diterima dengan nominal yang tidak sesuai pesanan dan sedang ditinjau admin. Jangan
                  membayar ulang; hubungi admin dengan menyebutkan nomor pesanan{' '}
                  <strong className="font-mono">{order.orderNumber}</strong>.
                </span>
              </div>
            )}

            {phase === 'refunded' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-3 text-xs leading-relaxed text-ink" role="status">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-saffron-strong" aria-hidden="true" />
                <span>Pembayaran untuk pesanan ini sudah dikembalikan (refund) oleh admin.</span>
              </div>
            )}

            {phase === 'failed' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-brick/30 bg-error-soft px-3.5 py-3 text-xs leading-relaxed text-brick" role="alert">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{message ?? 'Pembayaran di gateway gagal diproses. Anda dapat mencoba lagi.'}</span>
              </div>
            )}

            {phase === 'error' && message && (
              <div className="flex items-start gap-2.5 rounded-xl border border-brick/30 bg-error-soft px-3.5 py-3 text-xs leading-relaxed text-brick" role="alert">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{message}</span>
              </div>
            )}

            {phase === 'idle' && message && (
              <p className="rounded-xl border border-line bg-surface px-3.5 py-3 text-xs leading-relaxed text-ink" role="status">
                {message}
              </p>
            )}

            {!offline && (phase === 'idle' || phase === 'creating' || phase === 'error' || phase === 'failed') && (
              <div className="space-y-2">
                <Button
                  size="lg"
                  fullWidth
                  onClick={handlePay}
                  loading={phase === 'creating'}
                  disabled={offline}
                  className="sm:w-auto sm:px-6"
                >
                  {phase === 'failed' || phase === 'error' ? (
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {phase === 'failed' || phase === 'error'
                      ? 'Coba Bayar via Stripe Lagi'
                      : 'Bayar Sekarang via Stripe'}
                  </span>
                </Button>
                <p className="text-[11px] leading-relaxed text-muted">
                  Anda akan diarahkan ke halaman aman Stripe Checkout untuk membayar{' '}
                  <strong className="font-semibold text-ink">{formatRupiah(payment.amount)}</strong>. Metode yang
                  tersedia (kartu, serta QRIS/VA/e-wallet bila aktif di akun Stripe) dipilih di halaman Stripe.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
