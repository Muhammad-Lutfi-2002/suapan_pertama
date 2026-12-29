import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/customer/ProductCard';
import { CatalogHero } from '../../components/customer/catalog/CatalogHero';
import { CatalogToolbar } from '../../components/customer/catalog/CatalogToolbar';
import {
  SERVICE_DATE_OPTIONS,
  labelFilterText,
  parseCatalogFilters,
  serializeCatalogFilters,
  type CatalogFilters,
  type LabelFilter,
  type SortOption,
} from '../../components/customer/catalog/catalogConfig';
import { Button, ButtonLink } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { gsap, prefersReducedMotion } from '../../utils/gsapSetup';

function ActiveFilterToken({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-pill border border-line-strong bg-white py-1 pl-3 pr-1 text-xs font-semibold text-ink">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Hapus filter ${label}`}
        className="flex h-6 w-6 items-center justify-center rounded-full text-muted transition-colors duration-150 hover:bg-primary-soft hover:text-primary"
      >
        <X className="h-3 w-3" aria-hidden="true" />
      </button>
    </span>
  );
}

export function MenuCatalogPage() {
  const { categories, products, getProductAvailability, settings } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const rootRef = useRef<HTMLDivElement>(null);

  const activeCategories = useMemo(
    () =>
      categories
        .filter((c) => c.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const [filters, setFilters] = useState<CatalogFilters>(() =>
    parseCatalogFilters(searchParams, (slug) =>
      activeCategories.some((category) => category.slug === slug)
    )
  );
  const filtersRef = useRef(filters);
  const lastWrittenKeyRef = useRef(searchParams.toString());
  const ownWriteKeysRef = useRef<Set<string>>(new Set([searchParams.toString()]));

  useEffect(() => {
    const urlKey = searchParams.toString();
    if (urlKey === lastWrittenKeyRef.current) {
      ownWriteKeysRef.current = new Set([urlKey]);
      return;
    }
    if (ownWriteKeysRef.current.has(urlKey)) return;

    const adopted = parseCatalogFilters(searchParams, (slug) =>
      activeCategories.some((category) => category.slug === slug)
    );
    lastWrittenKeyRef.current = urlKey;
    ownWriteKeysRef.current = new Set([urlKey]);
    filtersRef.current = adopted;
    setFilters(adopted);
  }, [searchParams, activeCategories]);

  const applyFilters = (patch: Partial<CatalogFilters>) => {
    const next = { ...filtersRef.current, ...patch };
    filtersRef.current = next;
    setFilters(next);

    const params = serializeCatalogFilters(next);
    const key = params.toString();
    lastWrittenKeyRef.current = key;
    ownWriteKeysRef.current.add(key);
    setSearchParams(params, { replace: true, preventScrollReset: true });
  };

  const { query, label: selectedLabel, onlyAvailable, sortBy, date: serviceDate } = filters;
  const selectedCategory = useMemo(
    () =>
      filters.category !== 'all' &&
      activeCategories.some((category) => category.slug === filters.category)
        ? filters.category
        : 'all',
    [activeCategories, filters.category]
  );

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive && !p.isArchived),
    [products]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const product of activeProducts) {
      counts[product.categoryId] = (counts[product.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [activeProducts]);

  const dateSummaries = SERVICE_DATE_OPTIONS.map((option) => {
    let availableMenus = 0;
    let remainingPortions = 0;
    for (const product of activeProducts) {
      const available = getProductAvailability(product.id, option.date).available;
      if (available > 0) {
        availableMenus += 1;
        remainingPortions += available;
      }
    }
    return { ...option, availableMenus, remainingPortions };
  });

  const selectedDateSummary = dateSummaries.find((d) => d.date === serviceDate) ?? dateSummaries[0];
  const selectedCategoryName =
    selectedCategory === 'all'
      ? null
      : activeCategories.find((c) => c.slug === selectedCategory)?.name ?? null;

  const handleQueryChange = (value: string) => applyFilters({ query: value });
  const handleCategoryChange = (slug: string) => applyFilters({ category: slug });
  const handleLabelChange = (label: LabelFilter) => applyFilters({ label });
  const handleSortChange = (sort: SortOption) => applyFilters({ sortBy: sort });
  const handleOnlyAvailableChange = (value: boolean) =>
    applyFilters({ onlyAvailable: value });
  const handleDateChange = (date: string) => applyFilters({ date });

  const resetFilters = () => {
    applyFilters({
      query: '',
      category: 'all',
      label: 'all',
      onlyAvailable: false,
      sortBy: 'popular',
    });
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = activeProducts.filter((p) => {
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
  }, [
    activeProducts,
    categories,
    query,
    selectedCategory,
    selectedLabel,
    onlyAvailable,
    sortBy,
    serviceDate,
    getProductAvailability,
  ]);

  const trimmedQuery = query.trim();
  const hasActiveFilters =
    trimmedQuery !== '' ||
    selectedCategory !== 'all' ||
    selectedLabel !== 'all' ||
    onlyAvailable;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.catalog-hero-copy > *', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        clearProps: 'transform,opacity',
      })
        .from(
          '.catalog-date-card',
          { y: 22, opacity: 0, duration: 0.65, clearProps: 'transform,opacity' },
          '-=0.45'
        )
        .from(
          '.catalog-toolbar',
          { y: 10, opacity: 0, duration: 0.45, clearProps: 'transform,opacity' },
          '-=0.45'
        )
        .from(
          '.catalog-card-item',
          {
            y: 18,
            opacity: 0,
            duration: 0.5,
            stagger: 0.04,
            clearProps: 'transform,opacity',
          },
          '-=0.3'
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen bg-canvas">
      <CatalogHero
        dates={dateSummaries}
        selectedDate={serviceDate}
        onDateChange={handleDateChange}
        isStoreOpen={settings.isStoreOpen && !settings.isOrdersPaused}
        openHour={settings.openHour}
        closeHour={settings.closeHour}
        preOrderMaxDays={settings.preOrderMaxDays}
      />

      <CatalogToolbar
        query={query}
        onQueryChange={handleQueryChange}
        categories={activeCategories}
        categoryCounts={categoryCounts}
        totalProductCount={activeProducts.length}
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
        selectedLabel={selectedLabel}
        onLabelChange={handleLabelChange}
        sortBy={sortBy}
        onSortChange={handleSortChange}
        onlyAvailable={onlyAvailable}
        onOnlyAvailableChange={handleOnlyAvailableChange}
        onReset={resetFilters}
        resultCount={filteredProducts.length}
      />

      <section
        aria-labelledby="catalog-results-heading"
        className="container-page pb-12 pt-7 md:pb-16 md:pt-10"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-kicker font-bold uppercase text-terracotta">
              <span aria-hidden="true" className="h-px w-5 bg-terracotta" />
              {selectedCategoryName ?? 'Semua Kategori'}
            </p>
            <h2
              id="catalog-results-heading"
              className="mt-2 font-editorial text-heading font-semibold text-ink"
            >
              Pilihan untuk {selectedDateSummary?.relativeLabelLower ?? 'hari ini'}
            </h2>
            <p role="status" aria-live="polite" className="mt-1.5 text-sm leading-relaxed text-muted">
              {filteredProducts.length > 0 ? (
                <>
                  Menampilkan{' '}
                  <span className="font-bold tabular-nums text-ink">{filteredProducts.length}</span>{' '}
                  hidangan
                </>
              ) : (
                'Tidak ada hidangan yang cocok'
              )}
              {selectedDateSummary && (
                <>
                  {' '}untuk{' '}
                  <span className="font-semibold text-ink">{selectedDateSummary.fullLabel}</span>
                </>
              )}
              {onlyAvailable ? ' · hanya yang tersedia' : ''}
            </p>
          </div>

          {(hasActiveFilters || sortBy !== 'popular') && (
            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              {selectedLabel !== 'all' && (
                <ActiveFilterToken
                  label={labelFilterText(selectedLabel)}
                  onRemove={() => handleLabelChange('all')}
                />
              )}
              {selectedCategoryName && (
                <ActiveFilterToken
                  label={selectedCategoryName}
                  onRemove={() => handleCategoryChange('all')}
                />
              )}
              {onlyAvailable && (
                <ActiveFilterToken
                  label="Tersedia saja"
                  onRemove={() => handleOnlyAvailableChange(false)}
                />
              )}
              {trimmedQuery && (
                <ActiveFilterToken
                  label={`"${trimmedQuery}"`}
                  onRemove={() => handleQueryChange('')}
                />
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="px-1 text-xs font-bold text-primary underline-offset-4 transition-colors hover:text-primary-hover hover:underline"
              >
                Reset semua
              </button>
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-line-strong bg-white/60">
            <EmptyState
              title="Belum ada hidangan yang cocok"
              description={`Tidak ada menu yang sesuai filter ini untuk ${selectedDateSummary?.fullLabel ?? 'tanggal terpilih'}. Longgarkan filter atau pilih tanggal layanan lain.`}
              action={
                <Button onClick={resetFilters}>Reset Filter</Button>
              }
            />
          </div>
        ) : (
          <ul
            role="list"
            className="mt-6 grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filteredProducts.map((prod) => (
              <li key={prod.id} className="catalog-card-item">
                <ProductCard product={prod} serviceDate={serviceDate} />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 flex flex-col gap-5 rounded-3xl bg-primary p-6 text-white md:flex-row md:items-center md:justify-between md:p-8">
          <div className="max-w-xl">
            <p className="text-kicker font-bold uppercase text-rose-soft">
              Acara &amp; rapat kantor
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-semibold text-white md:text-3xl">
              Butuh nasi box atau paket keluarga?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              Ceritakan jumlah porsi dan tanggal acara Anda — tim dapur bantu menyusun menu yang
              pas untuk tamu atau rekan kerja.
            </p>
          </div>
          <ButtonLink
            to="/contact"
            variant="secondary"
            size="lg"
            className="self-start md:self-auto"
          >
            Konsultasi Katering
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
