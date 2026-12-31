import type { DeliveryMethodCode, Order, OrderStatus } from '../types';

export const FINAL_ORDER_STATUSES: OrderStatus[] = [
  'SELESAI',
  'DIBATALKAN',
  'KEDALUWARSA',
  'TIDAK_DIAMBIL',
];

/** Posisi status pada alur normal. Status gagal tidak punya posisi. */
export const ORDER_STEP_INDEX: Partial<Record<OrderStatus, number>> = {
  MENUNGGU_PEMBAYARAN: 0,
  PEMBAYARAN_BERHASIL: 1,
  DIKONFIRMASI: 1,
  DIPROSES: 2,
  SIAP_DIAMBIL: 3,
  DIKIRIM: 3,
  SELESAI: 4,
};

export interface OrderFlowStep {
  key: string;
  label: string;
  hint: string;
}

export function getOrderFlowSteps(serviceType: DeliveryMethodCode): OrderFlowStep[] {
  return [
    { key: 'bayar', label: 'Pembayaran', hint: 'Pembayaran terverifikasi' },
    { key: 'konfirmasi', label: 'Konfirmasi', hint: 'Dikonfirmasi oleh dapur' },
    { key: 'masak', label: 'Dimasak', hint: 'Disiapkan di dapur' },
    serviceType === 'PICKUP'
      ? { key: 'siap', label: 'Siap diambil', hint: 'Siap diambil di dapur' }
      : { key: 'kirim', label: 'Dikirim', hint: 'Dalam pengiriman' },
    { key: 'selesai', label: 'Selesai', hint: 'Pesanan selesai' },
  ];
}

export function isActiveOrder(order: Order) {
  return !FINAL_ORDER_STATUSES.includes(order.status);
}

export function sortOrdersNewestFirst(orders: Order[]) {
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function relativeTimeID(iso: string, now: number = Date.now()) {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const diffMinutes = Math.max(0, Math.floor((now - time) / 60000));
  if (diffMinutes < 1) return 'Baru saja';
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  const hours = Math.floor(diffMinutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Kemarin';
  if (days < 7) return `${days} hari lalu`;
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(iso));
}

export function formatClockID(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(date);
}

/** Waktu kejadian terakhir yang tercatat pada riwayat status. */
export function latestStatusEvent(order: Order) {
  return order.statusHistory[order.statusHistory.length - 1];
}

/** Status pertama yang pernah dicapai sebuah tahap alur (untuk cap waktu linimasa). */
export function firstEventReachingStep(order: Order, stepIndex: number) {
  return order.statusHistory.find(
    (entry) => (ORDER_STEP_INDEX[entry.toStatus] ?? -1) >= stepIndex
  );
}
