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
    bg: 'bg-[#FBE3B0]',
    text: 'text-[#4A362C]',
    border: 'border-[#E6C37A]',
    description: 'Selesaikan pembayaran sebelum batas waktu berakhir.',
  },
  PEMBAYARAN_BERHASIL: {
    label: 'Pembayaran Diterima',
    bg: 'bg-[#E5F2EB]',
    text: 'text-[#2F7A5A]',
    border: 'border-[#B8DEC8]',
    description: 'Pembayaran terverifikasi, menunggu konfirmasi dapur.',
  },
  DIKONFIRMASI: {
    label: 'Pesanan Dikonfirmasi',
    bg: 'bg-[#EEE2D3]',
    text: 'text-[#33221C]',
    border: 'border-[#B9787A]',
    description: 'Pesanan terjadwal masuk ke antrean produksi dapur.',
  },
  DIPROSES: {
    label: 'Sedang Dimasak',
    bg: 'bg-[#F7F1E6]',
    text: 'text-[#6E2432]',
    border: 'border-[#6E2432]',
    description: 'Dapur Suapan Pertama sedang menyiapkan hidangan Anda.',
  },
  SIAP_DIAMBIL: {
    label: 'Siap Diambil',
    bg: 'bg-[#6E2432]',
    text: 'text-white',
    border: 'border-[#6E2432]',
    description: 'Pesanan telah siap. Tunjukkan kode pickup saat pengambilan.',
  },
  DIKIRIM: {
    label: 'Dalam Pengiriman',
    bg: 'bg-[#6E2432]',
    text: 'text-white',
    border: 'border-[#6E2432]',
    description: 'Pesanan sedang dalam perjalanan menuju alamat tujuan.',
  },
  SELESAI: {
    label: 'Selesai',
    bg: 'bg-[#4F6B45]',
    text: 'text-white',
    border: 'border-[#4F6B45]',
    description: 'Pesanan telah diterima dengan baik. Terima kasih!',
  },
  DIBATALKAN: {
    label: 'Dibatalkan',
    bg: 'bg-[#FDECEC]',
    text: 'text-[#B3261E]',
    border: 'border-[#F2B8B5]',
    description: 'Pesanan dibatalkan.',
  },
  KEDALUWARSA: {
    label: 'Kedaluwarsa',
    bg: 'bg-[#F2ECE9]',
    text: 'text-[#6B5A4E]',
    border: 'border-[#D9CCC7]',
    description: 'Batas waktu pembayaran terlewati.',
  },
  TIDAK_DIAMBIL: {
    label: 'Tidak Diambil',
    bg: 'bg-[#FDECEC]',
    text: 'text-[#B3261E]',
    border: 'border-[#F2B8B5]',
    description: 'Pesanan pickup melewati batas waktu pengambilan.',
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; bg: string; text: string }
> = {
  PENDING: { label: 'Pending', bg: 'bg-[#FBE3B0]', text: 'text-[#4A362C]' },
  BERHASIL: { label: 'Paid', bg: 'bg-[#E5F2EB]', text: 'text-[#2F7A5A]' },
  GAGAL: { label: 'Failed', bg: 'bg-[#FDECEC]', text: 'text-[#B3261E]' },
  KEDALUWARSA: { label: 'Expired', bg: 'bg-[#F2ECE9]', text: 'text-[#6B5A4E]' },
  DIBATALKAN: { label: 'Cancelled', bg: 'bg-[#FDECEC]', text: 'text-[#B3261E]' },
  MISMATCH: { label: 'Mismatch', bg: 'bg-[#FDECEC]', text: 'text-[#B3261E]' },
  REFUND_REQUIRED: { label: 'Refund Required', bg: 'bg-[#FBE3B0]', text: 'text-[#B3261E]' },
  REFUNDED: { label: 'Refunded', bg: 'bg-[#EAF1F6]', text: 'text-[#3A6585]' },
};

export const DELIVERY_STATUS_META: Record<
  DeliveryStatus,
  { label: string; customerLabel: string; bg: string; text: string }
> = {
  UNASSIGNED: {
    label: 'Belum Ada Kurir',
    customerLabel: 'Menunggu penugasan kurir',
    bg: 'bg-[#FBE3B0]',
    text: 'text-[#4A362C]',
  },
  COURIER_REQUESTED: {
    label: 'Mencari Kurir',
    customerLabel: 'Mencari kurir terdekat',
    bg: 'bg-[#EEE2D3]',
    text: 'text-[#33221C]',
  },
  COURIER_ASSIGNED: {
    label: 'Kurir Ditugaskan',
    customerLabel: 'Kurir sudah ditugaskan',
    bg: 'bg-[#EAF1F6]',
    text: 'text-[#3A6585]',
  },
  AT_PICKUP: {
    label: 'Kurir di Dapur',
    customerLabel: 'Kurir tiba di dapur kami',
    bg: 'bg-[#EAF1F6]',
    text: 'text-[#3A6585]',
  },
  PICKED_UP: {
    label: 'Dijemput Kurir',
    customerLabel: 'Pesanan dibawa kurir',
    bg: 'bg-[#EEE2D3]',
    text: 'text-[#6E2432]',
  },
  ON_DELIVERY: {
    label: 'Dalam Pengiriman',
    customerLabel: 'Dalam perjalanan ke alamat Anda',
    bg: 'bg-[#6E2432]',
    text: 'text-white',
  },
  DELIVERED: {
    label: 'Terkirim',
    customerLabel: 'Pesanan sudah tiba',
    bg: 'bg-[#E5F2EB]',
    text: 'text-[#2F7A5A]',
  },
  FAILED: {
    label: 'Gagal Antar',
    customerLabel: 'Pengiriman mengalami kendala',
    bg: 'bg-[#FDECEC]',
    text: 'text-[#B3261E]',
  },
  RETURNED: {
    label: 'Dikembalikan',
    customerLabel: 'Pesanan dikembalikan ke dapur',
    bg: 'bg-[#FDECEC]',
    text: 'text-[#B3261E]',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    customerLabel: 'Pengiriman dibatalkan',
    bg: 'bg-[#F2ECE9]',
    text: 'text-[#6B5A4E]',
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
