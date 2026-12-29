import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { ButtonLink } from '../../ui/Button';
import { SectionHeading } from '../../ui/SectionHeading';

export function AboutSection() {
  const { content, trackMarketplaceClick } = useApp();
  const hasMarketplace = content.goFoodActive || content.shopeeFoodActive;

  return (
    <section aria-labelledby="about-heading" className="bg-white py-12 md:py-16">
      <div className="container-page">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className={hasMarketplace ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <SectionHeading
              id="about-heading"
              kicker="Tentang Suapan Pertama"
              title={content.aboutTitle}
              description={content.aboutStory}
            />

            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {content.aboutHighlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm font-medium text-ink">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-leaf"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <ButtonLink to="/about" variant="secondary">
                Kenali Dapur Kami Lebih Dekat
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>

          {hasMarketplace && (
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-line bg-canvas p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-editorial text-xl font-semibold text-balance text-ink">
                    Lebih Nyaman Pesan Lewat Aplikasi?
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Anda juga dapat memesan melalui kanal marketplace resmi kami. Harga, promo,
                  serta pengiriman mengikuti ketentuan masing-masing platform (bukan pembayaran
                  website).
                </p>

                <div className="mt-5 space-y-2.5">
                  {content.goFoodActive && (
                    <a
                      href={content.goFoodUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => trackMarketplaceClick('GOFOOD', 'homepage')}
                      className="group flex h-14 w-full items-center justify-between rounded-xl border border-line bg-white px-4 text-sm font-bold text-ink transition-colors hover:border-terracotta hover:text-terracotta"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-terracotta-soft text-terracotta-hover">
                          <Utensils className="h-4 w-4" aria-hidden="true" />
                        </span>
                        Pesan via GoFood
                      </span>
                      <ExternalLink
                        className="h-4 w-4 text-muted transition-colors group-hover:text-terracotta"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                  {content.shopeeFoodActive && (
                    <a
                      href={content.shopeeFoodUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => trackMarketplaceClick('SHOPEEFOOD', 'homepage')}
                      className="group flex h-14 w-full items-center justify-between rounded-xl border border-line bg-white px-4 text-sm font-bold text-ink transition-colors hover:border-terracotta hover:text-terracotta"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-terracotta-soft text-terracotta-hover">
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        </span>
                        Pesan via ShopeeFood
                      </span>
                      <ExternalLink
                        className="h-4 w-4 text-muted transition-colors group-hover:text-terracotta"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>

                <p className="mt-4 text-xs leading-relaxed text-muted">
                  Tautan akan membuka aplikasi atau situs mitra di tab baru.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
