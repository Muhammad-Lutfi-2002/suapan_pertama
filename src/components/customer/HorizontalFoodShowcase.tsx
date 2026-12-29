import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { gsap, prefersReducedMotion, ScrollTrigger } from '../../utils/gsapSetup';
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
  const generatedId = useId();
  const resolvedHeadingId = headingId || (id ? `${id}-heading` : generatedId);

  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);

  const [isPinnedMode, setIsPinnedMode] = useState(false);
  const [activeIndex, setActiveIndex] = useState(1);
  const [progressRatio, setProgressRatio] = useState(0);

  const totalItems = products.length;
  const productKey = products.map((p) => p.id).join(',');

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const progressEl = progressFillRef.current;

    if (!section || !viewport || !track || totalItems === 0) {
      setIsPinnedMode(false);
      return;
    }

    const reduced = prefersReducedMotion();
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      if (reduced) {
        setIsPinnedMode(false);
        return;
      }

      gsap.set(track, { x: 0 });
      const getDist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      const dist = getDist();

      if (dist <= 24) {
        setIsPinnedMode(false);
        setProgressRatio(1);
        if (progressEl) gsap.set(progressEl, { scaleX: 1 });
        return;
      }

      setIsPinnedMode(true);
      setActiveIndex(1);
      setProgressRatio(0);
      if (progressEl) gsap.set(progressEl, { scaleX: 0 });

      // Scroll horizontal digerakkan oleh guliran vertikal halaman selama section menempel.
      const tween = gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          pinSpacing: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          start: 'top 64px',
          end: () => `+=${Math.max(360, getDist() + 140)}`,
          onUpdate: (self) => {
            const p = Math.min(1, Math.max(0, self.progress));
            if (progressEl) {
              progressEl.style.transform = `scaleX(${Math.max(0.08, p)})`;
            }
            setProgressRatio(p);
            setActiveIndex(
              Math.min(totalItems, Math.max(1, Math.round(p * (totalItems - 1)) + 1))
            );
          },
        },
      });

      stRef.current = tween.scrollTrigger || null;

      return () => {
        stRef.current = null;
      };
    });

    mm.add('(max-width: 1023px)', () => {
      setIsPinnedMode(false);
      stRef.current = null;
      gsap.set(track, { clearProps: 'transform' });
      if (progressEl) {
        progressEl.style.transform = `scaleX(${Math.max(0.15, 1 / Math.max(1, totalItems))})`;
      }
    });

    const ro = new ResizeObserver(() => {
      ScrollTrigger.refresh();
    });
    ro.observe(viewport);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      window.clearTimeout(refreshTimer);
      ro.disconnect();
      mm.revert();
      stRef.current = null;
    };
  }, [productKey, totalItems]);

  const handleViewportScroll = () => {
    if (isPinnedMode) return;
    const viewport = viewportRef.current;
    const progressEl = progressFillRef.current;
    if (!viewport) return;
    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    const p = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
    setProgressRatio(p);
    if (progressEl) {
      progressEl.style.transform = `scaleX(${Math.max(0.12, p)})`;
    }
    setActiveIndex(
      Math.min(totalItems, Math.max(1, Math.round(p * (totalItems - 1)) + 1))
    );
  };

  const handleStep = (direction: -1 | 1) => {
    const stepFrac = 1 / Math.max(1, totalItems - 1);
    if (isPinnedMode && stRef.current) {
      const st = stRef.current;
      const nextProgress = Math.min(1, Math.max(0, progressRatio + direction * stepFrac * 1.4));
      const targetY = st.start + (st.end - st.start) * nextProgress;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
      return;
    }

    const viewport = viewportRef.current;
    if (!viewport) return;
    const cardWidth = Math.min(320, viewport.clientWidth * 0.8);
    viewport.scrollBy({ left: direction * cardWidth, behavior: 'smooth' });
  };

  const bgClass = bgVariant === 'cream' ? 'bg-canvas' : 'bg-white';

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={resolvedHeadingId}
      className={`${bgClass} relative overflow-x-clip py-8 lg:py-10`}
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
              onScroll={handleViewportScroll}
              role="group"
              aria-label={`Daftar menu ${title}`}
              tabIndex={isPinnedMode ? undefined : 0}
              className={
                isPinnedMode
                  ? 'overflow-hidden pb-2'
                  : 'no-scrollbar -mx-4 snap-x snap-mandatory overflow-x-auto scroll-smooth pb-3 px-4 md:mx-0 md:px-0'
              }
            >
              <div ref={trackRef} className="flex items-stretch gap-5 will-change-transform">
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
                    disabled={progressRatio <= 0.02}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    variant="secondary"
                    size="icon"
                    label={`Geser ${title} ke kanan`}
                    onClick={() => handleStep(1)}
                    disabled={progressRatio >= 0.98}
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
                    ref={progressFillRef}
                    className="h-full w-full origin-left rounded-pill bg-primary will-change-transform"
                    style={{
                      transform: `scaleX(${Math.max(0.08, progressRatio)})`,
                    }}
                  />
                </div>

                <span className="hidden whitespace-nowrap text-[11px] font-semibold text-muted lg:inline">
                  {isPinnedMode ? 'Gulir untuk menjelajah' : 'Geser untuk menjelajah'}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
