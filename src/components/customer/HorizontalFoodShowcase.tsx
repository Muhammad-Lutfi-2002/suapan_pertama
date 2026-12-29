import React, { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { gsap, prefersReducedMotion, ScrollTrigger } from '../../utils/gsapSetup';
import { PinkFloralOrnament } from '../common/PinkOrnaments';

interface HorizontalFoodShowcaseProps {
  id?: string;
  kicker?: string;
  title: string;
  subtitle?: string;
  products: Product[];
  serviceDate: string;
  bgVariant?: 'white' | 'cream';
  headerRightSlot?: React.ReactNode;
  emptySlot?: React.ReactNode;
  showOrnament?: boolean;
}

export function HorizontalFoodShowcase({
  id,
  kicker,
  title,
  subtitle,
  products,
  serviceDate,
  bgVariant = 'white',
  headerRightSlot,
  emptySlot,
  showOrnament = false,
}: HorizontalFoodShowcaseProps) {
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
    let activeSt: ScrollTrigger | null = null;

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

      // Stagger entrance of card interiors as showcase enters viewport
      const cardInners = track.querySelectorAll('.showcase-card-inner');
      if (cardInners.length > 0) {
        gsap.fromTo(
          cardInners,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      // Pinned horizontal scroll scrubbed to vertical scroll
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
            const idx = Math.min(
              totalItems,
              Math.max(1, Math.round(p * (totalItems - 1)) + 1)
            );
            setActiveIndex(idx);
          },
        },
      });

      activeSt = tween.scrollTrigger || null;
      stRef.current = activeSt;

      // Subtle parallax on optional ornament inside pinned showcase
      const ornament = section.querySelector('[data-showcase-ornament]');
      if (ornament) {
        gsap.to(ornament, {
          x: -55,
          rotation: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 64px',
            end: () => `+=${Math.max(360, getDist() + 140)}`,
            scrub: 1,
          },
        });
      }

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
    const idx = Math.min(totalItems, Math.max(1, Math.round(p * (totalItems - 1)) + 1));
    setActiveIndex(idx);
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
    const cardWidth = Math.min(340, viewport.clientWidth * 0.8);
    viewport.scrollBy({ left: direction * cardWidth, behavior: 'smooth' });
  };

  const bgClass = bgVariant === 'cream' ? 'bg-canvas' : 'bg-white';

  return (
    <div className="showcase-pin-outer relative">
      <section
        id={id}
        ref={sectionRef}
        className={`${bgClass} relative py-12 md:py-16 overflow-x-clip`}
      >
        {showOrnament && (
          <PinkFloralOrnament
            className="hidden lg:block absolute -right-12 top-10 w-56 h-56 opacity-60"
            speed={0}
          />
        )}

        <div className="max-w-[1200px] mx-auto px-4 md:px-6 relative z-10">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
            <div className="showcase-heading-block">
              {kicker && (
                <span className="text-xs font-semibold text-primary block">
                  {kicker}
                </span>
              )}
              <h2
                className="font-editorial text-2xl md:text-3xl font-bold text-ink mt-1"
                style={{ textWrap: 'balance' }}
              >
                {title}
              </h2>
              {subtitle && (
                <p className="text-sm text-muted mt-1 max-w-xl">
                  {subtitle}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
              {headerRightSlot}

              {totalItems > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted tabular-nums mr-1">
                    {String(activeIndex).padStart(2, '0')} / {String(totalItems).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    disabled={progressRatio <= 0.02}
                    aria-label={`Geser ${title} ke kiri`}
                    className="w-9 h-9 rounded-full border border-line bg-white hover:border-primary hover:text-primary disabled:opacity-35 flex items-center justify-center text-ink transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    disabled={progressRatio >= 0.98}
                    aria-label={`Geser ${title} ke kanan`}
                    className="w-9 h-9 rounded-full border border-line bg-white hover:border-primary hover:text-primary disabled:opacity-35 flex items-center justify-center text-ink transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Showcase Track */}
          {totalItems === 0 ? (
            emptySlot || null
          ) : (
            <>
              <div
                ref={viewportRef}
                onScroll={handleViewportScroll}
                className={
                  isPinnedMode
                    ? 'overflow-hidden pb-2'
                    : 'overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 -mx-4 px-4 md:mx-0 md:px-0'
                }
              >
                <div
                  ref={trackRef}
                  className="flex gap-5 items-stretch will-change-transform"
                >
                  {products.map((prod) => (
                    <div
                      key={prod.id}
                      className="showcase-card-inner shrink-0 w-[78vw] sm:w-[46vw] md:w-[320px] lg:w-[310px] xl:w-[325px] snap-start flex flex-col"
                    >
                      <ProductCard product={prod} serviceDate={serviceDate} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Indicator */}
              <div className="mt-5 flex items-center gap-4">
                <div className="flex-1 h-1.5 rounded-full bg-line/60 overflow-hidden">
                  <div
                    ref={progressFillRef}
                    className="h-full w-full bg-primary origin-left rounded-full will-change-transform"
                    style={{
                      transform: `scaleX(${Math.max(0.08, progressRatio)})`,
                    }}
                  />
                </div>
                <span className="hidden lg:inline-block text-[11px] font-semibold text-muted whitespace-nowrap">
                  {isPinnedMode ? 'Gulir untuk menjelajah menu' : 'Semua menu tampil'}
                </span>
                <span className="lg:hidden text-[11px] font-semibold text-muted whitespace-nowrap">
                  Geser ke samping
                </span>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
