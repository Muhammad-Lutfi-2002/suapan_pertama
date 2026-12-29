import { ArrowRight } from 'lucide-react';
import type { Product } from '../../../types';
import { TODAY_DATE } from '../../../data/mockData';
import { ProductCard } from '../ProductCard';
import { ButtonLink } from '../../ui/Button';
import { SectionHeading } from '../../ui/SectionHeading';

interface NewArrivalsSectionProps {
  products: Product[];
}

export function NewArrivalsSection({ products }: NewArrivalsSectionProps) {
  if (products.length === 0) return null;

  return (
    <section
      aria-labelledby="new-arrivals-heading"
      className="bg-canvas py-12 md:py-16"
    >
      <div className="container-page">
        <SectionHeading
          id="new-arrivals-heading"
          kicker="Kreasi Dapur Terbaru"
          title="Menu Terbaru"
          description="Kreasi baru yang baru saja keluar dari dapur — siap untuk jadwal hari ini maupun pre-order."
          action={
            <ButtonLink to="/menu?label=baru" variant="secondary">
              Lihat Semua
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          }
          className="mb-8"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} serviceDate={TODAY_DATE} />
          ))}
        </div>
      </div>
    </section>
  );
}
