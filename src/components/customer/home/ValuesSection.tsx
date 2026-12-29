import { Clock, Heart, Utensils } from 'lucide-react';
import type { ComponentType } from 'react';
import { SectionHeading } from '../../ui/SectionHeading';

interface Pillar {
  Icon: ComponentType<{ className?: string }>;
  title: string;
  body: string;
}

const PILLARS: Pillar[] = [
  {
    Icon: Heart,
    title: 'Bumbu Ulek Segar Tiap Pagi',
    body: 'Diracik langsung dari rempah alami pilihan keluarga tanpa bahan pengawet maupun penyedap berlebih.',
  },
  {
    Icon: Utensils,
    title: 'Kuota Terbatas demi Rasa',
    body: 'Jumlah porsi harian dijaga agar setiap masakan matang merata, higienis, dan terasa seperti buatan rumah.',
  },
  {
    Icon: Clock,
    title: 'Pengiriman Sesuai Slot Waktu',
    body: 'Pilih slot makan siang, sore, atau malam sehingga makanan tiba tepat ketika keluarga siap menyantap.',
  },
];

export function ValuesSection() {
  return (
    <section
      aria-labelledby="values-heading"
      className="bg-canvas py-12 md:py-16"
    >
      <div className="container-page">
        <SectionHeading
          id="values-heading"
          kicker="Janji Dapur"
          title="Cara Kami Menjaga Rasa Rumahan"
          description="Tiga hal yang selalu kami pegang sebelum hidangan sampai di meja makan Anda."
          className="mb-10"
        />

        <div className="grid grid-cols-1 md:grid-cols-3">
          {PILLARS.map(({ Icon, title, body }) => (
            <div
              key={title}
              className="flex flex-col gap-3 border-t border-line pt-6 first:border-t-0 first:pt-0 md:border-l md:border-t-0 md:px-8 md:py-0 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-editorial text-xl font-semibold text-balance text-ink">
                  {title}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
