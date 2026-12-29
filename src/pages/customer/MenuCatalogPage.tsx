import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DAY3_DATE, TODAY_DATE, TOMORROW_DATE } from '../../data/mockData';
import { formatShortDateID } from '../../utils/format';
import { ProductCard } from '../../components/customer/ProductCard';
import { gsap, prefersReducedMotion } from '../../utils/gsapSetup';

const AVAILABLE_DATES = [
  { date: TODAY_DATE, label: `Hari Ini (${formatShortDateID(TODAY_DATE)})` },
  { date: TOMORROW_DATE, label: `Besok (${formatShortDateID(TOMORROW_DATE)})` },
  { date: DAY3_DATE, label: formatShortDateID(DAY3_DATE) },
];

export function MenuCatalogPage() {
  const { categories, products, getProductAvailability } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const rootRef = useRef<HTMLDivElement>(null);

  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('kategori') || 'all';
  const initialLabel = searchParams.get('label') || 'all';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedLabel, setSelectedLabel] = useState(initialLabel);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'price_asc' | 'price_desc' | 'rating'>('popular');
  const [serviceDate, setServiceDate] = useState(TODAY_DATE);

  const activeCategories = categories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('kategori');
    else next.set('kategori', slug);
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = products
      .filter((p) => p.isActive && !p.isArchived)
      .filter((p) => {
        if (q) {
          const hit =
            p.name.toLowerCase().includes(q) ||
            p.shortDesc.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (selectedCategory !== 'all') {
          const cat = categories.find((c) => c.id === p.categoryId);
          if (!cat || cat.slug !== selectedCategory) return false;
        }
        const avail = getProductAvailability(p.id, serviceDate);
        if (selectedLabel === 'baru' && !p.isNew) return false;
        if (selectedLabel === 'bestseller' && !p.isBestSeller) return false;
        if (selectedLabel === 'promo' && !avail.hasDiscount) return false;
        if (onlyAvailable && avail.available <= 0) return false;
        return true;
      });

    return [...list].sort((a, b) => {
      const avA = getProductAvailability(a.id, serviceDate);
      const avB = getProductAvailability(b.id, serviceDate);
      if (sortBy === 'popular') {
        if ((avA.available > 0) !== (avB.available > 0)) {
          return avA.available > 0 ? -1 : 1;
        }
        return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
      }
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      if (sortBy === 'price_asc') return avA.effectivePrice - avB.effectivePrice;
      if (sortBy === 'price_desc') return avB.effectivePrice - avA.effectivePrice;
      if (sortBy === 'rating') return b.ratingAvg - a.ratingAvg;
      return 0;
    });
  }, [products, categories, query, selectedCategory, selectedLabel, onlyAvailable, sortBy, serviceDate, getProductAvailability]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.catalog-header-stagger', {
        y: 16,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.catalog-card-item', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.045,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="bg-canvas min-h-screen py-8 md:py-10">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-6">
        {/* Header */}
        <div className="catalog-header-stagger flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="page-title">
              Katalog Masakan Rumahan
            </h1>
            <p className="text-sm text-muted mt-1">
              Pilih tanggal layanan untuk melihat ketersediaan kuota dapur dan harga harian.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white border border-line rounded-xl px-3 py-2 self-start md:self-auto">
            <Calendar className="w-4 h-4 text-primary shrink-0" />
            <label htmlFor="catalog-date" className="text-xs font-semibold text-muted">
              Tanggal:
            </label>
            <select
              id="catalog-date"
              value={serviceDate}
              onChange={(e) => setServiceDate(e.target.value)}
              className="text-sm font-bold text-ink bg-transparent focus:outline-none"
            >
              {AVAILABLE_DATES.map((d) => (
                <option key={d.date} value={d.date}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sticky Category Tabs + Search & Filters */}
        <div className="catalog-header-stagger bg-white rounded-2xl border border-line p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari menu, lauk, atau bahan..."
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-line bg-canvas/50 text-sm text-ink focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedLabel}
                onChange={(e) => setSelectedLabel(e.target.value)}
                aria-label="Filter label"
                className="h-11 px-3 rounded-xl border border-line bg-white text-sm font-medium text-ink focus:outline-none focus:border-primary"
              >
                <option value="all">Semua Label</option>
                <option value="baru">Menu Baru</option>
                <option value="bestseller">Best Seller</option>
                <option value="promo">Sedang Promo</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Urutkan menu"
                className="h-11 px-3 rounded-xl border border-line bg-white text-sm font-medium text-ink focus:outline-none focus:border-primary"
              >
                <option value="popular">Urutkan: Terlaris</option>
                <option value="newest">Urutkan: Terbaru</option>
                <option value="price_asc">Harga: Terendah</option>
                <option value="price_desc">Harga: Tertinggi</option>
                <option value="rating">Rating Tertinggi</option>
              </select>

              <label className="inline-flex items-center gap-2 h-11 px-3.5 rounded-xl border border-line bg-canvas/50 text-sm font-medium text-ink cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
                <span>Tersedia saja</span>
              </label>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="chip-rail flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-primary text-white'
                  : 'bg-canvas text-muted hover:text-ink border border-line'
              }`}
            >
              Semua Kategori
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.slug
                    ? 'bg-primary text-white'
                    : 'bg-canvas text-muted hover:text-ink border border-line'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Result Count */}
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Menampilkan {filteredProducts.length} hidangan untuk {formatShortDateID(serviceDate)}</span>
          </span>
        </div>

        {/* Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-12 text-center">
            <p className="text-base font-bold text-ink">
              Menu yang Anda cari tidak ditemukan
            </p>
            <p className="text-sm text-muted mt-1 mb-5">
              Coba hapus kata kunci atau pilih kategori lain.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleCategoryChange('all');
                setSelectedLabel('all');
                setOnlyAvailable(false);
              }}
              className="px-5 py-2.5 rounded-md bg-primary text-white text-sm font-semibold"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((prod) => (
              <div key={prod.id} className="catalog-card-item">
                <ProductCard product={prod} serviceDate={serviceDate} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
