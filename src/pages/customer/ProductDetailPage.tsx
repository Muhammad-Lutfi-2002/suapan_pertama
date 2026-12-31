import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Flame,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DAY3_DATE, TODAY_DATE, TOMORROW_DATE } from '../../data/mockData';
import { formatDateID, formatRupiah, formatShortDateID } from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { ProductCard } from '../../components/customer/ProductCard';
import { Button } from '../../components/ui/Button';

const DATE_OPTIONS = [TODAY_DATE, TOMORROW_DATE, DAY3_DATE];

export function ProductDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    products,
    categories,
    reviews,
    getProductAvailability,
    addToCart,
  } = useApp();

  const product = products.find((p) => p.id === id);
  const initialDate = searchParams.get('date') || TODAY_DATE;

  const [selectedDate, setSelectedDate] = useState(
    DATE_OPTIONS.includes(initialDate) ? initialDate : TODAY_DATE
  );
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  if (!product) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-16 text-center">
        <h1 className="page-title">
          Menu tidak ditemukan
        </h1>
        <Link
          to="/menu"
          className="inline-flex mt-4 px-5 py-2.5 rounded-md bg-primary text-white text-sm font-semibold"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const avail = getProductAvailability(product.id, selectedDate);
  const isSoldOut = avail.available <= 0;
  const gallery = product.gallery.length > 0 ? product.gallery : [product.image];
  const productReviews = reviews.filter(
    (r) => r.productId === product.id && r.status === 'TAMPIL'
  );
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId && p.isActive && !p.isArchived)
    .slice(0, 4);

  const handleAddToCart = () => {
    const ok = addToCart(product.id, selectedDate, quantity, note);
    if (ok) {
      setNote('');
      setQuantity(1);
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1600);
    }
  };

  const handleBuyNow = () => {
    const ok = addToCart(product.id, selectedDate, quantity, note);
    if (ok) navigate('/cart');
  };

  return (
    <div className="bg-canvas min-h-screen py-4 md:py-10">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 md:space-y-10 md:px-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-medium text-muted">
          <Link
            to="/menu"
            className="-my-3 inline-flex min-h-11 items-center gap-1 py-3 hover:text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Katalog</span>
          </Link>
          <span>/</span>
          <span>{category?.name}</span>
          <span>/</span>
          <span className="text-ink font-semibold truncate">{product.name}</span>
        </div>

        {/* Main Detail Split */}
        <div className="grid grid-cols-1 gap-5 rounded-2xl border border-line bg-white p-4 sm:p-5 md:gap-8 md:p-8 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-tint border border-line">
              <FoodImage
                src={gallery[selectedImage] || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {gallery.length > 1 && (
              <div className="flex gap-2.5">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedImage(i)}
                    aria-label={`Tampilkan foto ${i + 1}`}
                    aria-pressed={selectedImage === i}
                    className={`aspect-[4/3] w-20 overflow-hidden rounded-xl border-2 transition-colors ${
                      selectedImage === i ? 'border-primary' : 'border-line'
                    }`}
                  >
                    <FoodImage src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Module */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex items-center gap-2 text-xs text-muted mb-1.5">
              <span className="font-semibold text-primary">{category?.name}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-saffron text-saffron" />
                <strong className="text-ink">{product.ratingAvg.toFixed(1)}</strong> ({product.ratingCount} ulasan)
              </span>
              {product.isNew && (
                <>
                  <span>·</span>
                  <span className="font-bold text-primary">Menu Baru</span>
                </>
              )}
            </div>

            <h1 className="page-title">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-extrabold text-ink tabular-nums">
                {formatRupiah(avail.effectivePrice)}
              </span>
              {avail.hasDiscount && (
                <span className="text-sm text-muted line-through tabular-nums">
                  {formatRupiah(avail.basePrice)}
                </span>
              )}
              <span className="text-xs text-muted">/ {product.portionInfo}</span>
            </div>

            <p className="mt-4 text-sm text-ink leading-relaxed">
              {product.description}
            </p>

            {/* Quick specs */}
            <div className="mt-4 grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-canvas border border-line text-xs">
              <div className="flex items-center gap-2 text-ink">
                <Flame className="w-4 h-4 text-primary" />
                <span>Pedas: <strong>{product.spiceLevel}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <Clock className="w-4 h-4 text-primary" />
                <span>Siap ±{product.prepTimeMinutes} menit</span>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-muted">
              <p>
                <strong className="text-ink">Komposisi:</strong> {product.ingredients}
              </p>
              {product.allergens && (
                <p>
                  <strong className="text-ink">Informasi Alergen:</strong> {product.allergens}
                </p>
              )}
            </div>

            {/* Date Picker */}
            <div className="mt-5 pt-5 border-t border-line space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-2">
                  Pilih Tanggal Pengiriman / Ambil
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DATE_OPTIONS.map((d, idx) => {
                    const av = getProductAvailability(product.id, d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setSelectedDate(d);
                          setQuantity(1);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-colors ${
                          selectedDate === d
                            ? 'border-primary bg-tint-soft'
                            : 'border-line bg-white hover:bg-canvas'
                        }`}
                      >
                        <div className="flex items-center gap-1 text-xs font-bold text-ink">
                          <Calendar className="w-3 h-3 text-primary" />
                          <span>{idx === 0 ? 'Hari Ini' : idx === 1 ? 'Besok' : 'Lusa'}</span>
                        </div>
                        <div className="text-[11px] text-muted mt-0.5">{formatShortDateID(d)}</div>
                        <div
                          className={`text-[11px] font-semibold mt-1 tabular-nums ${
                            av.available > 0 ? 'text-leaf-strong' : 'text-brick'
                          }`}
                        >
                          {av.available > 0 ? `Sisa ${av.available}` : 'Habis'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Note */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="food-note" className="font-bold text-ink">
                    Catatan Khusus Dapur (Opsional)
                  </label>
                  <span className="text-muted tabular-nums">{note.length}/150</span>
                </div>
                <input
                  id="food-note"
                  type="text"
                  maxLength={150}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: 1 porsi tanpa sambal, kuah dipisah..."
                  className="h-12 w-full rounded-xl border border-line px-3.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>

              {/* Quantity & CTA */}
              {isSoldOut ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-brick/25 bg-error-soft p-3.5 text-sm font-medium text-brick">
                  <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    Kuota untuk {formatDateID(selectedDate)} telah habis. Silakan pilih tanggal lain di atas.
                  </span>
                </div>
              ) : (
                <>
                  {/* Desktop: jumlah dan aksi utama sejajar */}
                  <div className="hidden items-center gap-3 pt-1 lg:flex">
                    <div className="inline-flex h-12 w-36 items-center justify-between rounded-full border border-line bg-canvas px-1.5">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(product.minQty, q - 1))}
                        aria-label="Kurangi jumlah"
                        className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-surface active:bg-sunken"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="text-base font-bold tabular-nums" aria-live="polite">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(avail.available, product.maxQty, q + 1))}
                        aria-label="Tambah jumlah"
                        className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-surface active:bg-sunken"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <Button
                      size="lg"
                      onClick={handleAddToCart}
                      success={justAdded}
                      className="min-w-0 flex-1 px-4"
                    >
                      {!justAdded && <ShoppingBag className="h-4 w-4" aria-hidden="true" />}
                      <span className="truncate">
                        {justAdded
                          ? 'Ditambahkan ke keranjang'
                          : `Tambah · ${formatRupiah(avail.effectivePrice * quantity)}`}
                      </span>
                    </Button>

                    <Button size="lg" variant="secondary" onClick={handleBuyNow}>
                      Beli Sekarang
                    </Button>
                  </div>

                  {/* Mobile: satu aksi utama di bilah lengket, aksi sekunder di dalam halaman */}
                  <Button
                    variant="secondary"
                    size="lg"
                    fullWidth
                    className="lg:hidden"
                    onClick={handleBuyNow}
                  >
                    Beli Sekarang
                  </Button>

                  <div className="cta-bar lg:hidden">
                    <div className="inline-flex h-12 shrink-0 items-center justify-between rounded-full border border-line bg-canvas px-1">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(product.minQty, q - 1))}
                        disabled={quantity <= product.minQty}
                        aria-label="Kurangi jumlah"
                        className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors active:bg-sunken disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="min-w-6 text-center text-base font-bold tabular-nums" aria-live="polite">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(avail.available, product.maxQty, q + 1))}
                        disabled={quantity >= Math.min(avail.available, product.maxQty)}
                        aria-label="Tambah jumlah"
                        className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors active:bg-sunken disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <Button
                      size="lg"
                      onClick={handleAddToCart}
                      success={justAdded}
                      className="min-w-0 flex-1 px-4"
                    >
                      {!justAdded && <ShoppingBag className="h-4 w-4" aria-hidden="true" />}
                      <span className="truncate">
                        {justAdded
                          ? 'Ditambahkan'
                          : `Tambah · ${formatRupiah(avail.effectivePrice * quantity)}`}
                      </span>
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="bg-white rounded-2xl border border-line p-6 md:p-8">
          <h2 className="section-title font-editorial text-2xl font-bold text-ink mb-5">
            Ulasan Pelanggan ({productReviews.length})
          </h2>
          {productReviews.length === 0 ? (
            <p className="text-sm text-muted">
              Belum ada ulasan tertulis untuk menu ini.
            </p>
          ) : (
            <div className="space-y-4">
              {productReviews.map((rev) => (
                <div key={rev.id} className="pb-4 border-b border-line last:border-b-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ink">{rev.customerName}</span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-saffron text-saffron' : 'text-line'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-ink mt-1.5">{rev.comment}</p>
                  {rev.adminReply && (
                    <div className="mt-2.5 p-3 rounded-xl bg-canvas border border-line text-xs text-muted">
                      <strong className="text-primary">Balasan Dapur:</strong> {rev.adminReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <section>
            <h2 className="section-title font-editorial text-2xl font-bold text-ink mb-5">
              Menu Serupa Lainnya
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} serviceDate={selectedDate} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
