import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Product } from '../../../types';
import { IMG_NASI_BOX } from '../../../data/mockData';
import { FoodImage } from '../../common/FoodImage';
import { ButtonLink } from '../../ui/Button';
import { Price } from '../../ui/Price';
import { Stamp } from '../../ui/Badge';

interface CateringSectionProps {
  packages: Product[];
}

export function CateringSection({ packages }: CateringSectionProps) {
  if (packages.length === 0) return null;

  return (
    <section
      aria-labelledby="catering-heading"
      className="relative overflow-x-clip bg-primary text-white"
    >
      <div className="container-page section-y">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:mx-0 lg:max-w-none">
              <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 bg-primary-hover sm:aspect-[16/10] lg:aspect-[4/5]">
                <FoodImage
                  src={IMG_NASI_BOX}
                  alt="Nasi box dan paket katering rumahan Suapan Pertama"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-3 left-5">
                <Stamp tone="saffron">Siap Antar Acara</Stamp>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="flex items-center gap-2 text-kicker font-bold uppercase text-rose-soft">
              <span aria-hidden="true" className="h-px w-5 bg-rose" />
              Paket Katering &amp; Acara Keluarga
            </p>
            <h2
              id="catering-heading"
              className="mt-3 font-editorial text-title font-semibold text-balance text-white"
            >
              Nasi Box Rapi &amp; Paket Keluarga Hangat untuk Setiap Momen
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">
              Cocok untuk rapat kantor, pengajian, arisan, hingga makan malam bersama di rumah.
              Tersedia penjadwalan hingga H+7 agar hidangan tiba hangat tepat waktu.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {packages.slice(0, 2).map((pkg) => (
                <Link
                  key={pkg.id}
                  to={`/menu/${pkg.id}`}
                  className="group flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 text-ink shadow-card transition-[transform,box-shadow] duration-200 ease-out-soft hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div>
                    <p className="text-kicker font-bold uppercase text-terracotta">
                      {pkg.portionInfo}
                    </p>
                    <h3 className="mt-2 font-editorial text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-primary">
                      {pkg.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                      {pkg.shortDesc}
                    </p>
                  </div>
                  <div className="flex items-end justify-between gap-3 border-t border-line pt-4">
                    <Price
                      amount={pkg.promoPrice ?? pkg.basePrice}
                      originalAmount={pkg.promoPrice ? pkg.basePrice : undefined}
                      size="lg"
                    />
                    <span className="inline-flex items-center gap-1 pb-0.5 text-sm font-bold text-primary">
                      Pesan
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink to="/menu?kategori=nasi-box" variant="secondary" size="lg">
                Jelajahi Paket Katering
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink
                to="/contact"
                variant="ghost"
                size="lg"
                className="border border-white/30 text-white hover:bg-white/10"
              >
                Konsultasi Pesanan Besar
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
