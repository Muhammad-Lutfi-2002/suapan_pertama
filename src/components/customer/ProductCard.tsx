import { Link } from 'react-router-dom';
import { Plus, Star } from 'lucide-react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import { FoodImage } from '../common/FoodImage';
import { Button } from '../ui/Button';
import { Stamp, type StampTone } from '../ui/Badge';
import { Price } from '../ui/Price';
import { QuantityStepper } from '../ui/QuantityStepper';
import { cn } from '../../lib/cn';

interface ProductCardProps {
  product: Product;
  serviceDate?: string;
}

export function ProductCard({ product, serviceDate = TODAY_DATE }: ProductCardProps) {
  const { categories, cart, getProductAvailability, addToCart, updateCartQty } = useApp();
  const category = categories.find((c) => c.id === product.categoryId);
  const avail = getProductAvailability(product.id, serviceDate);

  // Item yang sama (produk + tanggal + tanpa catatan) digabung dalam satu stepper.
  const cartMatch = cart.find(
    (c) => c.productId === product.id && c.serviceDate === serviceDate && c.note === ''
  );
  const totalInCart = cart
    .filter((c) => c.productId === product.id && c.serviceDate === serviceDate)
    .reduce((sum, c) => sum + c.quantity, 0);

  const isSoldOut = avail.available <= 0;
  const lowStock = !isSoldOut && avail.available <= 5;
  const lineMax = cartMatch
    ? Math.max(cartMatch.quantity, avail.available - (totalInCart - cartMatch.quantity))
    : 1;

  const stamp: { label: string; tone: StampTone } | null = isSoldOut
    ? { label: 'Habis', tone: 'ink' }
    : product.isNew
      ? { label: 'Baru', tone: 'terracotta' }
      : product.isBestSeller
        ? { label: 'Best Seller', tone: 'primary' }
        : avail.hasDiscount
          ? { label: 'Promo', tone: 'saffron' }
          : null;

  const stockMeta = isSoldOut
    ? { text: 'Kuota hari ini habis', textClass: 'text-brick', dotClass: 'bg-brick' }
    : lowStock
      ? { text: `Tersisa ${avail.available} porsi`, textClass: 'text-saffron-strong', dotClass: 'bg-saffron' }
      : { text: `Tersedia ${avail.available} porsi`, textClass: 'text-leaf-strong', dotClass: 'bg-leaf' };

  return (
    <article className="group flex h-full flex-row overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-[transform,box-shadow,border-color] duration-200 ease-out-soft hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift sm:flex-col">
      <Link
        to={`/menu/${product.id}?date=${serviceDate}`}
        aria-label={`Lihat ${product.name}`}
        className="relative m-3 block h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-tint sm:m-0 sm:aspect-[4/3] sm:h-auto sm:w-full sm:rounded-none"
      >
        <FoodImage
          src={product.image}
          alt={product.name}
          className={cn(
            'h-full w-full object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]',
            isSoldOut && 'grayscale'
          )}
        />
        {stamp && (
          <Stamp tone={stamp.tone} className="absolute left-2.5 top-2.5">
            {stamp.label}
          </Stamp>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-3 pr-3.5 sm:p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted">
          <span className="truncate font-medium">{category?.name || 'Masakan Rumahan'}</span>
          <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-saffron text-saffron-strong" aria-hidden="true" />
            <span className="font-semibold text-ink">{product.ratingAvg.toFixed(1)}</span>
            <span className="sr-only">dari 5 bintang</span>
          </span>
        </div>

        <Link
          to={`/menu/${product.id}?date=${serviceDate}`}
          className="line-clamp-2 text-base font-bold leading-snug text-ink transition-colors duration-150 hover:text-primary"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-1 text-xs text-muted">{product.shortDesc}</p>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            <Price
              amount={avail.effectivePrice}
              originalAmount={avail.hasDiscount ? avail.basePrice : undefined}
              size="md"
            />
            <p className={cn('mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold', stockMeta.textClass)}>
              <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', stockMeta.dotClass)} />
              {stockMeta.text}
            </p>
          </div>

          {cartMatch ? (
            <QuantityStepper
              value={cartMatch.quantity}
              min={0}
              max={lineMax}
              size="sm"
              itemLabel={product.name}
              onChange={(next) => updateCartQty(cartMatch.id, next)}
            />
          ) : (
            <Button
              size="md"
              className="px-4"
              disabled={isSoldOut}
              onClick={() => addToCart(product.id, serviceDate, 1, '')}
              aria-label={isSoldOut ? `${product.name} habis` : `Tambah ${product.name} ke keranjang`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{isSoldOut ? 'Habis' : 'Tambah'}</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
