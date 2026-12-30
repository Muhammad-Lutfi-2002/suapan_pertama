import type { ReactNode } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  Heart,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { Badge, SectionHeading } from '../ui';
import {
  ACCESSIBILITY_RULES,
  BREAKPOINTS,
  COLOR_GROUPS,
  COLOR_RATIO,
  DO_DONT,
  MOTION,
  PRINCIPLES,
  RADIUS_SCALE,
  SHADOW_SCALE,
  SPACE_SCALE,
  TYPE_SCALE,
  USAGE_SNIPPET,
} from '../../design/tokens';

function DsSection({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      {children}
    </section>
  );
}

function SubHeading({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h3 className="font-editorial text-2xl font-semibold text-ink">{title}</h3>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function PrinciplesSection() {
  return (
    <DsSection id="prinsip">
      <SectionHeading
        id="prinsip-title"
        kicker="01 · Prinsip"
        title="Lima janji sebelum satu piksel pun digambar"
        description="Setiap keputusan visual diuji dengan pertanyaan: apakah ini membuat makanan terlihat lebih menggoda, dan pesanan terasa lebih mudah?"
      />
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {PRINCIPLES.map((principle) => (
          <li
            key={principle.title}
            className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6"
          >
            <span aria-hidden="true" className="block h-[3px] w-7 rounded-pill bg-terracotta" />
            <h3 className="mt-3 text-lg font-bold text-ink">{principle.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{principle.body}</p>
          </li>
        ))}
        <li className="flex flex-col justify-center rounded-2xl border border-dashed border-line-strong bg-rose-soft/40 p-6">
          <p className="font-editorial text-xl font-semibold text-primary">
            &ldquo;Suapan pertama menentukan seluruh pengalaman.&rdquo;
          </p>
          <p className="mt-2 text-sm text-muted">
            Karena itu hero, foto menu, dan tombol pesan selalu mendapat perhatian paling besar.
          </p>
        </li>
      </ul>
    </DsSection>
  );
}

export function ColorSection() {
  return (
    <DsSection id="warna">
      <SectionHeading
        id="warna-title"
        kicker="02 · Warna"
        title="Palet yang terasa seperti meja makan"
        description="Lima warna inti di atas kanvas ivory dan tinta cokelat. Setiap warna punya tugas, dan setiap pasangan teks sudah dihitung kontrasnya."
      />

      <div className="mt-8 rounded-2xl border border-line bg-white p-5 shadow-card">
        <p className="text-sm font-bold text-ink">Proporsi pemakaian</p>
        <div
          className="mt-3 flex h-3 overflow-hidden rounded-pill border border-line"
          role="img"
          aria-label="Proporsi warna: 60 persen ivory dan surface, 25 persen rose dan sand, 10 persen cokelat sangrai, 5 persen aksen dan status"
        >
          {COLOR_RATIO.map((segment) => (
            <span
              key={segment.label}
              className={segment.className}
              style={{ width: `${segment.percent}%` }}
            />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
          {COLOR_RATIO.map((segment) => (
            <li key={segment.label} className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full border border-line ${segment.className}`}
              />
              <span className="font-semibold text-ink">{segment.percent}%</span>
              <span>{segment.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-9 space-y-10">
        {COLOR_GROUPS.map((group) => (
          <div key={group.id}>
            <SubHeading title={group.title} hint={group.caption} />
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {group.swatches.map((swatch) => (
                <div
                  key={swatch.token}
                  className="overflow-hidden rounded-2xl border border-line bg-white shadow-card"
                >
                  <div
                    className="h-20 border-b border-line"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-ink">{swatch.name}</p>
                      <code className="rounded-md bg-tint-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
                        {swatch.utility}
                      </code>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-muted">{swatch.hex}</p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{swatch.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {DO_DONT.map((rule) => (
          <div key={rule.do} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-start gap-2.5">
              <Badge tone="leaf" className="mt-0.5 shrink-0">
                Lakukan
              </Badge>
              <p className="text-sm leading-relaxed text-ink">{rule.do}</p>
            </div>
            <div className="mt-3 flex items-start gap-2.5">
              <Badge tone="brick" className="mt-0.5 shrink-0">
                Hindari
              </Badge>
              <p className="text-sm leading-relaxed text-muted">{rule.dont}</p>
            </div>
          </div>
        ))}
      </div>
    </DsSection>
  );
}

export function TypographySection() {
  return (
    <DsSection id="tipografi">
      <SectionHeading
        id="tipografi-title"
        kicker="03 · Tipografi"
        title="Dua huruf: suara dapur dan kejelasan"
        description="Newsreader membawa kehangatan editorial untuk judul. Plus Jakarta Sans — huruf yang lahir di Jakarta — menjaga angka, label, dan teks kecil tetap tegas di layar ponsel."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <p className="text-kicker font-bold uppercase text-terracotta">Untuk suara dapur</p>
          <p className="mt-2 font-editorial text-4xl font-semibold text-ink">Newsreader</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Hanya untuk judul, hero, nama halaman, dan angka besar yang seremonial. Tidak untuk teks
            isi.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <p className="text-kicker font-bold uppercase text-terracotta">Untuk kejelasan</p>
          <p className="mt-2 text-4xl font-extrabold tracking-tight text-ink">Plus Jakarta Sans</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Seluruh isi, tombol, formulir, tabel, dan dashboard admin. Angka memakai tabular-nums agar
            kolom harga sejajar.
          </p>
        </div>
      </div>

      <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        {TYPE_SCALE.map((item) => (
          <div
            key={item.name}
            className="grid gap-3 p-5 md:grid-cols-[minmax(0,1fr)_210px] md:items-center md:gap-6 md:p-6"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-terracotta">
                {item.name}
              </p>
              <p className={`mt-2 break-words ${item.className}`}>{item.sample}</p>
            </div>
            <div className="border-t border-line pt-3 md:border-l md:border-t-0 md:pl-5 md:pt-0">
              <p className="font-mono text-[11px] leading-relaxed text-muted">{item.spec}</p>
              <p className="mt-1 text-xs text-muted">{item.usage}</p>
            </div>
          </div>
        ))}
      </div>
    </DsSection>
  );
}

export function SpaceShapeSection() {
  return (
    <DsSection id="ruang">
      <SectionHeading
        id="ruang-title"
        kicker="04 · Ruang & Bentuk"
        title="Kelipatan 4, sudut lembut, bayangan hangat"
        description="Ritme jarak mengikuti kelipatan 4px. Sudut membulat memberi kesan ramah; bayangan memakai tinta cokelat, bukan hitam, agar tetap hangat di atas ivory."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
          <SubHeading title="Skala jarak" hint="Basis 4px" />
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {SPACE_SCALE.map((space) => (
              <li key={space.step} className="flex items-center gap-3">
                <span className="w-16 shrink-0 font-mono text-[11px] text-muted">
                  space-{space.step}
                </span>
                <span
                  aria-hidden="true"
                  className="h-2.5 rounded-pill bg-terracotta/85"
                  style={{ width: `${space.px * 2.5}px` }}
                />
                <span className="text-[11px] tabular-nums text-muted">{space.px}px</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Section memakai <code className="font-mono text-primary">.section-y</code> (clamp 2,5–4,5rem)
            dan konten memakai <code className="font-mono text-primary">.container-page</code> selebar
            1200px.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
          <SubHeading title="Elevasi" hint="Bayangan hangat" />
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {SHADOW_SCALE.map((shadow) => (
              <div
                key={shadow.token}
                className={`rounded-2xl border border-line/70 bg-white p-4 ${shadow.token}`}
              >
                <div aria-hidden="true" className="h-8 rounded-xl bg-canvas" />
                <p className="mt-3 font-mono text-[11px] font-semibold text-primary">
                  {shadow.token}
                </p>
                <p className="text-xs leading-snug text-muted">{shadow.usage}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
            <SubHeading title="Radius" hint="Semakin besar permukaan, semakin lembut sudutnya" />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {RADIUS_SCALE.map((radius) => (
                <div key={radius.token} className="rounded-2xl border border-line bg-canvas p-4">
                  <div
                    aria-hidden="true"
                    className={`h-12 w-full border-2 border-primary bg-primary-soft ${radius.className}`}
                  />
                  <p className="mt-3 font-mono text-[11px] font-semibold text-primary">
                    {radius.token}
                  </p>
                  <p className="text-xs leading-snug text-muted">
                    {radius.value} · {radius.usage}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DsSection>
  );
}

const ICON_SAMPLES = [
  { Icon: UtensilsCrossed, label: 'Kategori' },
  { Icon: Clock, label: 'Jam buka' },
  { Icon: MapPin, label: 'Lokasi' },
  { Icon: Truck, label: 'Pengiriman' },
  { Icon: CreditCard, label: 'Pembayaran' },
  { Icon: ShieldCheck, label: 'Keamanan' },
  { Icon: Star, label: 'Rating' },
  { Icon: Heart, label: 'Favorit' },
  { Icon: ShoppingBag, label: 'Keranjang' },
  { Icon: Search, label: 'Cari' },
  { Icon: Bell, label: 'Notifikasi' },
  { Icon: Leaf, label: 'Segar' },
];

export function IconographySection() {
  return (
    <DsSection id="ikon">
      <SectionHeading
        id="ikon-title"
        kicker="05 · Ikonografi"
        title="Satu keluarga ikon, satu ketebalan garis"
        description="Lucide dengan stroke 1.75 di seluruh produk: 16px untuk dalam tombol dan lencana, 20px untuk navigasi, 24px untuk aksen. Ikon tidak pernah menggantikan teks kecuali pada tombol ikon yang punya aria-label."
      />
      <ul className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {ICON_SAMPLES.map(({ Icon, label }) => (
          <li
            key={label}
            className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-4 text-center shadow-card"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-ink">{label}</span>
          </li>
        ))}
      </ul>
    </DsSection>
  );
}

export function MotionSection() {
  return (
    <DsSection id="gerak">
      <SectionHeading
        id="gerak-title"
        kicker="07 · Gerak"
        title="Tenang, disengaja, tidak pernah menghambat"
        description="Gerak dipakai untuk menjelaskan asal dan tujuan elemen, bukan untuk hiburan. Satu momen koreografi per tampilan; sisanya transisi singkat."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
          <SubHeading title="Durasi" />
          <ul className="mt-3 divide-y divide-line">
            {MOTION.durations.map((duration) => (
              <li key={duration.token} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                <span>
                  <span className="font-semibold text-ink">{duration.token}</span>
                  <span className="text-muted"> — {duration.usage}</span>
                </span>
                <code className="shrink-0 font-mono text-xs font-semibold text-terracotta">
                  {duration.value}
                </code>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
          <SubHeading title="Kurva" />
          <ul className="mt-3 divide-y divide-line">
            {MOTION.easings.map((easing) => (
              <li key={easing.token} className="py-2.5 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold text-ink">{easing.token}</span>
                  <span className="text-xs text-muted">{easing.usage}</span>
                </div>
                <code className="mt-0.5 block font-mono text-[11px] text-terracotta">
                  {easing.value}
                </code>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
        {MOTION.rules.map((rule) => (
          <li key={rule} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
            <span>{rule}</span>
          </li>
        ))}
      </ul>
    </DsSection>
  );
}

export function AccessibilitySection() {
  return (
    <DsSection id="aksesibilitas">
      <SectionHeading
        id="aksesibilitas-title"
        kicker="08 · Aksesibilitas & Responsif"
        title="Ramah di ponsel, jujur bagi semua orang"
        description="Standar WCAG AA menjadi lantai, bukan target. Tata letak dimulai dari 360px lalu melebar ke grid 12 kolom."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
          <SubHeading title="Standar aksesibilitas" />
          <ul className="mt-4 space-y-3">
            {ACCESSIBILITY_RULES.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
            <SubHeading title="Breakpoint & grid" hint="Mobile-first" />
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-muted">
                    <th className="px-3 py-2.5 font-bold">Nama</th>
                    <th className="px-3 py-2.5 font-bold">Lebar</th>
                    <th className="px-3 py-2.5 font-bold">Grid</th>
                    <th className="px-3 py-2.5 font-bold">Gutter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {BREAKPOINTS.map((bp) => (
                    <tr key={bp.name}>
                      <td className="px-3 py-2.5 font-mono text-xs font-semibold text-primary">
                        {bp.name}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-ink">{bp.width}</td>
                      <td className="px-3 py-2.5 text-muted">{bp.grid}</td>
                      <td className="px-3 py-2.5 text-muted">{bp.gutter}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-muted">
              {BREAKPOINTS.map((bp) => (
                <li key={bp.name}>
                  <span className="font-mono font-semibold text-primary">{bp.name}</span> — {bp.note}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-primary p-5 text-white shadow-card md:p-6">
            <p className="text-kicker font-bold uppercase text-rose-soft">Cara memakai</p>
            <pre className="mt-3 overflow-x-auto text-xs leading-relaxed text-canvas">
              <code>{USAGE_SNIPPET}</code>
            </pre>
          </div>
        </div>
      </div>
    </DsSection>
  );
}
