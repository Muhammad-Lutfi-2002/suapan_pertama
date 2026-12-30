import { Clock } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { IMG_HERO } from '../../../data/mockData';
import { BrandMark } from '../../common/BrandLogo';
import { cn } from '../../../lib/cn';

const HEADLINE = (
  <>
    Dapur tertata, setiap suapan{' '}
    <em className="font-medium italic text-terracotta-soft">tepat waktu</em>.
  </>
);

function BrandWordmark() {
  return (
    <span className="flex flex-col font-sans text-[11px] font-semibold uppercase leading-none tracking-[0.22em] text-white">
      <span>Suapan</span>
      <span className="mt-[0.32em]">Pertama</span>
    </span>
  );
}

// Panel merek di sisi kiri layar desktop: fotografi masakan rumahan dengan
// tirai burgundy, lalu pesan merek editorial di atasnya.
export function LoginBrandPanel() {
  const { content, settings } = useApp();

  return (
    <aside className="relative hidden shrink-0 flex-col justify-between overflow-hidden bg-primary p-10 text-white lg:flex lg:w-[46%] xl:w-[50%] xl:p-14">
      <img
        src={IMG_HERO}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover object-[52%_60%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-primary/62 mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-primary via-primary/45 to-primary/10"
      />

      <div className="relative flex animate-fade-up items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-canvas shadow-sm">
          <BrandMark className="h-8 w-8" />
        </span>
        <span className="flex flex-col leading-none">
          <BrandWordmark />
          <span className="mt-1.5 text-xs text-white/70">
            Dapur rumahan · Kota Depok
          </span>
        </span>
      </div>

      <div
        className="relative max-w-lg animate-fade-up py-10"
        style={{ animationDelay: '80ms' }}
      >
        <p className="font-editorial text-[2.5rem] font-medium leading-[1.06] tracking-[-0.015em] text-balance xl:text-[3.1rem]">
          {HEADLINE}
        </p>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/80">
          Dari pre-order pagi sampai rantang terakhir diantar — catatan menu,
          stok, pesanan, dan pengiriman ada di satu tempat.
        </p>
      </div>

      <div
        className="relative flex animate-fade-up flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-xs text-white/75"
        style={{ animationDelay: '160ms' }}
      >
        <span className="inline-flex items-center gap-2">
          <Clock className="h-4 w-4 text-rose-soft" aria-hidden="true" />
          {content.operationalHoursText}
        </span>
        <span className="inline-flex items-center gap-2 font-semibold text-white/90">
          <span
            aria-hidden="true"
            className={cn(
              'h-2 w-2 rounded-full',
              settings.isStoreOpen ? 'bg-leaf-soft' : 'bg-rose'
            )}
          />
          {settings.isStoreOpen
            ? `Dapur buka · ${settings.openHour}–${settings.closeHour} WIB`
            : 'Dapur sedang tutup'}
        </span>
      </div>
    </aside>
  );
}

// Versi ringkas untuk ponsel: pita merek di atas formulir agar identitas merek
// tetap hadir tanpa memakan layar.
export function LoginMobileBanner() {
  return (
    <div className="relative overflow-hidden bg-primary text-white lg:hidden">
      <img
        src={IMG_HERO}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover object-[58%_58%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-primary/62 mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-primary via-primary/45 to-primary/15"
      />
      <div className="relative flex flex-col gap-5 px-5 pb-6 pt-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-canvas shadow-sm">
            <BrandMark className="h-6 w-6" />
          </span>
          <BrandWordmark />
        </div>
        <p className="max-w-sm font-editorial text-[1.5rem] font-medium leading-[1.15] text-balance sm:text-[1.75rem]">
          {HEADLINE}
        </p>
      </div>
    </div>
  );
}
