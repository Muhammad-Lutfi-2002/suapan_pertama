/* Data dokumentasi fondasi visual Suapan Pertama.
   Nilai sebenarnya hidup di src/index.css (@theme); berkas ini hanya untuk
   halaman Design System dan tidak dipakai logika aplikasi. */

export const DESIGN_SYSTEM = {
  version: '1.0',
  codename: 'Rantang & Kain Meja',
  headline: 'Rantang & Kain Meja',
  summary:
    'Fondasi visual Suapan Pertama dibangun dari meja makan rumah: kain ivory yang hangat, mangkuk dan sendok sebagai tanda pengenal, cokelat sangrai sebagai suara yang dipercaya, terakota sebagai energi dapur, dan dusty rose sebagai sentuhan manusiawi.',
} as const;

export interface Swatch {
  name: string;
  token: string;
  utility: string;
  hex: string;
  role: string;
}

export interface SwatchGroup {
  id: string;
  title: string;
  caption: string;
  swatches: Swatch[];
}

export const COLOR_GROUPS: SwatchGroup[] = [
  {
    id: 'merek',
    title: 'Warna merek',
    caption: 'Cokelat sangrai memimpin, terakota menggerakkan, dusty rose melunakkan.',
    swatches: [
      {
        name: 'Roasted Brown',
        token: 'primary',
        utility: 'bg-primary',
        hex: '#4A3729',
        role: 'Warna lambang dan tombol utama. Teks terang di atasnya 11:1, di atas ivory 10,3:1.',
      },
      {
        name: 'Roasted Brown Hover',
        token: 'primary-hover',
        utility: 'bg-primary-hover',
        hex: '#36271B',
        role: 'Hover dan tekan untuk aksi utama.',
      },
      {
        name: 'Primary Soft',
        token: 'primary-soft',
        utility: 'bg-primary-soft',
        hex: '#EFE5D8',
        role: 'Latar tombol lembut dan status terkonfirmasi.',
      },
      {
        name: 'Terracotta',
        token: 'terracotta',
        utility: 'bg-terracotta',
        hex: '#A84A2A',
        role: 'Aksen aktif: garis judul, tautan, promo. 5,6:1 dengan teks terang.',
      },
      {
        name: 'Dusty Rose',
        token: 'rose',
        utility: 'bg-rose',
        hex: '#C48A86',
        role: 'Lencana dan ilustrasi. Jangan beri teks putih (2,8:1); pakai ink (5,6:1).',
      },
      {
        name: 'Rose Strong',
        token: 'rose-strong',
        utility: 'bg-rose-strong',
        hex: '#8E5053',
        role: 'Teks dan ikon di atas rose-soft (4,9:1).',
      },
      {
        name: 'Rose Soft',
        token: 'rose-soft',
        utility: 'bg-rose-soft',
        hex: '#F5E2DE',
        role: 'Latar panel lembut, badge, dan area kosong.',
      },
      {
        name: 'Terracotta Soft',
        token: 'terracotta-soft',
        utility: 'bg-terracotta-soft',
        hex: '#F8E3D7',
        role: 'Latar status sedang dimasak dan sorotan promo.',
      },
    ],
  },
  {
    id: 'segar',
    title: 'Aksen segar',
    caption: 'Dua warna dari dapur: daun pandan untuk kesegaran, kunyit untuk kehangatan.',
    swatches: [
      {
        name: 'Pandan Leaf',
        token: 'leaf',
        utility: 'bg-leaf',
        hex: '#33704F',
        role: 'Tersedia, terverifikasi, pembayaran berhasil.',
      },
      {
        name: 'Leaf Strong',
        token: 'leaf-strong',
        utility: 'text-leaf-strong',
        hex: '#235538',
        role: 'Teks di atas leaf-soft (7,4:1).',
      },
      {
        name: 'Leaf Soft',
        token: 'leaf-soft',
        utility: 'bg-leaf-soft',
        hex: '#E2F0E7',
        role: 'Latar status berhasil.',
      },
      {
        name: 'Saffron',
        token: 'saffron',
        utility: 'bg-saffron',
        hex: '#D89A2C',
        role: 'Bintang rating, stok menipis, status menunggu. Dekoratif; bukan untuk teks.',
      },
      {
        name: 'Saffron Strong',
        token: 'saffron-strong',
        utility: 'text-saffron-strong',
        hex: '#855811',
        role: 'Teks di atas saffron-soft (5,5:1).',
      },
      {
        name: 'Saffron Soft',
        token: 'saffron-soft',
        utility: 'bg-saffron-soft',
        hex: '#FBF1D9',
        role: 'Latar status menunggu dan peringatan.',
      },
    ],
  },
  {
    id: 'netral',
    title: 'Netral hangat',
    caption: 'Kanvas ivory dan tinta cokelat menjaga foto makanan tetap terasa hangat.',
    swatches: [
      {
        name: 'Warm Ivory',
        token: 'canvas',
        utility: 'bg-canvas',
        hex: '#FAF4E9',
        role: 'Latar utama halaman. Bagian terbesar komposisi.',
      },
      {
        name: 'Warm Surface',
        token: 'surface',
        utility: 'bg-surface',
        hex: '#FFFDF9',
        role: 'Kartu, input, dialog. Menggantikan putih murni.',
      },
      {
        name: 'Sunken Sand',
        token: 'sunken',
        utility: 'bg-sunken',
        hex: '#F3E9DA',
        role: 'Footer, area sekunder, field nonaktif.',
      },
      {
        name: 'Cocoa Ink',
        token: 'ink',
        utility: 'bg-ink',
        hex: '#2E1D18',
        role: 'Teks utama. 14,7:1 di atas ivory.',
      },
      {
        name: 'Warm Muted',
        token: 'muted',
        utility: 'text-muted',
        hex: '#6D594D',
        role: 'Teks sekunder. 6,0:1 di atas ivory.',
      },
      {
        name: 'Hairline',
        token: 'line',
        utility: 'bg-line',
        hex: '#E6DACA',
        role: 'Garis kartu dan pemisah halus.',
      },
      {
        name: 'Line Strong',
        token: 'line-strong',
        utility: 'bg-line-strong',
        hex: '#CFBEA6',
        role: 'Garis input dan tombol sekunder.',
      },
    ],
  },
  {
    id: 'status',
    title: 'Warna status',
    caption: 'Berhasil memakai pandan, menunggu memakai kunyit, gagal memakai bata.',
    swatches: [
      {
        name: 'Brick',
        token: 'brick',
        utility: 'bg-brick',
        hex: '#B33A36',
        role: 'Gagal, bahaya, validasi. 5,8:1 dengan teks terang.',
      },
      {
        name: 'Brick Soft',
        token: 'brick-soft',
        utility: 'bg-brick-soft',
        hex: '#FBE8E5',
        role: 'Latar pesan galat.',
      },
      {
        name: 'Slate Info',
        token: 'info',
        utility: 'bg-info',
        hex: '#3E6A8A',
        role: 'Informasi netral, kurir ditugaskan.',
      },
      {
        name: 'Info Soft',
        token: 'info-soft',
        utility: 'bg-info-soft',
        hex: '#E8F1F8',
        role: 'Latar informasi.',
      },
    ],
  },
];

export const COLOR_RATIO = [
  { label: 'Ivory & surface', percent: 60, className: 'bg-canvas' },
  { label: 'Rose & sand lembut', percent: 25, className: 'bg-rose-soft' },
  { label: 'Cokelat sangrai', percent: 10, className: 'bg-primary' },
  { label: 'Aksen & status', percent: 5, className: 'bg-terracotta' },
];

export const PRINCIPLES = [
  {
    title: 'Foto makanan adalah bintang',
    body: 'Antarmuka tenang: banyak ruang kosong, warna hangat, bayangan lembut. Foto hidangan tidak boleh dikalahkan dekorasi.',
  },
  {
    title: 'Hangat, bukan manis berlebihan',
    body: 'Dusty rose hadir sebagai sentuhan pada lencana, panel, dan ilustrasi. Cokelat sangrai dan terakota yang memegang kendali.',
  },
  {
    title: 'Jalan ke pesan sependek mungkin',
    body: 'Satu aksi utama per layar. Tombol utama selalu cokelat sangrai dan berada dalam jangkauan ibu jari di ponsel.',
  },
  {
    title: 'Mobile-first, jujur di semua layar',
    body: 'Didesain dari 360px: target sentuh minimal 44px, navigasi bawah untuk lima tujuan utama, bilah CTA menempel.',
  },
  {
    title: 'Konsisten tetapi tidak sama',
    body: 'Pelanggan dan admin berbagi token, huruf, dan komponen dasar. Kepadatan dan navigasi menyesuaikan tugas masing-masing.',
  },
];

export const TYPE_SCALE = [
  {
    name: 'Display',
    spec: 'Newsreader 500 · clamp 2.6–4.5rem · 1.02',
    usage: 'Hero beranda. Satu per halaman.',
    sample: 'Rasa Penuh Kehangatan',
    className: 'font-editorial text-display font-medium text-primary',
  },
  {
    name: 'Title',
    spec: 'Newsreader 600 · clamp 2–3.1rem · 1.06',
    usage: 'Judul halaman dan panel besar.',
    sample: 'Menu Hari Ini',
    className: 'font-editorial text-title font-semibold text-primary',
  },
  {
    name: 'Heading',
    spec: 'Newsreader 600 · clamp 1.45–2rem · 1.14',
    usage: 'Judul section.',
    sample: 'Kategori Hidangan',
    className: 'font-editorial text-heading font-semibold text-ink',
  },
  {
    name: 'Subheading',
    spec: 'Plus Jakarta Sans 700 · 1.25rem · 1.3',
    usage: 'Judul kartu dan grup form.',
    sample: 'Paket Nasi Box Keluarga',
    className: 'text-xl font-bold text-ink',
  },
  {
    name: 'Body',
    spec: 'Plus Jakarta Sans 400 · 1rem · 1.55',
    usage: 'Deskripsi dan isi.',
    sample: 'Dimasak segar setiap pagi dengan bahan pilihan dan kuota terbatas.',
    className: 'text-base leading-relaxed text-ink',
  },
  {
    name: 'Small',
    spec: 'Plus Jakarta Sans 400 · 0.875rem',
    usage: 'Keterangan, teks bantu, label.',
    sample: 'Pesanan ditutup 2 jam sebelum jadwal antar.',
    className: 'text-sm leading-relaxed text-muted',
  },
  {
    name: 'Kicker',
    spec: 'Plus Jakarta Sans 700 · 0.75rem · +0.14em',
    usage: 'Label section dan kategori.',
    sample: 'Tersedia Hari Ini',
    className: 'text-kicker font-bold uppercase text-terracotta',
  },
  {
    name: 'Price',
    spec: 'Plus Jakarta Sans 800 · tabular-nums',
    usage: 'Harga, subtotal, total.',
    sample: 'Rp28.000',
    className: 'text-2xl font-extrabold tracking-tight tabular-nums text-ink',
  },
];

export const SPACE_SCALE = [
  { step: '1', px: 4 },
  { step: '2', px: 8 },
  { step: '3', px: 12 },
  { step: '4', px: 16 },
  { step: '5', px: 20 },
  { step: '6', px: 24 },
  { step: '8', px: 32 },
  { step: '10', px: 40 },
  { step: '12', px: 48 },
  { step: '16', px: 64 },
];

export const RADIUS_SCALE = [
  { token: 'rounded-xs', value: '6px', usage: 'Tag kecil, checkbox', className: 'rounded-xs' },
  { token: 'rounded-sm', value: '8px', usage: 'Stempel menu', className: 'rounded-sm' },
  { token: 'rounded-md', value: '10px', usage: 'Petak ikon kecil', className: 'rounded-md' },
  { token: 'rounded-lg', value: '12px', usage: 'Badge persegi, thumbnail', className: 'rounded-lg' },
  { token: 'rounded-xl', value: '16px', usage: 'Input, area catatan', className: 'rounded-xl' },
  { token: 'rounded-2xl', value: '20px', usage: 'Kartu, panel', className: 'rounded-2xl' },
  { token: 'rounded-3xl', value: '28px', usage: 'Dialog, panel besar', className: 'rounded-3xl' },
  { token: 'rounded-pill', value: '999px', usage: 'Tombol, chip, stepper', className: 'rounded-pill' },
];

export const SHADOW_SCALE = [
  { token: 'shadow-xs', usage: 'Sisipan halus (stepper)' },
  { token: 'shadow-card', usage: 'Kartu diam' },
  { token: 'shadow-lift', usage: 'Kartu hover, popover' },
  { token: 'shadow-cta', usage: 'Tombol utama (glow cokelat sangrai)' },
  { token: 'shadow-overlay', usage: 'Dialog dan sheet' },
];

export const MOTION = {
  durations: [
    { token: 'instan', value: '100ms', usage: 'Umpan balik tekan' },
    { token: 'cepat', value: '150ms', usage: 'Hover warna dan border' },
    { token: 'dasar', value: '220ms', usage: 'Dialog, fade, tab' },
    { token: 'lambat', value: '320ms', usage: 'Sheet, panel geser' },
    { token: 'perlahan', value: '480ms', usage: 'Masuk hero, stagger' },
  ],
  easings: [
    { token: 'ease-out-soft', value: 'cubic-bezier(0.22, 1, 0.36, 1)', usage: 'Masuk dan hover' },
    { token: 'ease-in-soft', value: 'cubic-bezier(0.4, 0, 1, 1)', usage: 'Keluar' },
    { token: 'ease-snap', value: 'cubic-bezier(0.2, 0, 0, 1)', usage: 'Perpindahan cepat' },
    { token: 'ease-spring', value: 'cubic-bezier(0.34, 1.56, 0.64, 1)', usage: 'Lencana jumlah' },
  ],
  rules: [
    'Gerakkan hanya transform dan opacity. Jangan animasikan lebar, tinggi, atau position.',
    'Satu momen koreografi per tampilan. Hero beranda boleh mewah; halaman lain tenang.',
    'Hormati prefers-reduced-motion: semua transisi dan animasi berhenti.',
    'Umpan balik tekan memakai skala 0.98, bukan perubahan tata letak.',
  ],
};

export const BREAKPOINTS = [
  { name: 'base', width: '360px+', grid: '4 kolom', gutter: '16px', note: 'Tata letak ponsel, navigasi bawah' },
  { name: 'sm', width: '640px+', grid: '4 kolom', gutter: '16px', note: 'Kartu produk mulai vertikal' },
  { name: 'md', width: '768px+', grid: '8 kolom', gutter: '24px', note: 'Formulir dua kolom' },
  { name: 'lg', width: '1024px+', grid: '12 kolom', gutter: '24px', note: 'Navigasi atas penuh, sidebar admin' },
  { name: 'xl', width: '1280px+', grid: '12 kolom', gutter: '24px', note: 'Konten maksimal 1200px' },
];

export const ACCESSIBILITY_RULES = [
  'Kontras teks minimal 4,5:1. Semua pasangan warna di halaman ini sudah dihitung dan dicatat.',
  'Cincin fokus dua nada (krem + terakota) berlaku untuk semua elemen fokus, di latar terang maupun cokelat sangrai.',
  'Target sentuh minimal 44px. Tombol kecil tetap memiliki area tekan yang lapang.',
  'Setiap input punya label yang terlihat, bukan hanya placeholder. Galat dihubungkan lewat aria-describedby.',
  'Status tidak pernah disampaikan lewat warna saja: selalu ada ikon atau teks pendamping.',
  'Toast dan perubahan jumlah memakai aria-live. Dialog memerangkap fokus, menutup dengan Escape, dan mengembalikan fokus.',
  'prefers-reduced-motion dihormati di seluruh aplikasi.',
];

export const DO_DONT = [
  {
    do: 'Gunakan bg-white (warm surface) untuk kartu dan bg-canvas untuk halaman.',
    dont: 'Jangan memakai putih murni atau abu dingin; hangatkan dengan token netral.',
  },
  {
    do: 'Pakai text-white hanya di atas primary, terracotta, leaf, brick, atau info.',
    dont: 'Jangan menaruh teks putih di atas dusty rose atau saffron.',
  },
  {
    do: 'Beri satu aksi utama cokelat sangrai per layar.',
    dont: 'Jangan menumpuk dua tombol primary berdampingan.',
  },
  {
    do: 'Pakai stempel (Baru, Best Seller, Promo) maksimal satu per kartu.',
    dont: 'Jangan menumpuk banyak lencana hingga menutupi foto hidangan.',
  },
];

export const USAGE_SNIPPET = `import {
  Button, Badge, Card, Field, Input,
  QuantityStepper, EmptyState, Dialog,
} from './components/ui';

<Button variant="primary" size="md">Pesan Sekarang</Button>
<Badge tone="leaf" dot>Tersedia</Badge>`;
