import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import { formatShortDateID } from '../../utils/format';
import { HorizontalFoodShowcase } from '../../components/customer/HorizontalFoodShowcase';
import { HomeHero } from '../../components/customer/home/HomeHero';
import { ActiveOrderCard } from '../../components/customer/ActiveOrderCard';
import { PromoStrip } from '../../components/customer/home/PromoStrip';
import { CategoryShowcase } from '../../components/customer/home/CategoryShowcase';
import { NewArrivalsSection } from '../../components/customer/home/NewArrivalsSection';
import { CateringSection } from '../../components/customer/home/CateringSection';
import { ValuesSection } from '../../components/customer/home/ValuesSection';
import { TestimonialsSection } from '../../components/customer/home/TestimonialsSection';
import { AboutSection } from '../../components/customer/home/AboutSection';
import { SegmentedTabs } from '../../components/ui/Tabs';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

type HighlightTab = 'bestseller' | 'recommended';

const HIGHLIGHT_TABS = [
  { value: 'bestseller', label: 'Best Seller' },
  { value: 'recommended', label: 'Rekomendasi' },
];

export function HomePage() {
  const { categories, products, dailyMenus, reviews, content } = useApp();
  const [highlightTab, setHighlightTab] = useState<HighlightTab>('bestseller');

  const activeCategories = categories
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const activeProducts = products.filter((p) => p.isActive && !p.isArchived);

  const todayMenuProductIds = new Set(
    dailyMenus
      .filter((d) => d.menuDate === TODAY_DATE && d.isActive)
      .map((d) => d.productId)
  );
  const todayProducts = activeProducts.filter((p) => todayMenuProductIds.has(p.id));

  const newArrivalProducts = activeProducts
    .filter((p) => p.isNew)
    .sort((a, b) => a.newSortOrder - b.newSortOrder);

  const bestSellerProducts = activeProducts.filter((p) => p.isBestSeller);
  const recommendedProducts = activeProducts.filter((p) => p.isRecommended);
  const displayedHighlight =
    highlightTab === 'bestseller' ? bestSellerProducts : recommendedProducts;

  const cateringProducts = activeProducts.filter(
    (p) => p.categoryId === 'cat-4' || p.categoryId === 'cat-5'
  );

  const testimonials = reviews.filter((r) => r.status === 'TAMPIL' && r.isTestimonial);

  return (
    <div className="overflow-x-clip bg-canvas">
      <HomeHero todayProducts={todayProducts} />

      <ActiveOrderCard />

      <PromoStrip banners={content.banners} />

      <CategoryShowcase categories={activeCategories} products={activeProducts} />

      <HorizontalFoodShowcase
        id="showcase-today-menu"
        headingId="today-menu-heading"
        kicker={`Tersedia Hari Ini · ${formatShortDateID(TODAY_DATE)}`}
        title="Menu Hari Ini"
        subtitle="Dimasak segar dengan kuota terbatas setiap harinya."
        products={todayProducts}
        serviceDate={TODAY_DATE}
        bgVariant="white"
        headerRightSlot={
          <ButtonLink to="/menu-hari-ini" variant="secondary">
            Jadwal &amp; Kuota
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        }
        emptySlot={
          <EmptyState
            title="Menu hari ini belum diterbitkan"
            description="Anda tetap dapat memesan untuk jadwal pre-order besok dan hari berikutnya."
            action={<ButtonLink to="/menu">Lihat Menu Pre-Order</ButtonLink>}
          />
        }
      />

      <NewArrivalsSection products={newArrivalProducts} />

      <HorizontalFoodShowcase
        id="showcase-best-seller"
        headingId="highlight-heading"
        kicker="Pilihan Paling Disukai"
        title="Favorit Pelanggan"
        subtitle={
          highlightTab === 'bestseller'
            ? 'Menu yang paling sering dipesan berulang oleh keluarga.'
            : 'Pilihan sajian spesial yang direkomendasikan tim dapur kami.'
        }
        products={displayedHighlight}
        serviceDate={TODAY_DATE}
        bgVariant="white"
        headerRightSlot={
          <SegmentedTabs
            ariaLabel="Pilih daftar sorotan menu"
            items={HIGHLIGHT_TABS}
            value={highlightTab}
            onChange={(value) => setHighlightTab(value as HighlightTab)}
          />
        }
        emptySlot={
          <EmptyState
            title="Belum ada pilihan untuk ditampilkan"
            description="Tim dapur sedang menyiapkan pilihan terbaik untuk Anda."
            action={<ButtonLink to="/menu">Jelajahi Semua Menu</ButtonLink>}
          />
        }
      />

      <CateringSection packages={cateringProducts} />

      <ValuesSection />

      <TestimonialsSection testimonials={testimonials} />

      <AboutSection />
    </div>
  );
}
