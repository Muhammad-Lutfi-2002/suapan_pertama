import { useLayoutEffect, useRef, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DAY3_DATE, TODAY_DATE, TOMORROW_DATE } from '../../data/mockData';
import { formatDateID, formatShortDateID } from '../../utils/format';
import { ProductCard } from '../../components/customer/ProductCard';
import { gsap, prefersReducedMotion } from '../../utils/gsapSetup';

const DATES = [TODAY_DATE, TOMORROW_DATE, DAY3_DATE];

export function TodayMenuPage() {
  const { dailyMenus, products, getProductAvailability } = useApp();
  const [selectedDate, setSelectedDate] = useState(TODAY_DATE);
  const rootRef = useRef<HTMLDivElement>(null);

  const scheduledEntries = dailyMenus
    .filter((dm) => dm.menuDate === selectedDate && dm.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const scheduledProducts = scheduledEntries
    .map((entry) => ({
      entry,
      product: products.find((p) => p.id === entry.productId && p.isActive && !p.isArchived),
    }))
    .filter((x) => Boolean(x.product));

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.today-header-box', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const cards = root.querySelectorAll('.today-menu-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [selectedDate]);

  return (
    <div ref={rootRef} className="bg-canvas min-h-screen py-8 md:py-12">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-6">
        <div className="today-header-box bg-white rounded-2xl border border-line p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-primary">
              Jadwal Dapur Harian
            </span>
            <h1 className="page-title mt-1">
              Menu Hari Ini &amp; Pre-Order
            </h1>
            <p className="text-sm text-muted mt-1.5 max-w-xl">
              Setiap tanggal memiliki kuota masak tersendiri agar masakan tiba hangat dan segar. Pilih tanggal untuk melihat sisa porsi yang tersedia.
            </p>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
            {DATES.map((d, idx) => (
              <button
                key={d}
                type="button"
                aria-pressed={selectedDate === d}
                onClick={() => setSelectedDate(d)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-bold transition-colors active:scale-[0.97] ${
                  selectedDate === d
                    ? 'bg-primary text-white'
                    : 'border border-line bg-canvas text-ink hover:border-primary'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {idx === 0 ? 'Hari Ini' : idx === 1 ? 'Besok' : 'Lusa'} · {formatShortDateID(d)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-muted">
          <span className="font-semibold text-ink">{formatDateID(selectedDate)}</span>
          <span className="inline-flex items-center gap-1.5 text-xs">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>{scheduledProducts.length} menu terjadwal</span>
          </span>
        </div>

        {scheduledProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-12 text-center">
            <p className="text-base font-bold text-ink">
              Belum ada menu yang diterbitkan untuk tanggal ini.
            </p>
            <p className="text-sm text-muted mt-1">
              Silakan pilih tanggal lain atau cek kembali nanti.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {scheduledProducts.map(({ entry, product }) => {
              if (!product) return null;
              const avail = getProductAvailability(product.id, selectedDate);
              return (
                <div key={entry.id} className="today-menu-card space-y-1.5">
                  <ProductCard product={product} serviceDate={selectedDate} />
                  <div className="flex items-center justify-between text-[11px] text-muted px-1 tabular-nums">
                    <span>Jam pesan: {entry.openTime}–{entry.closeTime}</span>
                    <span>
                      Kuota: {avail.available}/{avail.quotaTotal}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
