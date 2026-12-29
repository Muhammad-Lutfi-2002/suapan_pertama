import { Link } from 'react-router-dom';
import { Plus, Minus, Star } from 'lucide-react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import { formatRupiah } from '../../utils/format';
import { FoodImage } from '../common/FoodImage';

interface ProductCardProps {
  product: Product;
  serviceDate?: string;
}

export function ProductCard({ product, serviceDate = TODAY_DATE }: ProductCardProps) {
  const { categories, cart, getProductAvailability, addToCart, updateCartQty } = useApp();
  const category = categories.find((c) => c.id === product.categoryId);
  const avail = getProductAvailability(product.id, serviceDate);

  // Check if product (with empty note) is already in cart for this date
  const cartMatch = cart.find(
    (c) => c.productId === product.id && c.serviceDate === serviceDate && c.note === ''
  );
  const totalInCart = cart
    .filter((c) => c.productId === product.id && c.serviceDate === serviceDate)
    .reduce((sum, c) => sum + c.quantity, 0);

  const isSoldOut = avail.available <= 0;
  const lowStock = !isSoldOut && avail.available <= 5;

  // Choose at most 1 subtle highlight tag
  const topTag = isSoldOut
    ? 'Habis'
    : product.isNew
    ? 'Baru'
    : product.isBestSeller
    ? 'Best Seller'
    : avail.hasDiscount
    ? 'Promo'
    : null;

  return (
    <article className="group h-full bg-white rounded-xl border border-line overflow-hidden flex flex-row-reverse sm:flex-col">
      <Link to={`/menu/${product.id}?date=${serviceDate}`} className="relative block shrink-0 w-28 h-28 m-3 rounded-lg sm:m-0 sm:w-full sm:h-auto sm:aspect-[4/3] sm:rounded-none overflow-hidden bg-tint">
        <FoodImage
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover ${isSoldOut ? 'grayscale' : ''}`}
        />
        {topTag && (
          <span
            className={`absolute top-0 left-0 px-2 py-1 rounded-br-lg text-[11px] font-bold ${
              topTag === 'Habis'
                ? 'bg-ink/85 text-white'
                : topTag === 'Baru'
                ? 'bg-primary text-white'
                : topTag === 'Best Seller'
                ? 'bg-canvas text-ink border border-line'
                : 'bg-tint text-primary'
            }`}
          >
            {topTag}
          </span>
        )}
      </Link>

      <div className="p-3 sm:p-4 min-w-0 flex-1 flex flex-col">
        {/* Clean unboxed metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-muted mb-1">
          <span className="truncate">{category?.name || 'Masakan Rumahan'}</span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-[#D9A441] text-[#D9A441]" />
            <span className="font-semibold text-ink">{product.ratingAvg.toFixed(1)}</span>
          </span>
        </div>

        <Link
          to={`/menu/${product.id}?date=${serviceDate}`}
          className="text-base font-bold text-ink hover:text-primary transition-colors line-clamp-2 leading-snug"
        >
          {product.name}
        </Link>

        <p className="text-xs text-muted mt-1 line-clamp-1">
          {product.shortDesc}
        </p>

        <div className="mt-auto pt-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            {avail.hasDiscount && (
              <div className="text-xs text-muted line-through tabular-nums">
                {formatRupiah(avail.basePrice)}
              </div>
            )}
            <div className="text-base font-extrabold text-ink tabular-nums">
              {formatRupiah(avail.effectivePrice)}
            </div>
            <div className="text-[11px] font-medium mt-0.5 tabular-nums">
              {isSoldOut ? (
                <span className="text-[#C0504D]">Kuota hari ini habis</span>
              ) : lowStock ? (
                <span className="text-[#8A5A0B]">Tersisa {avail.available} porsi</span>
              ) : (
                <span className="text-[#4F6B45]">Tersedia {avail.available} porsi</span>
              )}
            </div>
          </div>

          {cartMatch ? (
            <div className="inline-flex items-center rounded-md border border-primary bg-tint-soft h-11 px-1">
              <button
                type="button"
                onClick={() => updateCartQty(cartMatch.id, cartMatch.quantity - 1)}
                aria-label={`Kurangi ${product.name}`}
                className="w-9 h-9 flex items-center justify-center text-primary hover:bg-white rounded-full transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs font-bold text-ink tabular-nums">
                {cartMatch.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(cartMatch.id, cartMatch.quantity + 1)}
                disabled={totalInCart >= avail.available}
                aria-label={`Tambah ${product.name}`}
                className="w-9 h-9 flex items-center justify-center text-primary hover:bg-white rounded-full transition-colors disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isSoldOut}
              onClick={() => addToCart(product.id, serviceDate, 1, '')}
              className="h-11 px-4 active:scale-95 rounded-md bg-primary hover:bg-primary-hover disabled:bg-line disabled:text-muted disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isSoldOut ? 'Habis' : 'Tambah'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
