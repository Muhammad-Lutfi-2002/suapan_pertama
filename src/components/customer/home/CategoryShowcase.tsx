import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cookie,
  CupSoda,
  Flame,
  Leaf,
  Package,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import type { Category, Product } from '../../../types';
import { IMG_HERO } from '../../../data/mockData';
import { FoodImage } from '../../common/FoodImage';
import { ButtonLink } from '../../ui/Button';
import { SectionHeading } from '../../ui/SectionHeading';

const CATEGORY_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  UtensilsCrossed,
  Flame,
  Leaf,
  Package,
  Users,
  Cookie,
  CupSoda,
};

interface CategoryShowcaseProps {
  categories: Category[];
  products: Product[];
}

export function CategoryShowcase({ categories, products }: CategoryShowcaseProps) {
  if (categories.length === 0) return null;

  return (
    <section
      aria-labelledby="category-heading"
      className="overflow-x-clip bg-canvas py-12 md:py-16"
    >
      <div className="container-page">
        <SectionHeading
          id="category-heading"
          kicker="Jelajahi Dapur"
          title="Kategori Hidangan"
          description="Temukan masakan rumahan sesuai selera dan kebutuhan keluarga."
          action={
            <ButtonLink to="/menu" variant="secondary">
              Semua Menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          }
          className="mb-8"
        />

        <div className="no-scrollbar -mx-4 flex snap-x snap-proximity gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-7">
          {categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.icon] || UtensilsCrossed;
            const categoryProducts = products.filter((p) => p.categoryId === category.id);
            const coverImage = categoryProducts[0]?.image || IMG_HERO;

            return (
              <Link
                key={category.id}
                to={`/menu?kategori=${category.slug}`}
                className="group relative block aspect-[4/5] w-[44vw] max-w-[180px] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-tint shadow-card transition-[transform,box-shadow,border-color] duration-200 ease-out-soft hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift md:w-auto md:max-w-none"
              >
                <FoodImage
                  src={coverImage}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-ink/5"
                />
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-3.5 md:p-3 lg:p-3.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-editorial text-lg font-semibold leading-[1.1] text-white">
                    {category.name}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-white/80">
                    {categoryProducts.length} menu
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
