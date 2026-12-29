import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Flame } from 'lucide-react';
import type { Product } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { TODAY_DATE } from '../../../data/mockData';
import { formatShortDateID } from '../../../utils/format';
import { FoodImage } from '../../common/FoodImage';
import { Badge, Stamp } from '../../ui/Badge';
import { ButtonLink } from '../../ui/Button';
import { Price } from '../../ui/Price';
import { gsap, prefersReducedMotion } from '../../../utils/gsapSetup';
import { cn } from '../../../lib/cn';

interface HomeHeroProps {
  todayProducts: Product[];
}

export function HomeHero({ todayProducts }: HomeHeroProps) {
  const { content, settings, getProductAvailability } = useApp();
  const rootRef = useRef<HTMLElement>(null);

  const headlineWords = content.heroHeadline.trim().split(/\s+/);
  const previewProducts = todayProducts.slice(0, 2);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-kicker', {
        y: 14,
        opacity: 0,
        duration: 0.5,
        clearProps: 'transform,opacity',
      })
        .from(
          '.hero-word',
          {
            yPercent: 112,
            clipPath: 'inset(0 0 100% 0)',
            opacity: 0,
            duration: 0.8,
            stagger: 0.055,
            clearProps: 'transform,clipPath,opacity',
          },
          '-=0.28'
        )
        .from(
          '.hero-desc',
          {
            y: 18,
            opacity: 0,
            duration: 0.6,
            clearProps: 'transform,opacity',
          },
          '-=0.45'
        )
        .from(
          '.hero-cta',
          {
            y: 14,
            opacity: 0,
            duration: 0.5,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          },
          '-=0.38'
        )
        .from(
          '.hero-meta',
          {
            y: 12,
            opacity: 0,
            duration: 0.5,
            clearProps: 'transform,opacity',
          },
          '-=0.35'
        )
        .from(
          '.hero-image-frame',
          {
            clipPath: 'inset(6% 4% 6% 4% round 28px)',
            opacity: 0,
            duration: 0.95,
            clearProps: 'clipPath,opacity',
          },
          0.12
        )
        .from(
          '.hero-image-inner',
          {
            scale: 1.08,
            duration: 1.15,
            clearProps: 'transform',
          },
          0.12
        )
        .from(
          '.hero-slate',
          {
            y: 18,
            opacity: 0,
            duration: 0.6,
            clearProps: 'transform,opacity',
          },
          '-=0.55'
        );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-labelledby="hero-heading"
      className="relative overflow-x-clip bg-canvas"
    >
      <div className="container-page pb-12 pt-8 md:pb-16 md:pt-12 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="hero-kicker flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="flex items-center gap-2 text-kicker font-bold uppercase text-terracotta">
                <span aria-hidden="true" className="h-px w-5 bg-terracotta" />
                Dapur Rumahan
              </p>
              <Badge tone={settings.isStoreOpen ? 'leaf' : 'saffron'} dot>
                {settings.isStoreOpen
                  ? `Buka hari ini · ${settings.openHour}–${settings.closeHour} WIB`
                  : 'Sedang tutup'}
              </Badge>
            </div>

            <h1
              id="hero-heading"
              className="mt-5 font-editorial text-display font-medium text-primary"
            >
              {headlineWords.map((word, idx) => {
                const isLastWord = idx === headlineWords.length - 1;
                return (
                  <span
                    key={`${word}-${idx}`}
                    className="mr-[0.22em] inline-block overflow-hidden pb-1 align-bottom"
                  >
                    <span
                      className={cn(
                        'hero-word inline-block',
                        isLastWord && 'italic text-terracotta'
                      )}
                    >
                      {word}
                    </span>
                  </span>
                );
              })}
            </h1>

            <p className="hero-desc mt-5 max-w-lg text-base leading-relaxed text-muted md:text-lg">
              {content.heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <ButtonLink to="/menu" size="lg" className="hero-cta">
                Pesan Sekarang
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink
                to="/menu-hari-ini"
                variant="link"
                className="hero-cta text-base font-semibold"
              >
                Lihat Menu Hari Ini
              </ButtonLink>
            </div>

            <div className="hero-meta mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-2">
                <Flame className="h-4 w-4 text-terracotta" aria-hidden="true" />
                Dimasak segar tiap pagi
              </span>
              <span
                aria-hidden="true"
                className="hidden h-1 w-1 rounded-full bg-line-strong sm:block"
              />
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-terracotta" aria-hidden="true" />
                Pre-order hingga {settings.preOrderMaxDays} hari
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl lg:mx-0 lg:max-w-none">
              <div className="hero-image-frame relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-tint shadow-card sm:aspect-[16/10] lg:aspect-[5/6] lg:max-h-[620px]">
                <div className="hero-image-inner h-full w-full">
                  <FoodImage
                    src={content.heroImage}
                    alt="Hidangan masakan rumahan Suapan Pertama"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute left-4 top-4">
                  <Stamp tone="saffron">Dimasak Pagi Ini</Stamp>
                </div>
              </div>

              {todayProducts.length > 0 && (
                <div className="hero-slate absolute inset-x-3 bottom-3 rounded-2xl bg-primary/95 p-4 text-white shadow-overlay backdrop-blur-sm sm:bottom-5 sm:left-auto sm:right-5 sm:w-[19rem] sm:p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-rose-soft">
                    Menu Hari Ini · {formatShortDateID(TODAY_DATE)}
                  </p>
                  <ul className="mt-3 hidden space-y-2 sm:block">
                    {previewProducts.map((product) => (
                      <li
                        key={product.id}
                        className="flex items-baseline justify-between gap-3"
                      >
                        <span className="min-w-0 truncate text-sm font-semibold">
                          {product.name}
                        </span>
                        <Price
                          amount={getProductAvailability(product.id, TODAY_DATE).effectivePrice}
                          size="sm"
                          tone="inverse"
                          className="shrink-0"
                        />
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 flex items-center justify-between gap-3 sm:mt-3 sm:border-t sm:border-white/15 sm:pt-3">
                    <span className="text-xs font-semibold tabular-nums text-white/85">
                      {todayProducts.length} hidangan tersedia
                    </span>
                    <Link
                      to="/menu-hari-ini"
                      className="inline-flex items-center gap-1 text-xs font-bold text-white underline-offset-4 hover:underline"
                    >
                      Lihat semua
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
