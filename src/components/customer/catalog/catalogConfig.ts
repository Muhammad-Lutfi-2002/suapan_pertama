import type { ComponentType } from 'react';
import {
  Cookie,
  CupSoda,
  Flame,
  Leaf,
  Package,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { DAY3_DATE, TODAY_DATE, TOMORROW_DATE } from '../../../data/mockData';

export type SortOption = 'popular' | 'newest' | 'price_asc' | 'price_desc' | 'rating';
export type LabelFilter = 'all' | 'baru' | 'bestseller' | 'promo';

export const LABEL_OPTIONS: { value: LabelFilter; label: string }[] = [
  { value: 'all', label: 'Semua Label' },
  { value: 'baru', label: 'Menu Baru' },
  { value: 'bestseller', label: 'Best Seller' },
  { value: 'promo', label: 'Sedang Promo' },
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'popular', label: 'Urutkan: Terlaris' },
  { value: 'newest', label: 'Urutkan: Terbaru' },
  { value: 'price_asc', label: 'Harga: Terendah' },
  { value: 'price_desc', label: 'Harga: Tertinggi' },
  { value: 'rating', label: 'Rating Tertinggi' },
];

export function labelFilterText(value: LabelFilter): string {
  if (value === 'baru') return 'Menu Baru';
  if (value === 'bestseller') return 'Best Seller';
  if (value === 'promo') return 'Sedang Promo';
  return '';
}

export function normalizeLabelFilter(value: string | null): LabelFilter {
  return value === 'baru' || value === 'bestseller' || value === 'promo' ? value : 'all';
}

const CATEGORY_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  UtensilsCrossed,
  Flame,
  Leaf,
  Package,
  Users,
  Cookie,
  CupSoda,
};

export function getCategoryIcon(icon: string) {
  return CATEGORY_ICONS[icon] ?? UtensilsCrossed;
}

export interface ServiceDateOption {
  date: string;
  relativeLabel: string;
  relativeLabelLower: string;
  fullLabel: string;
}

function formatServiceDate(dateStr: string) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export const SERVICE_DATE_OPTIONS: ServiceDateOption[] = (
  [
    { date: TODAY_DATE, relativeLabel: 'Hari ini' },
    { date: TOMORROW_DATE, relativeLabel: 'Besok' },
    { date: DAY3_DATE, relativeLabel: 'Lusa' },
  ] as const
).map(({ date, relativeLabel }) => ({
  date,
  relativeLabel,
  relativeLabelLower: relativeLabel.toLowerCase(),
  fullLabel: formatServiceDate(date),
}));
