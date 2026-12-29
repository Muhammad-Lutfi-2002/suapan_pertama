import { DeliveryStatus, OrderStatus, PaymentStatus } from '../types';

export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount || 0));
  return `Rp${safe.toLocaleString('id-ID')}`;
}

export function formatDateID(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDateID(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeID(iso: string): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function normalizeWhatsapp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function isValidWhatsapp(phone: string): boolean {
  const normalized = normalizeWhatsapp(phone);
  return /^628\d{8,12}$/.test(normalized);
}

export function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(10000 + Math.random() * 89999));
  return `DR-${yy}${mm}${dd}-${rand}`;
}

export function generatePickupCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; bg: string; text: string; border: string; description: string }
> = {
  MENUNGGU_PEMBAYARAN: {
    label: 'Menunggu Pembayaran',
    bg: 'bg-saffron-soft',
    text: 'text-saffron-strong',
    border: 'border-saffron/40',
    description: 'Selesaikan pembayaran sebelum batas waktu berakhir.',
  },
  PEMBAYARAN_BERHASIL: {
    label: 'Pembayaran Diterima',
    bg: 'bg-leaf-soft',
    text: 'text-leaf-strong',
    border: 'border-leaf/30',
    description: 'Pembayaran terverifikasi, menunggu konfirmasi dapur.',
  },
  DIKONFIRMASI: {
    label: 'Pesanan Dikonfirmasi',
    bg: 'bg-primary-soft',
    text: 'text-primary',
    border: 'border-primary/25',
    description: 'Pesanan terjadwal masuk ke antrean produksi dapur.',
  },
  DIPROSES: {
    label: 'Sedang Dimasak',
    bg: 'bg-terracotta-soft',
    text: 'text-terracotta-hover',
    border: 'border-terracotta/30',
    description: 'Dapur Suapan Pertama sedang menyiapkan hidangan Anda.',
  },
  SIAP_DIAMBIL: {
    label: 'Siap Diambil',
    bg: 'bg-primary',
    text: 'text-white',
    border: 'border-primary',
    description: 'Pesanan telah siap. Tunjukkan kode pickup saat pengambilan.',
  },
  DIKIRIM: {
    label: 'Dalam Pengiriman',
    bg: 'bg-primary',
    text: 'text-white',
    border: 'border-primary',
    description: 'Pesanan sedang dalam perjalanan menuju alamat tujuan.',
  },
  SELESAI: {
    label: 'Selesai',
    bg: 'bg-leaf',
    text: 'text-white',
    border: 'border-leaf',
    description: 'Pesanan telah diterima dengan baik. Terima kasih!',
  },
  DIBATALKAN: {
    label: 'Dibatalkan',
    bg: 'bg-brick-soft',
    text: 'text-brick',
    border: 'border-brick/30',
    description: 'Pesanan dibatalkan.',
  },
  KEDALUWARSA: {
    label: 'Kedaluwarsa',
    bg: 'bg-tint',
    text: 'text-muted',
    border: 'border-line-strong',
    description: 'Batas waktu pembayaran terlewati.',
  },
  TIDAK_DIAMBIL: {
    label: 'Tidak Diambil',
    bg: 'bg-brick-soft',
    text: 'text-brick',
    border: 'border-brick/30',
    description: 'Pesanan pickup melewati batas waktu pengambilan.',
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; bg: string; text: string }
> = {
  PENDING: { label: 'Pending', bg: 'bg-saffron-soft', text: 'text-saffron-strong' },
  BERHASIL: { label: 'Paid', bg: 'bg-leaf-soft', text: 'text-leaf-strong' },
  GAGAL: { label: 'Failed', bg: 'bg-brick-soft', text: 'text-brick' },
  KEDALUWARSA: { label: 'Expired', bg: 'bg-tint', text: 'text-muted' },
  DIBATALKAN: { label: 'Cancelled', bg: 'bg-brick-soft', text: 'text-brick' },
  MISMATCH: { label: 'Mismatch', bg: 'bg-brick-soft', text: 'text-brick' },
  REFUND_REQUIRED: { label: 'Refund Required', bg: 'bg-saffron-soft', text: 'text-saffron-strong' },
  REFUNDED: { label: 'Refunded', bg: 'bg-info-soft', text: 'text-info' },
};

export const DELIVERY_STATUS_META: Record<
  DeliveryStatus,
  { label: string; customerLabel: string; bg: string; text: string }
> = {
  UNASSIGNED: {
    label: 'Belum Ada Kurir',
    customerLabel: 'Menunggu penugasan kurir',
    bg: 'bg-saffron-soft',
    text: 'text-saffron-strong',
  },
  COURIER_REQUESTED: {
    label: 'Mencari Kurir',
    customerLabel: 'Mencari kurir terdekat',
    bg: 'bg-primary-soft',
    text: 'text-primary',
  },
  COURIER_ASSIGNED: {
    label: 'Kurir Ditugaskan',
    customerLabel: 'Kurir sudah ditugaskan',
    bg: 'bg-info-soft',
    text: 'text-info',
  },
  AT_PICKUP: {
    label: 'Kurir di Dapur',
    customerLabel: 'Kurir tiba di dapur kami',
    bg: 'bg-info-soft',
    text: 'text-info',
  },
  PICKED_UP: {
    label: 'Dijemput Kurir',
    customerLabel: 'Pesanan dibawa kurir',
    bg: 'bg-primary-soft',
    text: 'text-primary',
  },
  ON_DELIVERY: {
    label: 'Dalam Pengiriman',
    customerLabel: 'Dalam perjalanan ke alamat Anda',
    bg: 'bg-primary',
    text: 'text-white',
  },
  DELIVERED: {
    label: 'Terkirim',
    customerLabel: 'Pesanan sudah tiba',
    bg: 'bg-leaf-soft',
    text: 'text-leaf-strong',
  },
  FAILED: {
    label: 'Gagal Antar',
    customerLabel: 'Pengiriman mengalami kendala',
    bg: 'bg-brick-soft',
    text: 'text-brick',
  },
  RETURNED: {
    label: 'Dikembalikan',
    customerLabel: 'Pesanan dikembalikan ke dapur',
    bg: 'bg-brick-soft',
    text: 'text-brick',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    customerLabel: 'Pengiriman dibatalkan',
    bg: 'bg-tint',
    text: 'text-muted',
  },
};

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  MENUNGGU_PEMBAYARAN: ['PEMBAYARAN_BERHASIL', 'DIBATALKAN', 'KEDALUWARSA'],
  PEMBAYARAN_BERHASIL: ['DIKONFIRMASI', 'DIBATALKAN'],
  DIKONFIRMASI: ['DIPROSES', 'DIBATALKAN'],
  DIPROSES: ['SIAP_DIAMBIL', 'DIKIRIM', 'DIBATALKAN'],
  SIAP_DIAMBIL: ['SELESAI', 'TIDAK_DIAMBIL'],
  DIKIRIM: ['SELESAI', 'DIBATALKAN'],
  SELESAI: [],
  DIBATALKAN: [],
  KEDALUWARSA: [],
  TIDAK_DIAMBIL: [],
};
