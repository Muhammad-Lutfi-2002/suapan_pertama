import { ArrowRight } from 'lucide-react';
import type { PromoBanner } from '../../../types';
import { ButtonLink } from '../../ui/Button';
import { Stamp, type StampTone } from '../../ui/Badge';

const STAMP_TONES: StampTone[] = ['terracotta', 'primary'];

interface PromoStripProps {
  banners: PromoBanner[];
}

export function PromoStrip({ banners }: PromoStripProps) {
  const active = banners
    .filter((banner) => banner.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 2);

  if (active.length === 0) return null;

  return (
    <section aria-labelledby="promo-strip-heading" className="border-y border-line bg-white">
      <div className="container-page">
        <h2 id="promo-strip-heading" className="sr-only">
          Promo dan kabar dapur
        </h2>
        <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
          {active.map((banner, idx) => (
            <article
              key={banner.id}
              className="flex flex-col items-start gap-2 py-6 md:px-8 md:py-7 md:first:pl-0 md:last:pr-0"
            >
              <Stamp tone={STAMP_TONES[idx % STAMP_TONES.length]}>{banner.badgeText}</Stamp>
              <h3 className="mt-1 font-editorial text-xl font-semibold text-balance text-ink md:text-2xl">
                {banner.title}
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-muted">{banner.subtitle}</p>
              <ButtonLink
                to={banner.ctaLink}
                variant="link"
                className="mt-1 text-sm font-bold"
              >
                {banner.ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
