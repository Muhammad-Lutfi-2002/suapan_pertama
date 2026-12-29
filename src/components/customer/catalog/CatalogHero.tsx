import { CalendarDays, Flame } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { ServiceDateCard, type ServiceDateSummary } from './ServiceDateCard';

interface CatalogHeroProps {
  dates: ServiceDateSummary[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  isStoreOpen: boolean;
  openHour: string;
  closeHour: string;
  preOrderMaxDays: number;
}

export function CatalogHero({
  dates,
  selectedDate,
  onDateChange,
  isStoreOpen,
  openHour,
  closeHour,
  preOrderMaxDays,
}: CatalogHeroProps) {
  return (
    <section aria-labelledby="catalog-heading" className="bg-canvas">
      <div className="container-page pb-8 pt-8 md:pb-10 md:pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="catalog-hero-copy lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="flex items-center gap-2 text-kicker font-bold uppercase text-terracotta">
                <span aria-hidden="true" className="h-px w-5 bg-terracotta" />
                Katalog Dapur
              </p>
              <Badge tone={isStoreOpen ? 'leaf' : 'saffron'} dot>
                {isStoreOpen
                  ? `Buka · ${openHour}–${closeHour} WIB`
                  : 'Sedang tutup'}
              </Badge>
            </div>

            <h1
              id="catalog-heading"
              className="mt-4 font-editorial text-title font-medium text-primary"
            >
              Katalog Masakan <em className="italic text-terracotta">Rumahan</em>
            </h1>
            <span aria-hidden="true" className="mt-4 block h-[3px] w-9 rounded-pill bg-terracotta" />

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Pilih tanggal layanan untuk melihat sisa kuota dapur dan harga harian, lalu susun
              pesanan langsung dari daftar hidangan.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-2">
                <Flame className="h-4 w-4 text-terracotta" aria-hidden="true" />
                Dimasak segar tiap pagi
              </span>
              <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-line-strong sm:block" />
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-terracotta" aria-hidden="true" />
                Pre-order hingga {preOrderMaxDays} hari
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ServiceDateCard
              dates={dates}
              selectedDate={selectedDate}
              onSelect={onDateChange}
              isStoreOpen={isStoreOpen}
              hours={`${openHour}–${closeHour} WIB`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
