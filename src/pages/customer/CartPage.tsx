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
      <div className="bg-canvas min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl border border-line max-w-md w-full p-8 text-center">
          <Rantang className="w-24 h-28 mx-auto mb-4" />
          <h1 className="page-title">
            Keranjang Belanja Kosong
          </h1>
          <p className="text-sm text-muted mt-2 mb-6 leading-relaxed">
            Belum ada masakan rumahan yang dipilih. Yuk lihat Menu Hari Ini atau jelajahi katalog lengkap kami.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/menu-hari-ini"
              className="px-6 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
            >
              Lihat Menu Hari Ini
            </Link>
            <Link
              to="/menu"
              className="px-6 py-2.5 rounded-md border border-primary text-primary hover:bg-tint-soft text-sm font-semibold transition-colors"
            >
              Jelajahi Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-canvas min-h-screen py-8 md:py-10">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-6">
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
          {groupedByDate.map(([serviceDate, dateItems]) => {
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
                    <span className="text-xs font-semibold text-muted tabular-nums">
                      {dateItems.reduce((s, i) => s + i.quantity, 0)} porsi
                    </span>
                  </div>

                  <div className="divide-y divide-line">
                    {enrichedItems.map(({ ci, prod, avail, issue, lineTotal }) => {
                      if (!prod) return null;
                      return (
                        <div
                          key={ci.id}
                          className={`p-5 ${issue ? 'bg-[#FBE3B0]/30' : 'bg-white'}`}
                        >
                          <div className="flex gap-4">
                            <FoodImage
                              src={prod.image}
                              alt={prod.name}
                              className="w-24 h-20 rounded-xl object-cover shrink-0 border border-line"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  to={`/menu/${prod.id}?date=${serviceDate}`}
                                  className="text-base font-bold text-ink hover:text-primary"
                                >
                                  {prod.name}
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(ci.id)}
                                  aria-label={`Hapus ${prod.name}`}
                                  className="text-muted hover:text-[#C0504D] p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="text-xs text-muted mt-0.5 tabular-nums">
                                {formatRupiah(avail.effectivePrice)} / porsi · Sisa kuota:{' '}
                                {avail.available}
                              </div>

                              {issue && (
                                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B3261E]">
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
                                    <input
                                      type="text"
                                      maxLength={150}
                                      value={noteDraft}
                                      onChange={(e) => setNoteDraft(e.target.value)}
                                      placeholder="Catatan untuk dapur..."
                                      className="flex-1 h-8 px-2.5 rounded-lg border border-line text-xs"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateCartNote(ci.id, noteDraft);
                                        setEditingNoteId(null);
                                      }}
                                      className="px-3 h-8 rounded-lg bg-primary text-white text-xs font-semibold"
                                    >
                                      Simpan
                                    </button>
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
                                      className="text-primary font-semibold hover:underline"
                                    >
                                      Ubah
                                    </button>
                                  </div>
                                )}
                              </div>

                              <div className="mt-3 flex items-center justify-between">
                                <div className="inline-flex items-center border border-line rounded-full bg-canvas">
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(ci.id, ci.quantity - 1)}
                                    className="w-8 h-8 flex items-center justify-center text-ink hover:text-primary"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="px-3 text-sm font-bold tabular-nums">
                                    {ci.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(ci.id, ci.quantity + 1)}
                                    disabled={ci.quantity >= avail.available}
                                    className="w-8 h-8 flex items-center justify-center text-ink hover:text-primary disabled:opacity-40"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <span className="text-base font-extrabold text-ink tabular-nums">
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
                        <input
                          type="text"
                          value={voucherInput}
                          onChange={(e) => {
                            setVoucherInput(e.target.value.toUpperCase());
                            setVoucherError('');
                          }}
                          placeholder="Contoh: HEMAT10"
                          className="flex-1 h-10 px-3 rounded-xl border border-line text-sm font-mono"
                        />
                        <button
                          type="button"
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
                          className="px-4 h-10 rounded-xl bg-tint hover:bg-[#D9B8AE] text-ink text-xs font-bold transition-colors"
                        >
                          Terapkan
                        </button>
                      </div>
                      {voucherError && (
                        <p className="text-xs text-[#C0504D] mt-1">{voucherError}</p>
                      )}
                      {appliedVoucher && voucherRes?.valid && (
                        <div className="mt-2 flex items-center justify-between text-xs text-[#4F6B45] font-semibold bg-[#E5F2EB] px-3 py-1.5 rounded-lg">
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
                                className="w-full text-left px-3 py-2 rounded-xl border border-line hover:border-primary bg-canvas/60 flex items-center justify-between gap-2"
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
                                    check.valid ? 'text-[#4F6B45]' : 'text-muted'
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
                        <div className="flex justify-between text-[#4F6B45]">
                          <span>Diskon Voucher</span>
                          <span className="font-semibold tabular-nums">
                            -{formatRupiah(discountAmount)}
                          </span>
                        </div>
                      )}
                      {shippingDiscount > 0 && (
                        <div className="flex justify-between text-[#4F6B45]">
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

                    <button
                      type="button"
                      disabled={hasStockIssue}
                      onClick={() =>
                        navigate(
                          `/checkout?date=${serviceDate}${
                            appliedVoucher ? `&voucher=${encodeURIComponent(appliedVoucher)}` : ''
                          }`
                        )
                      }
                      className="cta-bar w-full h-12 rounded-full bg-primary hover:bg-primary-hover disabled:bg-line disabled:text-muted disabled:cursor-not-allowed text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Lanjut Checkout</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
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
                          className="flex-1 py-2 px-3 rounded-xl border border-line text-xs font-semibold text-center text-ink hover:border-primary inline-flex items-center justify-center gap-1"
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
                          className="flex-1 py-2 px-3 rounded-xl border border-line text-xs font-semibold text-center text-ink hover:border-primary inline-flex items-center justify-center gap-1"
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
