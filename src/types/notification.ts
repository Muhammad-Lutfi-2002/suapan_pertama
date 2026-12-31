import type { OrderStatus } from './index';

export type NotificationCategory = 'order' | 'payment' | 'promo' | 'account' | 'system';

export type NotificationTone = 'success' | 'error' | 'warning' | 'info';

export type ToastTone = NotificationTone | 'loading';

export type NotificationAudience = 'customer' | 'admin';

export interface AppNotification {
  id: string;
  audience: NotificationAudience;
  category: NotificationCategory;
  tone: NotificationTone;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
  link?: string;
  linkLabel?: string;
  /** Pesanan terkait, dipakai kartu notifikasi kontekstual pesanan. */
  orderId?: string;
  /** Status pesanan saat notifikasi dibuat. */
  orderStatus?: OrderStatus;
}

export interface ToastAction {
  label: string;
  to?: string;
}

export interface ToastMessage {
  id: string;
  type: ToastTone;
  title?: string;
  message: string;
  action?: ToastAction;
  /** Auto-dismiss delay in ms. 0 keeps the toast until dismissed. */
  duration?: number;
}

export interface ShowToastOptions {
  title?: string;
  action?: ToastAction;
  duration?: number;
  dedupeKey?: string;
}

export interface NotifyInput {
  audience?: NotificationAudience;
  category: NotificationCategory;
  tone: NotificationTone;
  title: string;
  message: string;
  link?: string;
  linkLabel?: string;
  orderId?: string;
  orderStatus?: OrderStatus;
  /** Mirror the notification as a toast. Defaults to true. */
  toast?: boolean;
}

export type PushPermissionState = 'unsupported' | 'default' | 'granted' | 'denied';
