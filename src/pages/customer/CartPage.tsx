import { Rantang } from '../../components/common/Rantang';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Tag,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateID, formatRupiah } from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { OrderNoticeBanner } from '../../components/common/OrderNoticeStack';
import { Button, ButtonLink } from '../../components/ui/Button';
import { CartItem } from '../../types';

export function CartPage() {
  const {
    cart,
    products,
    vouchers,
    content,
    getProductAvailability,
    updateCartQty,
    updateCartNote,
    removeFromCart,
    validateVoucher,
    trackMarketplaceClick,
  } = useApp();

  const navigate = useNavigate();
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState('');
  const [voucherError, setVoucherError] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Group cart items by serviceDate (BR-04 / BR-13)
  const groupedByDate = useMemo(() => {
    const groups: Record<string, CartItem[]> = {};
    for (const item of cart) {
      if (!groups[item.serviceDate]) groups[item.serviceDate] = [];
      groups[item.serviceDate].push(item);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [cart]);

  if (cart.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-canvas px-4 py-10">
        <div className="w-full max-w-md space-y-4">
          <OrderNoticeBanner />
          <div className="rounded-2xl border border-line bg-white p-6 text-center sm:p-8">
            <Rantang className="mx-auto mb-4 h-28 w-24" />
            <h1 className="page-title">
              Keranjang Belanja Kosong
            </h1>
            <p className="mb-6 mt-2 text-sm leading-relaxed text-muted">
              Belum ada masakan rumahan yang dipilih. Yuk lihat Menu Hari Ini atau jelajahi katalog lengkap kami.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <ButtonLink to="/menu-hari-ini" size="lg">
                Lihat Menu Hari Ini
              </ButtonLink>
              <ButtonLink to="/menu" size="lg" variant="secondary">
                Jelajahi Katalog
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas py-5 md:py-10">
      <div className="mx-auto max-w-[1200px] space-y-5 px-4 md:space-y-6 md:px-6">
        <OrderNoticeBanner />
        <div>
          <h1 className="page-title">
            Keranjang Belanja
          </h1>
          <p className="text-sm text-muted mt-1">
            {groupedByDate.length > 1
              ? 'Item dengan tanggal berbeda dipisah menjadi checkout terpisah sesuai jadwal produksi dapur (BR-04).'
              : 'Periksa kembali jumlah, catatan dapur, dan kode voucher sebelum lanjut ke checkout.'}
          </p>
        </div>

        <div className="space-y-8">
          {groupedByDate.map(([serviceDate, dateItems], groupIndex) => {
            let groupSubtotal = 0;
            let hasStockIssue = false;

            const enrichedItems = dateItems.map((ci) => {
              const prod = products.find((p) => p.id === ci.productId);
              const avail = getProductAvailability(ci.productId, serviceDate);
              const issue = !prod || !prod.isActive || avail.available < ci.quantity;
              if (issue) hasStockIssue = true;
              const lineTotal = avail.effectivePrice * ci.quantity;
              groupSubtotal += lineTotal;
              return { ci, prod, avail, issue, lineTotal };
            });

            const voucherRes = appliedVoucher
              ? validateVoucher(appliedVoucher, groupSubtotal)
              : null;
            const discountAmount = voucherRes?.valid ? voucherRes.discountAmount : 0;
            const estimatedShipping = 10000;
            const shippingDiscount = voucherRes?.valid
              ? Math.min(estimatedShipping, voucherRes.shippingDiscount)
              : 0;
            const estimatedTotal = Math.max(0, groupSubtotal - discountAmount);

            return (
              <div
                key={serviceDate}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                {/* Left: Items for this service date */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-line overflow-hidden">
                  <div className="px-5 py-3.5 bg-tint-soft border-b border-line flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-ink">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span>Jadwal Layanan: {formatDateID(serviceDate)}</span>
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-muted tabular-nums">
                      {dateItems.reduce((s, i) => s + i.quantity, 0)} porsi
                    </span>
                  </div>

                  <div className="divide-y divide-line">
                    {enrichedItems.map(({ ci, prod, avail, issue, lineTotal }) => {
                      if (!prod) return null;
                      return (
                        <div
                          key={ci.id}
                          className={`p-4 sm:p-5 ${issue ? 'bg-saffron-soft/60' : 'bg-white'}`}
                        >
                          <div className="flex gap-3 sm:gap-4">
                            <FoodImage
                              src={prod.image}
                              alt={prod.name}
                              className="h-20 w-20 shrink-0 rounded-xl border border-line object-cover sm:w-24"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  to={`/menu/${prod.id}?date=${serviceDate}`}
                                  className="text-[15px] font-bold leading-snug text-ink hover:text-primary sm:text-base"
                                >
                                  {prod.name}
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(ci.id)}
                                  aria-label={`Hapus ${prod.name} dari keranjang`}
                                  className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-error-soft hover:text-brick"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>

                              <div className="text-xs text-muted mt-0.5 tabular-nums">
                                {formatRupiah(avail.effectivePrice)} / porsi · Sisa kuota:{' '}
                                {avail.available}
                              </div>

                              {issue && (
                                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brick">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  <span>
                                    {avail.available === 0
                                      ? 'Stok habis untuk tanggal ini. Hapus item untuk melanjutkan.'
                                      : `Sisa stok hanya ${avail.available} porsi. Sesuaikan jumlah.`}
                                  </span>
                                </div>
                              )}

                              {/* Inline Note Editor */}
                              <div className="mt-2">
                                {editingNoteId === ci.id ? (
                                  <div className="flex gap-2">
                                    <label htmlFor={`note-${ci.id}`} className="sr-only">
                                      Catatan untuk {prod.name}
                                    </label>
                                    <input
                                      id={`note-${ci.id}`}
                                      type="text"
                                      maxLength={150}
                                      value={noteDraft}
                                      onChange={(e) => setNoteDraft(e.target.value)}
                                      placeholder="Catatan untuk dapur..."
                                      className="h-11 min-w-0 flex-1 rounded-xl border border-line px-3 text-sm"
                                    />
                                    <Button
                                      size="sm"
                                      onClick={() => {
                                        updateCartNote(ci.id, noteDraft);
                                        setEditingNoteId(null);
                                      }}
                                    >
                                      Simpan
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2 text-xs text-muted">
                                    <span>
                                      Catatan:{' '}
                                      <em className="text-ink">
                                        {ci.note || 'Tidak ada catatan'}
                                      </em>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingNoteId(ci.id);
                                        setNoteDraft(ci.note);
                                      }}
                                      className="-my-2 inline-flex min-h-11 items-center px-2 text-primary font-semibold hover:underline"
                                    >
                                      Ubah
                                    </button>
                                  </div>
                                )}
                              </div>

                              <div className="mt-2 flex items-center justify-between gap-2">
                                <div className="inline-flex items-center rounded-full border border-line bg-canvas">
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(ci.id, ci.quantity - 1)}
                                    aria-label={`Kurangi jumlah ${prod.name}`}
                                    className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:text-primary active:bg-primary-soft"
                                  >
                                    <Minus className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                  <span className="min-w-6 text-center text-sm font-bold tabular-nums" aria-live="polite">
                                    {ci.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(ci.id, ci.quantity + 1)}
                                    disabled={ci.quantity >= avail.available}
                                    aria-label={`Tambah jumlah ${prod.name}`}
                                    className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:text-primary active:bg-primary-soft disabled:opacity-40"
                                  >
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                </div>

                                <span className="text-base font-extrabold tabular-nums text-ink">
                                  {formatRupiah(lineTotal)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Summary & Voucher */}
                <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
                  <div className="bg-white rounded-2xl border border-line p-5 space-y-4">
                    <h2 className="text-base font-bold text-ink">
                      Ringkasan Belanja
                    </h2>

                    {/* Voucher Input */}
                    <div>
                      <label className="block text-xs font-semibold text-muted mb-1.5">
                        Kode Voucher Promo
                      </label>
                      <div className="flex gap-2">
                        <label htmlFor="voucher-code" className="sr-only">
                          Kode voucher promo
                        </label>
                        <input
                          id="voucher-code"
                          type="text"
                          value={voucherInput}
                          onChange={(e) => {
                            setVoucherInput(e.target.value.toUpperCase());
                            setVoucherError('');
                          }}
                          placeholder="Contoh: HEMAT10"
                          autoCapitalize="characters"
                          className="h-12 min-w-0 flex-1 rounded-xl border border-line px-3 font-mono text-sm"
                        />
                        <Button
                          variant="secondary"
                          onClick={() => {
                            const res = validateVoucher(voucherInput, groupSubtotal);
                            if (!res.valid) {
                              setVoucherError(res.reason || 'Voucher tidak valid');
                              setAppliedVoucher('');
                            } else {
                              setAppliedVoucher(res.voucher!.code);
                              setVoucherError('');
                            }
                          }}
                          className="px-4"
                        >
                          Terapkan
                        </Button>
                      </div>
                      {voucherError && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-brick">
                          {voucherError}
                        </p>
                      )}
                      {appliedVoucher && voucherRes?.valid && (
                        <div className="mt-2 flex items-center justify-between text-xs text-leaf-strong font-semibold bg-leaf-soft px-3 py-1.5 rounded-lg">
                          <span>Voucher {appliedVoucher} aktif</span>
                          <button
                            type="button"
                            onClick={() => {
                              setAppliedVoucher('');
                              setVoucherInput('');
                            }}
                            className="text-ink underline"
                          >
                            Hapus
                          </button>
                        </div>
                      )}

                      {/* Quick voucher suggestions */}
                      <div className="mt-2.5 space-y-1.5">
                        <p className="text-[11px] font-semibold text-muted">
                          Voucher tersedia untuk dicoba:
                        </p>
                        {vouchers
                          .filter((v) => v.isActive)
                          .map((v) => {
                            const check = validateVoucher(v.code, groupSubtotal);
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => {
                                  setVoucherInput(v.code);
                                  if (check.valid) {
                                    setAppliedVoucher(v.code);
                                    setVoucherError('');
                                  } else {
                                    setVoucherError(check.reason || '');
                                  }
                                }}
                                className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-line bg-canvas/60 px-3 py-2 text-left transition-colors hover:border-primary active:bg-tint-soft"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                                    <Tag className="w-3 h-3 text-primary" />
                                    <span className="font-mono">{v.code}</span>
                                  </div>
                                  <p className="text-[11px] text-muted truncate">{v.title}</p>
                                </div>
                                <span
                                  className={`text-[11px] font-semibold shrink-0 ${
                                    check.valid ? 'text-leaf-strong' : 'text-muted'
                                  }`}
                                >
                                  {check.valid ? 'Pakai' : `Min. ${formatRupiah(v.minSpend)}`}
                                </span>
                              </button>
                            );
                          })}
                      </div>
                    </div>

                    {/* Totals */}
                    <div className="pt-3 border-t border-line space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted">Subtotal Produk</span>
                        <span className="font-semibold text-ink tabular-nums">
                          {formatRupiah(groupSubtotal)}
                        </span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-leaf-strong">
                          <span>Diskon Voucher</span>
                          <span className="font-semibold tabular-nums">
                            -{formatRupiah(discountAmount)}
                          </span>
                        </div>
                      )}
                      {shippingDiscount > 0 && (
                        <div className="flex justify-between text-leaf-strong">
                          <span>Estimasi Potongan Ongkir</span>
                          <span className="font-semibold tabular-nums">
                            -{formatRupiah(shippingDiscount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-xs text-muted">
                        <span>Estimasi Ongkos Kirim</span>
                        <span>Dihitung di Checkout (Mulai Rp0 Pickup)</span>
                      </div>
                      <div className="pt-2 border-t border-line flex justify-between items-baseline">
                        <span className="font-bold text-ink">Total Sementara</span>
                        <span className="text-xl font-extrabold text-ink tabular-nums">
                          {formatRupiah(estimatedTotal)}
                        </span>
                      </div>
                    </div>

                    <div className={groupIndex === 0 ? 'cta-bar' : 'pt-1'}>
                      <Button
                        size="lg"
                        fullWidth
                        disabled={hasStockIssue}
                        onClick={() =>
                          navigate(
                            `/checkout?date=${serviceDate}${
                              appliedVoucher ? `&voucher=${encodeURIComponent(appliedVoucher)}` : ''
                            }`
                          )
                        }
                      >
                        <span>Lanjut Checkout</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                    {hasStockIssue && (
                      <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-brick">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Sesuaikan jumlah atau hapus item yang stoknya tidak mencukupi untuk lanjut checkout.</span>
                      </p>
                    )}
                  </div>

                  {/* Alternative marketplace note */}
                  <div className="bg-white rounded-2xl border border-line p-4 space-y-2">
                    <p className="text-xs font-bold text-ink">
                      Lebih suka pesan lewat aplikasi?
                    </p>
                    <p className="text-[11px] text-muted">
                      Anda akan diarahkan ke platform marketplace terkait. Harga, promo, dan ongkir mengikuti platform.
                    </p>
                    <div className="flex gap-2">
                      {content.goFoodActive && (
                        <a
                          href={content.goFoodUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => trackMarketplaceClick('GOFOOD', 'cart')}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-ink transition-colors hover:border-primary"
                        >
                          <span>GoFood</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {content.shopeeFoodActive && (
                        <a
                          href={content.shopeeFoodUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => trackMarketplaceClick('SHOPEEFOOD', 'cart')}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-ink transition-colors hover:border-primary"
                        >
                          <span>ShopeeFood</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
