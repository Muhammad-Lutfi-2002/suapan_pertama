import { CalendarDays } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { cn } from '../../../lib/cn';

export interface ServiceDateSummary {
  date: string;
  relativeLabel: string;
  relativeLabelLower: string;
  fullLabel: string;
  availableMenus: number;
  remainingPortions: number;
}

interface ServiceDateCardProps {
  dates: ServiceDateSummary[];
  selectedDate: string;
  onSelect: (date: string) => void;
  isStoreOpen: boolean;
  hours: string;
}

export function ServiceDateCard({
  dates,
  selectedDate,
  onSelect,
  isStoreOpen,
  hours,
}: ServiceDateCardProps) {
  const selected = dates.find((d) => d.date === selectedDate) ?? dates[0];
  if (!selected) return null;

  return (
    <aside
      aria-labelledby="service-date-title"
      className="catalog-date-card relative rounded-3xl border border-line bg-white p-5 shadow-card md:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
          >
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <p
              id="service-date-title"
              className="text-kicker font-bold uppercase text-terracotta"
            >
              Jadwal Layanan
            </p>
            <p className="mt-0.5 text-sm font-semibold text-ink">Pilih tanggal dari dapur</p>
          </div>
        </div>
        <Badge tone={isStoreOpen ? 'leaf' : 'saffron'} dot>
          {isStoreOpen ? 'Dapur buka' : 'Dapur tutup'}
        </Badge>
      </div>

      <div role="group" aria-label="Pilih tanggal layanan" className="mt-4 space-y-2">
        {dates.map((option) => {
          const active = option.date === selectedDate;
          const soldOut = option.availableMenus === 0;
          return (
            <button
              key={option.date}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(option.date)}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-[background-color,border-color,color,box-shadow] duration-200 ease-out-soft',
                active
                  ? 'border-primary bg-primary text-white shadow-cta'
                  : 'border-line bg-canvas/40 text-ink hover:border-primary/60 hover:bg-canvas'
              )}
            >
              <span className="min-w-0">
                <span className="block text-sm font-bold">{option.relativeLabel}</span>
                <span
                  className={cn(
                    'mt-0.5 block text-xs font-medium tabular-nums',
                    active ? 'text-white/80' : 'text-muted'
                  )}
                >
                  {option.fullLabel}
                </span>
              </span>
              <span
                className={cn(
                  'shrink-0 rounded-pill px-2.5 py-1 text-[11px] font-bold tabular-nums',
                  active
                    ? 'bg-white/15 text-white'
                    : soldOut
                      ? 'bg-brick-soft text-brick'
                      : 'bg-tint text-ink'
                )}
              >
                {soldOut ? 'Habis' : `${option.availableMenus} menu`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Nota dapur: garis sobek dengan dua lubang perforasi di tepi kartu. */}
      <div className="relative mt-5 border-t border-dashed border-line-strong pt-4">
        <span
          aria-hidden="true"
          className="absolute -left-[30px] -top-2.5 h-5 w-5 rounded-full border border-line bg-canvas md:-left-[34px]"
        />
        <span
          aria-hidden="true"
          className="absolute -right-[30px] -top-2.5 h-5 w-5 rounded-full border border-line bg-canvas md:-right-[34px]"
        />
        <p className="text-sm font-semibold text-ink">
          {selected.availableMenus > 0
            ? `${selected.availableMenus} hidangan tersedia ${selected.relativeLabelLower}`
            : `Belum ada hidangan tersedia ${selected.relativeLabelLower}`}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          {selected.availableMenus > 0
            ? `Tersisa ${selected.remainingPortions} porsi untuk ${selected.fullLabel}. Kuota berkurang otomatis saat pesanan masuk.`
            : `Coba pilih tanggal lain untuk melihat jadwal dapur. Dapur buka ${hours}.`}
        </p>
      </div>
    </aside>
  );
}
