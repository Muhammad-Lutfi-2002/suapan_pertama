import { ArrowDown, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo, BrandMark } from '../common/BrandLogo';
import { Rantang } from '../common/Rantang';
import { Badge, ButtonLink } from '../ui';
import { DESIGN_SYSTEM } from '../../design/tokens';

export const SECTION_LINKS = [
  { id: 'prinsip', label: 'Prinsip' },
  { id: 'warna', label: 'Warna' },
  { id: 'tipografi', label: 'Tipografi' },
  { id: 'ruang', label: 'Ruang & Bentuk' },
  { id: 'ikon', label: 'Ikonografi' },
  { id: 'komponen', label: 'Komponen' },
  { id: 'gerak', label: 'Gerak' },
  { id: 'aksesibilitas', label: 'Aksesibilitas & Responsif' },
];

export function DsHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Suapan Pertama — beranda">
          <BrandLogo compact />
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Badge tone="rose" className="hidden sm:inline-flex">
            Fondasi v{DESIGN_SYSTEM.version}
          </Badge>
          <ButtonLink to="/" variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke situs</span>
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}

export function DsHero() {
  return (
    <section className="border-b border-line bg-canvas">
      <div className="container-page grid items-center gap-10 py-12 md:py-16 lg:grid-cols-12 lg:gap-14 lg:py-20">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-2 text-kicker font-bold uppercase text-terracotta">
            <span aria-hidden="true" className="h-px w-5 bg-terracotta" />
            Fondasi Visual · Versi {DESIGN_SYSTEM.version}
          </p>
          <h1 className="mt-4 font-editorial text-display font-medium text-primary">
            Rantang &amp; <span className="italic text-terracotta">Kain Meja</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {DESIGN_SYSTEM.summary}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ButtonLink to="/" size="md">
              Lihat penerapannya
            </ButtonLink>
            <a
              href="#warna"
              className="inline-flex h-11 items-center gap-2 rounded-pill border border-line-strong bg-white px-5 text-sm font-semibold text-ink transition-colors duration-200 hover:border-primary hover:text-primary"
            >
              <span>Jelajahi token</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <p className="mt-6 text-sm text-muted">
            Berlaku untuk situs pelanggan dan dashboard admin. Semua keputusan punya alasan yang bisa
            ditelusuri.
          </p>
        </div>

        <aside className="lg:col-span-5" aria-label="Cuplikan tanda merek">
          <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
            <div className="flex h-2.5" aria-hidden="true">
              <span className="flex-1 bg-primary" />
              <span className="flex-1 bg-terracotta" />
              <span className="flex-1 bg-rose" />
              <span className="flex-1 bg-saffron" />
              <span className="flex-1 bg-leaf" />
            </div>
            <div className="p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <BrandMark className="h-16 w-16" />
                <p className="text-right text-kicker font-bold uppercase text-muted">
                  Cap
                  <br />
                  merek
                </p>
              </div>
              <p className="mt-5 flex flex-col font-sans text-2xl font-semibold uppercase leading-none tracking-[0.18em] text-primary">
                <span>Suapan</span>
                <span className="mt-[0.3em]">Pertama</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Mangkuk dan sendok dengan satu suapan pertama: cokelat sangrai sebagai badan huruf,
                terakota pada suapan sebagai aksen. Tanda yang sama muncul di favicon, header, dan
                kemasan.
              </p>
              <div className="mt-6 flex items-end justify-between gap-4 rounded-2xl bg-rose-soft/65 p-5">
                <Rantang className="h-24 w-20 shrink-0" />
                <div className="text-right">
                  <p className="text-kicker font-bold uppercase text-rose-strong">Motif</p>
                  <p className="mt-1 text-sm font-semibold text-ink">Rantang susun</p>
                  <p className="ml-auto mt-1 max-w-[13rem] text-xs leading-relaxed text-muted">
                    Untuk area kosong dan ilustrasi. Tidak pernah dipakai sebagai latar penuh.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export function DsToc() {
  return (
    <nav aria-label="Daftar isi fondasi" className="sticky top-24">
      <p className="text-kicker font-bold uppercase text-muted">Daftar isi</p>
      <ol className="mt-3 border-l border-line">
        {SECTION_LINKS.map((link, index) => (
          <li key={link.id}>
            <a
              href={`#${link.id}`}
              className="-ml-px flex items-baseline gap-2.5 border-l-2 border-transparent py-1.5 pl-3 text-sm text-muted transition-colors duration-150 hover:border-terracotta hover:text-ink"
            >
              <span className="font-mono text-[11px] font-semibold text-terracotta">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-medium">{link.label}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-2xl border border-line bg-white p-4">
        <p className="text-xs font-bold text-ink">Berkas sumber</p>
        <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-muted">
          src/index.css
          <br />
          src/components/ui/
          <br />
          docs/DESIGN_SYSTEM.md
        </p>
      </div>
    </nav>
  );
}

export function DsFooter() {
  return (
    <footer className="border-t border-line bg-sunken">
      <div className="container-page flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
        <BrandLogo compact />
        <p className="text-sm text-muted">
          Fondasi visual v{DESIGN_SYSTEM.version} — {DESIGN_SYSTEM.codename}
        </p>
        <Link to="/" className="link-underline text-sm font-semibold text-primary">
          Kembali ke Suapan Pertama
        </Link>
      </div>
    </footer>
  );
}
