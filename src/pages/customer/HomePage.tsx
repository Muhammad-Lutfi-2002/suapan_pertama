import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Star,
  ExternalLink,
  CheckCircle2,
  UtensilsCrossed,
  Flame,
  Leaf,
  Package,
  Users,
  Cookie,
  CupSoda,
  Heart,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import { formatRupiah, formatShortDateID } from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { ProductCard } from '../../components/customer/ProductCard';
import { HorizontalFoodShowcase } from '../../components/customer/HorizontalFoodShowcase';
import {
  PinkFloralOrnament,
  PinkLeafArcOrnament,
} from '../../components/common/PinkOrnaments';
import {
  gsap,
  prefersReducedMotion,
  scheduleScrollTriggerRefresh,
  ScrollTrigger,
} from '../../utils/gsapSetup';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  UtensilsCrossed,
  Flame,
  Leaf,
  Package,
  Users,
  Cookie,
  CupSoda,
};

export function HomePage() {
  const {
    categories,
    products,
    dailyMenus,
    reviews,
    content,
    settings,
    trackMarketplaceClick,
  } = useApp();

  const rootRef = useRef<HTMLDivElement>(null);
  const [highlightTab, setHighlightTab] = useState<'bestseller' | 'recommended'>('bestseller');

  const activeCategories = categories
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const activeProducts = products.filter((p) => p.isActive && !p.isArchived);

  // Today's Menu items
  const todayMenuProductIds = new Set(
    dailyMenus.filter((d) => d.menuDate === TODAY_DATE && d.isActive).map((d) => d.productId)
  );
  const todayProducts = activeProducts.filter((p) => todayMenuProductIds.has(p.id));

  // New Arrivals
  const newArrivalProducts = activeProducts
    .filter((p) => p.isNew)
    .sort((a, b) => a.newSortOrder - b.newSortOrder);

  // Best Sellers & Recommended
  const bestSellerProducts = activeProducts.filter((p) => p.isBestSeller);
  const recommendedProducts = activeProducts.filter((p) => p.isRecommended);
  const displayedHighlight =
    highlightTab === 'bestseller' ? bestSellerProducts : recommendedProducts;

  // Catering & Family Packages (Nasi Box + Paket Keluarga)
  const cateringProducts = activeProducts.filter(
    (p) => p.categoryId === 'cat-4' || p.categoryId === 'cat-5'
  );

  // Testimonials
  const testimonials = reviews.filter((r) => r.status === 'TAMPIL' && r.isTestimonial);

  const headlineWords = content.heroHeadline.trim().split(/\s+/);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. Hero Entrance Timeline (Text reveal, stagger, clip-path & image scale/fade)
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      heroTl
        .from('.hero-kicker', {
          y: 16,
          opacity: 0,
          duration: 0.55,
          clearProps: 'transform,opacity',
        })
        .from(
          '.hero-word',
          {
            yPercent: 112,
            clipPath: 'inset(0 0 100% 0)',
            opacity: 0,
            duration: 0.85,
            stagger: 0.055,
            clearProps: 'transform,clipPath,opacity',
          },
          '-=0.3'
        )
        .from(
          '.hero-desc',
          {
            y: 20,
            opacity: 0,
            duration: 0.65,
            clearProps: 'transform,opacity',
          },
          '-=0.45'
        )
        .from(
          '.hero-cta',
          {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          },
          '-=0.4'
        )
        .from(
          '.hero-stat',
          {
            y: 14,
            opacity: 0,
            duration: 0.5,
            stagger: 0.07,
            clearProps: 'transform,opacity',
          },
          '-=0.35'
        )
        .from(
          '.hero-image-frame',
          {
            clipPath: 'inset(7% 4% 7% 4% round 16px)',
            opacity: 0,
            duration: 1.0,
            clearProps: 'clipPath,opacity',
          },
          0.12
        )
        .from(
          '.hero-image-inner',
          {
            scale: 1.12,
            duration: 1.2,
            clearProps: 'transform',
          },
          0.12
        );

      // Smooth Hero -> Next Section transition & Hero Food Image Parallax
      gsap.to('.hero-image-inner', {
        yPercent: 9,
        scale: 1.05,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      gsap.to('.hero-transition-inner', {
        y: -18,
        scale: 0.985,
        opacity: 0.88,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'center top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });

      // 2. Parallax Pink Ornaments & Food Accent Photos
      gsap.utils.toArray<HTMLElement>('[data-parallax-speed]').forEach((el) => {
        const speed = Number(el.dataset.parallaxSpeed || 0);
        if (!speed) return;
        gsap.to(el, {
          y: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('[data-image-parallax]').forEach((imgWrap) => {
        gsap.fromTo(
          imgWrap,
          { yPercent: -5, scale: 1.07 },
          {
            yPercent: 5,
            scale: 1.07,
            ease: 'none',
            scrollTrigger: {
              trigger: imgWrap.closest('section') || imgWrap,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
            },
          }
        );
      });

      // 3. Stagger Reveal Animations & Smooth Inter-Section Transitions
      // Promotional Banners
      if (root.querySelector('.promo-card')) {
        gsap.from('.promo-card', {
          y: 26,
          opacity: 0,
          clipPath: 'inset(0 0 14% 0 round 16px)',
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '.promo-section',
            start: 'top 85%',
            once: true,
          },
        });
      }

      // Categories
      gsap.from('.category-heading', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.category-section',
          start: 'top 85%',
          once: true,
        },
      });

      gsap.from('.category-tile', {
        y: 22,
        opacity: 0,
        scale: 0.96,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.category-grid',
          start: 'top 86%',
          once: true,
        },
      });

      // New Arrivals
      if (root.querySelector('.new-arrivals-section')) {
        gsap.from('.new-arrival-heading', {
          y: 20,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.new-arrivals-section',
            start: 'top 85%',
            once: true,
          },
        });

        gsap.from('.new-arrival-card', {
          y: 28,
          opacity: 0,
          clipPath: 'inset(0 0 10% 0 round 16px)',
          duration: 0.7,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '.new-arrival-grid',
            start: 'top 85%',
            once: true,
          },
        });
      }

      // Catering Packages Transition & Stagger Reveal
      if (root.querySelector('.catering-section')) {
        const catTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.catering-section',
            start: 'top 82%',
            once: true,
          },
        });

        catTl
          .from('.catering-media-frame', {
            clipPath: 'inset(8% 6% 8% 6% round 16px)',
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'clipPath,opacity',
          })
          .from(
            '.catering-copy-item',
            {
              y: 20,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.55'
          )
          .from(
            '.catering-package-card',
            {
              y: 22,
              opacity: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.4'
          );
      }

      // Brand Values Stagger
      gsap.from('.brand-value-card', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.brand-value-grid',
          start: 'top 85%',
          once: true,
        },
      });

      // Testimonials Stagger
      if (root.querySelector('.testimonial-card')) {
        gsap.from('.testimonial-heading', {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.testimonial-section',
            start: 'top 85%',
            once: true,
          },
        });

        gsap.from('.testimonial-card', {
          y: 26,
          opacity: 0,
          duration: 0.68,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.testimonial-grid',
            start: 'top 86%',
            once: true,
          },
        });
      }

      // About Us & Marketplace Stagger
      gsap.from('.about-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.about-section',
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('.marketplace-box', {
        x: 24,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.about-section',
          start: 'top 82%',
          once: true,
        },
      });

      // Smooth Section Settling Transition (subtle scale & opacity reveal on section entry)
      gsap.utils.toArray<HTMLElement>('[data-section-settle]').forEach((sec) => {
        gsap.fromTo(
          sec,
          { scale: 0.985, opacity: 0.9 },
          {
            scale: 1,
            opacity: 1,
            ease: 'none',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: sec,
              start: 'top 95%',
              end: 'top 55%',
              scrub: 0.6,
            },
          }
        );
      });
    }, rootRef);

    const cancelRefresh = scheduleScrollTriggerRefresh(180);
    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize);

    return () => {
      cancelRefresh();
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="divide-y divide-line/60 overflow-x-clip">
      {/* 1. Hero Section — Text Reveal + Stagger + Clip-Path + Food Parallax */}
      <section className="hero-section relative bg-canvas py-10 md:py-16 overflow-x-clip">
        {/* Parallax Pink Ornaments */}
        <PinkFloralOrnament
          className="hidden md:block absolute -top-10 -left-14 w-52 h-52 opacity-70"
          speed={-34}
        />
        <PinkLeafArcOrnament
          className="hidden lg:block absolute bottom-2 right-6 w-48 h-48 opacity-65"
          speed={30}
        />

        <div className="hero-transition-inner max-w-[1280px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 lg:items-end relative z-10">
          <div className="order-2 lg:order-1 lg:col-span-6 lg:row-start-1 relative z-10 pt-6 lg:pb-10">
            <h1 className="font-editorial text-[40px] sm:text-6xl lg:text-7xl font-medium text-primary leading-[1.04]">
              {headlineWords.map((word, idx) => (
                <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.22em] pb-1">
                  <span className="hero-word inline-block">{word}</span>
                </span>
              ))}
            </h1>
            <p className="hero-desc mt-5 text-lg text-muted leading-relaxed max-w-md">
              {content.heroDescription}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link to="/menu" className="hero-cta min-h-12 px-7 rounded-md bg-primary hover:bg-primary-hover text-white font-semibold inline-flex items-center gap-2 transition-colors">
                <span>Pesan Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/menu-hari-ini" className="hero-cta min-h-12 inline-flex items-center font-semibold text-ink underline decoration-terracotta decoration-2 underline-offset-8">
                Lihat Menu Hari Ini
              </Link>
            </div>
            <p className="hero-kicker hero-stat mt-8 flex items-center gap-2 text-sm text-muted">
              <Clock className="w-4 h-4 text-terracotta" />
              {settings.isStoreOpen ? 'Dapur buka hari ini' : 'Sedang tutup'}, {settings.openHour} – {settings.closeHour} WIB
            </p>
          </div>

          <div className="order-1 lg:order-2 lg:col-start-6 lg:col-span-7 lg:row-start-1">
            <div className="hero-image-frame aspect-[4/5] sm:aspect-[4/3] lg:aspect-[5/6] max-h-[680px] w-full overflow-hidden bg-tint ">
              <div className="hero-image-inner w-full h-full">
                <FoodImage
                  src={content.heroImage}
                  alt="Hidangan Masakan Rumahan Suapan Pertama"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Promotional Banners */}
      {content.banners.some((b) => b.isActive) && (
        <section data-section-settle className="promo-section bg-white py-8">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {content.banners
              .filter((b) => b.isActive)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((banner, idx) => (
                <div
                  key={banner.id}
                  className={`promo-card rounded-2xl p-6 border border-line flex flex-col justify-between gap-4 ${
                    idx % 2 === 0 ? 'bg-tint-soft' : 'bg-canvas'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-primary">
                      {banner.badgeText}
                    </span>
                    <h2 className="section-title font-editorial text-xl font-bold text-ink mt-1">
                      {banner.title}
                    </h2>
                    <p className="text-sm text-muted mt-1.5 leading-relaxed">
                      {banner.subtitle}
                    </p>
                  </div>
                  <div>
                    <Link
                      to={banner.ctaLink}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-hover"
                    >
                      <span>{banner.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* 3. Category Section */}
      <section data-section-settle className="category-section relative bg-canvas py-12 overflow-x-clip">
        <PinkFloralOrnament
          className="hidden md:block absolute -bottom-10 -right-10 w-44 h-44 opacity-50"
          speed={26}
        />

        <div className="max-w-[1200px] mx-auto px-4 md:px-6 relative z-10">
          <div className="category-heading flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="section-title font-editorial text-2xl md:text-3xl font-bold text-ink">
                Kategori Hidangan
              </h2>
              <p className="text-sm text-muted mt-1">
                Temukan menu rumahan sesuai selera dan kebutuhan keluarga
              </p>
            </div>
            <Link
              to="/menu"
              className="text-sm font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Semua Menu
            </Link>
          </div>

          <div className="category-grid grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {activeCategories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.icon] || UtensilsCrossed;
              return (
                <Link
                  key={cat.id}
                  to={`/menu?kategori=${cat.slug}`}
                  className="category-tile bg-white rounded-2xl border border-line p-4 flex flex-col items-center text-center hover:border-primary hover:bg-tint-soft/60 transition-colors group"
                >
                  <div className="w-11 h-11 rounded-full bg-tint text-primary flex items-center justify-center mb-2.5 group-hover:bg-primary group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-ink leading-snug">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Today's Menu — Pinned Horizontal Food Showcase (Desktop Pin + Mobile Carousel) */}
      <HorizontalFoodShowcase
        id="showcase-today-menu"
        kicker={`Tersedia Hari Ini · ${formatShortDateID(TODAY_DATE)}`}
        title="Menu Hari Ini"
        subtitle="Dimasak segar dengan kuota terbatas setiap harinya."
        products={todayProducts}
        serviceDate={TODAY_DATE}
        bgVariant="white"
        showOrnament
        headerRightSlot={
          <Link
            to="/menu-hari-ini"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline whitespace-nowrap shrink-0 mr-2"
          >
            <span>Lihat Jadwal &amp; Kuota</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
        emptySlot={
          <div className="rounded-2xl border border-line bg-canvas p-8 text-center">
            <p className="text-base font-semibold text-ink">
              Menu hari ini belum diterbitkan atau sudah tutup.
            </p>
            <p className="text-sm text-muted mt-1 mb-4">
              Anda tetap dapat memesan untuk jadwal pre-order besok dan hari berikutnya.
            </p>
            <Link
              to="/menu"
              className="inline-flex px-5 py-2.5 rounded-md bg-primary text-white text-sm font-semibold"
            >
              Lihat Menu Pre-Order
            </Link>
          </div>
        }
      />

      {/* 5. New Arrivals */}
      {newArrivalProducts.length > 0 && (
        <section data-section-settle className="new-arrivals-section bg-canvas py-12 md:py-14">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6">
            <div className="new-arrival-heading flex items-end justify-between gap-4 mb-7">
              <div>
                <span className="text-xs font-semibold text-primary">
                  Kreasi Dapur Terbaru
                </span>
                <h2 className="section-title font-editorial text-2xl md:text-3xl font-bold text-ink mt-1">
                  Menu Terbaru
                </h2>
              </div>
              <Link
                to="/menu?label=baru"
                className="text-sm font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                Lihat Semua
              </Link>
            </div>

            <div className="new-arrival-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newArrivalProducts.slice(0, 4).map((prod) => (
                <div key={prod.id} className="new-arrival-card space-y-1.5">
                  <ProductCard product={prod} serviceDate={TODAY_DATE} />
                  <p className="text-[11px] text-muted px-1">
                    Ditambahkan {formatShortDateID(prod.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Best Seller & Recommended — Pinned Horizontal Food Showcase */}
      <HorizontalFoodShowcase
        id="showcase-best-seller"
        kicker="Pilihan Paling Disukai"
        title={highlightTab === 'bestseller' ? 'Favorit Pelanggan' : 'Rekomendasi Dapur'}
        subtitle={
          highlightTab === 'bestseller'
            ? 'Menu yang paling sering dipesan berulang oleh keluarga.'
            : 'Pilihan sajian spesial yang direkomendasikan tim dapur kami.'
        }
        products={displayedHighlight}
        serviceDate={TODAY_DATE}
        bgVariant="white"
        headerRightSlot={
          <div className="inline-flex p-1 rounded-full bg-canvas border border-line">
            <button
              type="button"
              onClick={() => setHighlightTab('bestseller')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                highlightTab === 'bestseller'
                  ? 'bg-primary text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Best Seller
            </button>
            <button
              type="button"
              onClick={() => setHighlightTab('recommended')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                highlightTab === 'recommended'
                  ? 'bg-primary text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Rekomendasi
            </button>
          </div>
        }
      />

      {/* 7. Catering Packages & Family Bundles (Smooth transition Menu -> Catering) */}
      {cateringProducts.length > 0 && (
        <section
          data-section-settle
          className="catering-section relative bg-tint-soft/65 py-12 md:py-16 overflow-x-clip"
        >
          <PinkLeafArcOrnament
            className="hidden md:block absolute -top-8 -left-10 w-52 h-52 opacity-70"
            speed={-32}
          />
          <PinkFloralOrnament
            className="hidden lg:block absolute bottom-4 right-6 w-44 h-44 opacity-55"
            speed={28}
          />

          <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-5">
              <div className="catering-media-frame aspect-[4/3] rounded-2xl overflow-hidden border border-line bg-white shadow-[0_8px_28px_rgba(74,50,40,0.08)]">
                <div data-image-parallax className="w-full h-full will-change-transform">
                  <FoodImage
                    src="/src/assets/images/nasi_box_catering_1795872594062.jpg"
                    alt="Paket Nasi Box dan Katering Rumahan Suapan Pertama"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <span className="catering-copy-item inline-block text-xs font-bold text-primary">
                  Paket Katering &amp; Acara Keluarga
                </span>
                <h2
                  className="catering-copy-item font-editorial text-2xl md:text-3xl font-bold text-ink"
                  style={{ textWrap: 'balance' }}
                >
                  Nasi Box Rapi &amp; Paket Keluarga Hangat untuk Setiap Momen
                </h2>
                <p className="catering-copy-item text-sm md:text-base text-muted leading-relaxed">
                  Cocok untuk rapat kantor, pengajian, arisan, hingga makan malam bersama di rumah. Tersedia penjadwalan hingga H+7 agar hidangan tiba hangat tepat waktu.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cateringProducts.slice(0, 2).map((pkg) => (
                  <Link
                    key={pkg.id}
                    to={`/menu/${pkg.id}`}
                    className="catering-package-card bg-white rounded-2xl border border-line p-4 hover:border-primary transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-primary">{pkg.portionInfo}</p>
                      <h3 className="text-sm font-bold text-ink mt-0.5">{pkg.name}</h3>
                      <p className="text-xs text-muted mt-1 line-clamp-2">{pkg.shortDesc}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-line/60">
                      <span className="text-sm font-extrabold text-ink tabular-nums">
                        {formatRupiah(pkg.promoPrice || pkg.basePrice)}
                      </span>
                      <span className="text-xs font-bold text-primary inline-flex items-center gap-1">
                        Pesan <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="catering-copy-item flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/menu?kategori=nasi-box"
                  className="px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Jelajahi Paket Katering</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/contact"
                  className="px-5 py-2.5 rounded-md bg-white border border-line hover:border-primary text-xs font-bold text-ink transition-colors whitespace-nowrap shrink-0"
                >
                  Konsultasi Pesanan Besar
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Brand Value & Testimonials */}
      <section data-section-settle className="testimonial-section bg-canvas py-12 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-12">
          {/* Brand Value Pillars */}
          <div className="brand-value-grid grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="brand-value-card bg-white rounded-2xl border border-line p-6 space-y-2">
              <div className="w-10 h-10 rounded-full bg-tint text-primary flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-ink">Bumbu Ulek Segar Tiap Pagi</h3>
              <p className="text-xs text-muted leading-relaxed">
                Diracik langsung dari rempah alami pilihan keluarga tanpa bahan pengawet maupun penyedap berlebih.
              </p>
            </div>
            <div className="brand-value-card bg-white rounded-2xl border border-line p-6 space-y-2">
              <div className="w-10 h-10 rounded-full bg-tint text-primary flex items-center justify-center">
                <Utensils className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-ink">Kuota Terbatas demi Rasa</h3>
              <p className="text-xs text-muted leading-relaxed">
                Jumlah porsi harian dijaga agar setiap masakan matang merata, higienis, dan terasa seperti buatan rumah.
              </p>
            </div>
            <div className="brand-value-card bg-white rounded-2xl border border-line p-6 space-y-2">
              <div className="w-10 h-10 rounded-full bg-tint text-primary flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-ink">Pengiriman Sesuai Slot Waktu</h3>
              <p className="text-xs text-muted leading-relaxed">
                Pilih slot makan siang, sore, atau malam sehingga makanan tiba tepat ketika keluarga siap menyantap.
              </p>
            </div>
          </div>

          {testimonials.length > 0 && (
            <div>
              <div className="testimonial-heading text-center max-w-xl mx-auto mb-8">
                <h2 className="section-title font-editorial text-2xl md:text-3xl font-bold text-ink">
                  Cerita Hangat Pelanggan
                </h2>
                <p className="text-sm text-muted mt-1.5">
                  Ulasan asli dari pelanggan yang telah memesan hidangan rumahan Suapan Pertama.
                </p>
              </div>

              <div className="testimonial-grid grid grid-cols-1 md:grid-cols-3 gap-5">
                {testimonials.slice(0, 3).map((rev) => (
                  <div
                    key={rev.id}
                    className="testimonial-card bg-white rounded-2xl border border-line p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-1 mb-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rev.rating
                                ? 'fill-[#D9A441] text-[#D9A441]'
                                : 'text-line'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-ink leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-line/70">
                      <p className="text-sm font-bold text-ink">{rev.customerName}</p>
                      <p className="text-xs text-muted">Menu: {rev.productName}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 9. About Us & Marketplace Channels */}
      <section data-section-settle className="about-section relative bg-white py-12 md:py-16 overflow-x-clip">
        <PinkFloralOrnament
          className="hidden lg:block absolute -top-10 right-6 w-48 h-48 opacity-45"
          speed={-28}
        />

        <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <span className="about-stagger inline-block text-xs font-bold text-primary">
              Tentang Suapan Pertama
            </span>
            <h2 className="about-stagger font-editorial text-2xl md:text-3xl font-bold text-ink">
              {content.aboutTitle}
            </h2>
            <p className="about-stagger text-sm md:text-base text-muted leading-relaxed">
              {content.aboutStory}
            </p>
            <ul className="about-stagger grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {content.aboutHighlights.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-ink font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#4F6B45] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="about-stagger pt-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
              >
                <span>Kenali Dapur Kami Lebih Dekat</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="marketplace-box lg:col-span-5 bg-canvas rounded-2xl border border-line p-6 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-ink">
              Lebih Nyaman Pesan Lewat Aplikasi?
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Anda juga dapat memesan melalui kanal marketplace resmi kami. Harga, promo, serta pengiriman mengikuti ketentuan masing-masing platform (bukan pembayaran website).
            </p>
            <div className="space-y-2.5 pt-1">
              {content.goFoodActive && (
                <a
                  href={content.goFoodUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMarketplaceClick('GOFOOD', 'homepage')}
                  className="w-full flex items-center justify-between px-5 py-3 rounded-xl bg-white border border-line hover:border-primary text-sm font-bold text-ink transition-colors"
                >
                  <span>Pesan via GoFood</span>
                  <ExternalLink className="w-4 h-4 text-primary" />
                </a>
              )}
              {content.shopeeFoodActive && (
                <a
                  href={content.shopeeFoodUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMarketplaceClick('SHOPEEFOOD', 'homepage')}
                  className="w-full flex items-center justify-between px-5 py-3 rounded-xl bg-white border border-line hover:border-primary text-sm font-bold text-ink transition-colors"
                >
                  <span>Pesan via ShopeeFood</span>
                  <ExternalLink className="w-4 h-4 text-primary" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
