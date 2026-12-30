import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { SectionHeading } from '../ui/SectionHeading';
import { IconButton } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';

interface HorizontalFoodShowcaseProps {
  id?: string;
  headingId?: string;
  kicker?: string;
  title: string;
  subtitle?: string;
  products: Product[];
  serviceDate: string;
  bgVariant?: 'white' | 'cream';
  headerRightSlot?: ReactNode;
  emptySlot?: ReactNode;
}

export function HorizontalFoodShowcase({
  id,
  headingId,
  kicker,
  title,
  subtitle,
  products,
  serviceDate,
  bgVariant = 'white',
  headerRightSlot,
  emptySlot,
}: HorizontalFoodShowcaseProps) {
  const resolvedHeadingId = headingId || (id ? `${id}-heading` : undefined);

  const viewportRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(1);
  const [progressRatio, setProgressRatio] = useState(0);
  const [isScrollable, setIsScrollable] = useState(false);

  const totalItems = products.length;
  const productKey = products.map((p) => p.id).join(',');

  const syncProgress = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const ratio =
      maxScroll > 0 ? Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll)) : 1;
    setIsScrollable(maxScroll > 1);
    setProgressRatio(ratio);
    setActiveIndex(
      totalItems <= 1
        ? 1
        : Math.min(totalItems, Math.max(1, Math.round(ratio * (totalItems - 1)) + 1))
    );
  };

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    viewport.scrollLeft = 0;
    syncProgress();

    const observer = new ResizeObserver(syncProgress);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [productKey, totalItems]);

  const handleStep = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollBy({
      left: direction * Math.max(240, viewport.clientWidth * 0.8),
      behavior: 'smooth',
    });
  };

  const bgClass = bgVariant === 'cream' ? 'bg-canvas' : 'bg-white';
  const progressScale = isScrollable ? Math.max(0.08, progressRatio) : 1;

  return (
    <section
      id={id}
      aria-labelledby={resolvedHeadingId}
      className={`${bgClass} relative overflow-x-clip py-12 md:py-16`}
    >
      <div className="container-page relative">
        <SectionHeading
          id={resolvedHeadingId}
          kicker={kicker}
          title={title}
          description={subtitle}
          action={headerRightSlot}
          className="mb-6"
        />

        {totalItems === 0 ? (
          <div className="rounded-2xl border border-line bg-canvas/70">
            {emptySlot || (
              <EmptyState
                title="Belum ada menu untuk ditampilkan"
                description="Silakan kembali lagi nanti atau jelajahi menu lainnya."
              />
            )}
          </div>
        ) : (
          <>
            <div
              ref={viewportRef}
              onScroll={syncProgress}
              role="group"
              aria-label={`Daftar menu ${title}`}
              tabIndex={0}
              className="no-scrollbar -mx-4 snap-x snap-mandatory overflow-x-auto px-4 pb-1 md:mx-0 md:px-0"
            >
              <div className="flex items-stretch gap-5">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="w-[78vw] max-w-[320px] shrink-0 snap-start sm:w-[300px] md:w-[310px] lg:w-[300px] xl:w-[310px]"
                  >
                    <ProductCard product={prod} serviceDate={serviceDate} />
                  </div>
                ))}
              </div>
            </div>

            {totalItems > 1 && (
              <div className="mt-4 flex items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-2">
                  <IconButton
                    variant="secondary"
                    size="icon"
                    label={`Geser ${title} ke kiri`}
                    onClick={() => handleStep(-1)}
                    disabled={!isScrollable || progressRatio <= 0.02}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    variant="secondary"
                    size="icon"
                    label={`Geser ${title} ke kanan`}
                    onClick={() => handleStep(1)}
                    disabled={!isScrollable || progressRatio >= 0.98}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>

                <span
                  aria-hidden="true"
                  className="text-xs font-bold tabular-nums text-muted"
                >
                  {String(activeIndex).padStart(2, '0')} / {String(totalItems).padStart(2, '0')}
                </span>
                <span className="sr-only">
                  Menampilkan item {activeIndex} dari {totalItems}
                </span>

                <div
                  aria-hidden="true"
                  className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-pill bg-line/70"
                >
                  <div
                    className="h-full w-full origin-left rounded-pill bg-primary will-change-transform"
                    style={{ transform: `scaleX(${progressScale})` }}
                  />
                </div>

                <span className="hidden whitespace-nowrap text-[11px] font-semibold text-muted lg:inline">
                  Geser untuk menjelajah
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
