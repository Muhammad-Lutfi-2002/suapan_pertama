import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  ClipboardList,
  Heart,
  Home,
  ShoppingBag,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  Checkbox,
  Chip,
  ChipRail,
  Dialog,
  EmptyState,
  Field,
  Input,
  Price,
  QuantityStepper,
  SectionHeading,
  SegmentedTabs,
  Select,
  Skeleton,
  Stamp,
  Textarea,
} from '../ui';
import { ProductCard } from '../customer/ProductCard';
import { FoodImage } from '../common/FoodImage';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import { ORDER_STATUS_META } from '../../utils/format';
import type { OrderStatus } from '../../types';
import { cn } from '../../lib/cn';

function DsBlock({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-editorial text-2xl font-semibold text-ink">{title}</h3>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{children}</p>;
}

const FILTER_CHIPS = [
  { value: 'semua', label: 'Semua', count: 24 },
  { value: 'paket', label: 'Paket Keluarga' },
  { value: 'nasi', label: 'Nasi Box' },
  { value: 'sayur', label: 'Sayur & Lauk' },
  { value: 'jajan', label: 'Jajanan' },
];

const TABLE_ROWS: {
  orderNumber: string;
  customer: string;
  service: string;
  status: OrderStatus;
  total: number;
}[] = [
  { orderNumber: 'DR-261129-40211', customer: 'Rina Kusuma', service: 'Antar · 11:30', status: 'DIKONFIRMASI', total: 84000 },
  { orderNumber: 'DR-261129-40198', customer: 'Bagas Pratama', service: 'Ambil · 12:00', status: 'DIPROSES', total: 56000 },
  { orderNumber: 'DR-261129-40150', customer: 'Sari Wulandari', service: 'Antar · 10:00', status: 'SELESAI', total: 112000 },
];

const NAV_ITEMS = [
  { label: 'Beranda', Icon: Home },
  { label: 'Menu', Icon: UtensilsCrossed, active: true },
  { label: 'Keranjang', Icon: ShoppingBag, badge: 2 },
  { label: 'Pesanan', Icon: ClipboardList },
  { label: 'Akun', Icon: User },
];

export function ComponentsSection() {
  const { products, showToast } = useApp();
  const demoProduct = products.find((p) => p.isActive && !p.isArchived) ?? products[0];
  const sheetItems = products.slice(0, 2);

  const [tab, setTab] = useState('bestseller');
  const [activeChip, setActiveChip] = useState('semua');
  const [qty, setQty] = useState(1);
  const [name, setName] = useState('Rina Kusuma');
  const [phone, setPhone] = useState('0812 34');
  const [email, setEmail] = useState('rina@rumah.id');
  const [category, setCategory] = useState('Paket Keluarga');
  const [note, setNote] = useState('');
  const [saveAddress, setSaveAddress] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [bottomOpen, setBottomOpen] = useState(false);
  const [slot, setSlot] = useState('11:00 – 12:00');
  const [loadingDemo, setLoadingDemo] = useState(false);

  return (
    <section id="komponen" aria-labelledby="komponen-title" className="scroll-mt-24">
      <SectionHeading
        id="komponen-title"
        kicker="06 · Komponen"
        title="Komponen yang bisa dirakit, bukan halaman jadi"
        description="Semua primitif hidup di src/components/ui dan membaca token yang sama. Ubah satu token, seluruh produk ikut berubah."
      />

      <div className="mt-8 space-y-6">
        {/* ---------- Tombol ---------- */}
        <DsBlock title="Tombol" hint="Satu aksi utama per layar">
          <div className="space-y-6">
            <div>
              <Eyebrow>Varian</Eyebrow>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button>Pesan Sekarang</Button>
                <Button variant="secondary">Lihat Menu</Button>
                <Button variant="soft">Ulangi Pesanan</Button>
                <Button variant="ghost">Nanti Saja</Button>
                <Button variant="danger">Batalkan</Button>
                <Button variant="marketplace">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  GoFood
                </Button>
                <Button variant="link">
                  Lihat detail
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div>
              <Eyebrow>Ukuran</Eyebrow>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button size="sm">Kecil · 36px</Button>
                <Button size="md">Sedang · 44px</Button>
                <Button size="lg">Besar · 52px</Button>
                <Button size="icon" variant="secondary" aria-label="Simpan ke favorit">
                  <Heart className="h-5 w-5" aria-hidden="true" />
                </Button>
                <Button size="icon" variant="ghost" aria-label="Notifikasi">
                  <Bell className="h-5 w-5" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div>
              <Eyebrow>Status</Eyebrow>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button>Normal</Button>
                <Button
                  loading={loadingDemo}
                  onClick={() => {
                    setLoadingDemo(true);
                    window.setTimeout(() => setLoadingDemo(false), 1800);
                  }}
                >
                  {loadingDemo ? 'Memproses...' : 'Coba loading'}
                </Button>
                <Button disabled>Nonaktif</Button>
                <Button variant="secondary" disabled>
                  Nonaktif
                </Button>
              </div>
              <p className="mt-3 text-xs text-muted">
                Hover menggelapkan warna, tekan mengecil ke 0.98, nonaktif memudar 50%. Tekan Tab untuk
                melihat cincin fokus dua nada: krem di dalam, terakota di luar.
              </p>
            </div>
          </div>
        </DsBlock>

        {/* ---------- Kartu & permukaan ---------- */}
        <DsBlock title="Kartu & permukaan" hint="Empat nada, satu bahasa bayangan">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card tone="surface">
              <Eyebrow>Surface</Eyebrow>
              <p className="mt-1.5 text-sm font-bold text-ink">Kartu utama</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Putih hangat untuk konten yang perlu dibaca.
              </p>
            </Card>
            <Card tone="tint" interactive>
              <Eyebrow>Tint</Eyebrow>
              <p className="mt-1.5 text-sm font-bold text-ink">Kartu lembut</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Arahkan kursor untuk melihat elevasi naik 2px.
              </p>
            </Card>
            <Card tone="rose">
              <Eyebrow>Rose</Eyebrow>
              <p className="mt-1.5 text-sm font-bold text-ink">Panel lembut</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/75">
                Untuk ulasan, ajakan sekunder, dan ajakan empatik.
              </p>
            </Card>
            <Card tone="burgundy">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-soft">
                Cokelat sangrai
              </p>
              <p className="mt-1.5 text-sm font-bold text-white">Ajakan utama</p>
              <p className="mt-1 text-xs leading-relaxed text-rose-soft">
                Satu per layar. Teks selalu terang di atas cokelat sangrai.
              </p>
            </Card>
          </div>
        </DsBlock>

        {/* ---------- Lencana & stempel ---------- */}
        <DsBlock title="Lencana & stempel" hint="Status tidak pernah hanya bergantung pada warna">
          <div className="space-y-6">
            <div>
              <Eyebrow>Badge lembut</Eyebrow>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="neutral">Draf</Badge>
                <Badge tone="primary">Dikonfirmasi</Badge>
                <Badge tone="terracotta">Sedang Dimasak</Badge>
                <Badge tone="rose">Ulasan</Badge>
                <Badge tone="leaf" dot>
                  Tersedia
                </Badge>
                <Badge tone="saffron" dot>
                  Menunggu Pembayaran
                </Badge>
                <Badge tone="brick" dot>
                  Dibatalkan
                </Badge>
                <Badge tone="info" dot>
                  Kurir Ditugaskan
                </Badge>
              </div>
            </div>
            <div>
              <Eyebrow>Badge padat</Eyebrow>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="solid" tone="primary" size="md">
                  Best Seller
                </Badge>
                <Badge variant="solid" tone="leaf" size="md">
                  Terverifikasi
                </Badge>
                <Badge variant="solid" tone="saffron" size="md">
                  Promo
                </Badge>
                <Badge variant="solid" tone="brick" size="md">
                  Habis
                </Badge>
              </div>
            </div>
            <div>
              <Eyebrow>Stempel menu — maksimal satu per kartu</Eyebrow>
              <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl bg-tint-soft p-4">
                <Stamp tone="terracotta">Baru</Stamp>
                <Stamp tone="primary">Best Seller</Stamp>
                <Stamp tone="saffron">Promo</Stamp>
                <Stamp tone="ink">Habis</Stamp>
                <Stamp tone="rose">Favorit</Stamp>
              </div>
            </div>
          </div>
        </DsBlock>

        {/* ---------- Chip & tab ---------- */}
        <DsBlock title="Chip & tab" hint="Filter yang menggeser mulus di ponsel">
          <div className="space-y-5">
            <ChipRail role="group" aria-label="Contoh filter kategori">
              {FILTER_CHIPS.map((chip) => (
                <Chip
                  key={chip.value}
                  selected={activeChip === chip.value}
                  count={chip.count}
                  onClick={() => setActiveChip(chip.value)}
                >
                  {chip.label}
                </Chip>
              ))}
            </ChipRail>
            <div>
              <Eyebrow>Tab tersegmen</Eyebrow>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <SegmentedTabs
                  ariaLabel="Contoh tab keunggulan"
                  items={[
                    { value: 'bestseller', label: 'Best Seller', count: 8 },
                    { value: 'recommended', label: 'Rekomendasi', count: 6 },
                  ]}
                  value={tab}
                  onChange={setTab}
                />
                <p className="text-sm text-muted">
                  Aktif: <span className="font-semibold text-ink">{tab}</span>
                </p>
              </div>
              <p className="mt-2 text-xs text-muted">
                Memakai role tablist dengan dukungan panah kiri/kanan, Home, dan End.
              </p>
            </div>
          </div>
        </DsBlock>

        {/* ---------- Formulir ---------- */}
        <DsBlock title="Formulir" hint="Label selalu terlihat; galat terhubung ke field">
          <form className="grid gap-5 md:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
            <Field
              label="Nama penerima"
              htmlFor="ds-name"
              required
              hint="Sesuai nama yang akan dituju kurir."
            >
              <Input
                id="ds-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                aria-describedby="ds-name-hint"
              />
            </Field>

            <Field
              label="Nomor WhatsApp"
              htmlFor="ds-phone"
              required
              error="Nomor belum lengkap. Contoh: 0812 3456 7890."
            >
              <Input
                id="ds-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                aria-invalid="true"
                aria-describedby="ds-phone-error"
              />
            </Field>

            <Field
              label="Email"
              htmlFor="ds-email"
              optional
              success="Email siap dipakai untuk struk digital."
            >
              <Input
                id="ds-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </Field>

            <Field label="Kategori menu" htmlFor="ds-category">
              <Select
                id="ds-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Paket Keluarga</option>
                <option>Nasi Box</option>
                <option>Sayur &amp; Lauk</option>
              </Select>
            </Field>

            <Field
              label="Catatan untuk dapur"
              htmlFor="ds-note"
              optional
              hint={`${note.length}/120 karakter`}
              className="md:col-span-2"
            >
              <Textarea
                id="ds-note"
                maxLength={120}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: tidak pedas, tanpa bawang goreng..."
                aria-describedby="ds-note-hint"
              />
            </Field>

            <div className="md:col-span-2">
              <Checkbox
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                label="Simpan alamat ini sebagai alamat utama"
                hint="Alamat utama dipakai otomatis saat checkout berikutnya."
              />
            </div>
          </form>
        </DsBlock>

        {/* ---------- Jumlah & harga ---------- */}
        <DsBlock title="Jumlah & harga" hint="Angka tabular agar kolom sejajar">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <Eyebrow>Stepper jumlah</Eyebrow>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <QuantityStepper
                  value={qty}
                  min={0}
                  max={10}
                  onChange={setQty}
                  itemLabel="Paket Nasi Box"
                />
                <QuantityStepper
                  value={1}
                  min={0}
                  max={1}
                  onChange={() => {}}
                  size="sm"
                  itemLabel="Es Teh"
                />
              </div>
              <p className="mt-2 text-xs text-muted">
                Nilai saat ini: <span className="font-semibold text-ink">{qty}</span>. Tombol nonaktif
                saat mencapai batas minimum atau maksimum.
              </p>
            </div>
            <div>
              <Eyebrow>Harga</Eyebrow>
              <div className="mt-3 flex flex-wrap items-end gap-6">
                <Price amount={28000} size="sm" />
                <Price amount={28000} size="md" />
                <Price amount={25200} originalAmount={28000} size="lg" />
              </div>
              <div className="mt-4 inline-flex rounded-xl bg-primary px-4 py-3">
                <Price amount={25200} originalAmount={28000} size="md" tone="inverse" />
              </div>
            </div>
          </div>
        </DsBlock>

        {/* ---------- Kartu produk ---------- */}
        <DsBlock title="Kartu produk" hint="Komponen produksi, bukan contoh terpisah">
          <div className="rounded-2xl bg-canvas p-4 sm:p-6">
            <div className="mx-auto max-w-sm">
              {demoProduct ? (
                <ProductCard product={demoProduct} serviceDate={TODAY_DATE} />
              ) : (
                <p className="text-sm text-muted">Belum ada produk aktif untuk ditampilkan.</p>
              )}
            </div>
          </div>
          <ul className="mt-4 grid gap-2 text-sm leading-relaxed text-muted sm:grid-cols-2">
            <li>Foto 4:3 di desktop dan horizontal di ponsel; dimuat malas lewat FoodImage.</li>
            <li>Maksimal satu stempel di sudut foto: Baru, Best Seller, Promo, atau Habis.</li>
            <li>Tombol Tambah berganti menjadi stepper saat item masuk keranjang.</li>
            <li>Ketersediaan memakai titik warna dan teks, bukan warna saja.</li>
          </ul>
        </DsBlock>

        {/* ---------- Navigasi ---------- */}
        <DsBlock title="Navigasi" hint="Pola pelanggan dan admin">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-canvas p-4">
              <Eyebrow>Bilah bawah ponsel · 5 tujuan</Eyebrow>
              <div className="mt-3 grid grid-cols-5 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                {NAV_ITEMS.map(({ label, Icon, active, badge }) => (
                  <div
                    key={label}
                    className={cn(
                      'relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                      active ? 'text-primary' : 'text-muted'
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 top-0 h-1 w-7 -translate-x-1/2 rounded-b-pill bg-terracotta"
                      />
                    )}
                    <span className="relative">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {badge && (
                        <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-primary px-1 text-[10px] font-bold text-white tabular-nums">
                          {badge}
                        </span>
                      )}
                    </span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Lima tujuan utama saja. Aksi tambah selalu menempel pada produknya, bukan di navigasi.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-canvas p-4">
              <Eyebrow>Keputusan navigasi</Eyebrow>
              <ul className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-ink">Atas lengket:</span> merek, lima tautan,
                    pencarian, keranjang berlencana, dan akun.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-ink">Keranjang berisi:</span> bilah CTA cokelat sangrai
                    muncul di atas navigasi bawah pada beranda, menu, dan menu hari ini.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-ink">Admin:</span> sidebar 252px yang bisa
                    diciutkan menjadi 72px, dikelompokkan per tugas.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </DsBlock>

        {/* ---------- Notifikasi & status ---------- */}
        <DsBlock title="Notifikasi & status" hint="Warna + ikon + teks">
          <div className="grid gap-3 md:grid-cols-2">
            <Alert tone="info" title="Informasi">
              Pesanan bisa dijadwalkan hingga 7 hari ke depan.
            </Alert>
            <Alert tone="success" title="Pembayaran diterima">
              Dapur segera menghangatkan kompor untuk pesanan Anda.
            </Alert>
            <Alert tone="warning" title="Stok menipis">
              Tersisa 3 porsi untuk menu ini pada jadwal yang dipilih.
            </Alert>
            <Alert tone="danger" title="Pembayaran gagal">
              Porsi Anda masih ditahan selama 15 menit. Coba lagi atau ganti metode.
            </Alert>
          </div>

          <div className="mt-6">
            <Eyebrow>Status pesanan</Eyebrow>
            <div className="mt-3 flex flex-wrap gap-2">
              {(['MENUNGGU_PEMBAYARAN', 'DIKONFIRMASI', 'DIPROSES', 'SIAP_DIAMBIL', 'SELESAI'] as const).map(
                (status) => {
                  const meta = ORDER_STATUS_META[status];
                  return (
                    <span
                      key={status}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-bold',
                        meta.bg,
                        meta.text,
                        meta.border
                      )}
                    >
                      {meta.label}
                    </span>
                  );
                }
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => showToast('Menu ditambahkan ke keranjang.', 'success')}
            >
              Tampilkan toast
            </Button>
            <p className="text-xs text-muted">
              Toast memakai aria-live polite, ikon dalam lingkaran lembut, dan hilang otomatis setelah
              ±4 detik.
            </p>
          </div>
        </DsBlock>

        {/* ---------- Dialog & sheet ---------- */}
        <DsBlock title="Dialog & sheet" hint="Fokus terperangkap, Escape menutup">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setDialogOpen(true)}>Buka dialog</Button>
            <Button variant="secondary" onClick={() => setSheetOpen(true)}>
              Buka sheet kanan
            </Button>
            <Button variant="secondary" onClick={() => setBottomOpen(true)}>
              Buka bottom sheet
            </Button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Klik di luar, tombol tutup, atau Escape akan menutup. Fokus kembali ke tombol pemicu setelah
            dialog ditutup.
          </p>
        </DsBlock>

        {/* ---------- Skeleton & area kosong ---------- */}
        <DsBlock title="Skeleton & area kosong" hint="Memuat terasa tenang, kosong terasa ramah">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-canvas p-5">
              <Eyebrow>Skeleton</Eyebrow>
              <div className="mt-3 space-y-3" aria-hidden="true">
                <Skeleton className="h-6 w-40" />
                <div className="flex gap-3">
                  <Skeleton className="h-20 w-24 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-8 w-24 rounded-pill" />
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs text-muted">
                Satu kilau hangat (sand ke ivory), bukan denyut abu-abu.
              </p>
            </div>
            <div className="rounded-2xl border border-dashed border-line-strong bg-white">
              <EmptyState
                title="Keranjang masih kosong"
                description="Pilih masakan rumahan hangat favorit keluarga untuk hari ini."
                action={
                  <ButtonLink to="/menu-hari-ini" size="sm">
                    Lihat Menu Hari Ini
                  </ButtonLink>
                }
              />
            </div>
          </div>
        </DsBlock>

        {/* ---------- Tabel admin ---------- */}
        <DsBlock title="Tabel admin" hint="Baris 52px, status berbentuk badge">
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-muted">
                  <th className="px-4 py-3 font-bold">No. Pesanan</th>
                  <th className="px-4 py-3 font-bold">Pelanggan</th>
                  <th className="px-4 py-3 font-bold">Layanan</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 text-right font-bold">Total</th>
                  <th className="px-4 py-3 font-bold">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {TABLE_ROWS.map((row) => {
                  const meta = ORDER_STATUS_META[row.status];
                  return (
                    <tr key={row.orderNumber}>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-bold text-primary">
                          {row.orderNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">{row.customer}</td>
                      <td className="px-4 py-3 text-muted">{row.service}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-pill border px-2.5 py-1 text-[11px] font-bold',
                            meta.bg,
                            meta.text,
                            meta.border
                          )}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums text-ink">
                        <Price amount={row.total} size="sm" className="inline-flex" />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Lihat detail pesanan ${row.orderNumber}`}
                        >
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </DsBlock>
      </div>

      {/* ---------- Dialog demos ---------- */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Batalkan pesanan?"
        description="Stok yang sudah dipesan akan dilepas kembali ke kuota hari ini."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              className="w-full sm:w-auto"
              onClick={() => setDialogOpen(false)}
            >
              Pertahankan
            </Button>
            <Button
              variant="danger"
              className="w-full sm:w-auto"
              onClick={() => setDialogOpen(false)}
            >
              Ya, batalkan
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          Dialog konfirmasi selalu menjelaskan akibat tindakan sebelum tombol bahaya. Tombol bahaya
          memakai warna brick, bukan cokelat sangrai.
        </p>
      </Dialog>

      <Dialog
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        variant="sheet-right"
        title="Keranjang Belanja"
        description={`${sheetItems.length} menu dipilih untuk hari ini`}
        footer={
          <ButtonLink to="/menu" fullWidth onClick={() => setSheetOpen(false)}>
            Tambah menu lain
          </ButtonLink>
        }
      >
        <ul className="space-y-4">
          {sheetItems.map((item, index) => (
            <li key={item.id} className="flex gap-3">
              <FoodImage
                src={item.image}
                alt={item.name}
                className="h-16 w-20 shrink-0 rounded-xl bg-tint object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-bold text-ink">{item.name}</p>
                <p className="mt-0.5 text-xs text-muted">Jadwal: hari ini</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <Price amount={index === 0 ? 28000 : 16000} size="sm" />
                  <QuantityStepper
                    value={index + 1}
                    min={1}
                    max={9}
                    size="sm"
                    itemLabel={item.name}
                    onChange={() => {}}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Dialog>

      <Dialog
        open={bottomOpen}
        onClose={() => setBottomOpen(false)}
        variant="sheet-bottom"
        title="Pilih jadwal antar"
        description="Slot dikunci setelah pembayaran berhasil."
      >
        <div
          role="group"
          aria-label="Pilihan slot waktu"
          className="flex flex-wrap gap-2"
        >
          {['10:00 – 11:00', '11:00 – 12:00', '12:00 – 13:00', '13:00 – 14:00'].map((option) => (
            <Chip key={option} selected={slot === option} onClick={() => setSlot(option)}>
              {option}
            </Chip>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">
          Slot terpilih: <span className="font-semibold text-ink">{slot}</span>
        </p>
      </Dialog>
    </section>
  );
}
