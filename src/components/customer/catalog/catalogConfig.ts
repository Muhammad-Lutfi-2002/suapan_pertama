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

const SORT_PARAMS: Record<SortOption, string | null> = {
  popular: null,
  newest: 'terbaru',
  price_asc: 'harga-terendah',
  price_desc: 'harga-tertinggi',
  rating: 'rating',
};

export function sortOptionParam(value: SortOption): string | null {
  return SORT_PARAMS[value];
}

export function normalizeSortOption(value: string | null): SortOption {
  if (value === 'terbaru' || value === 'newest') return 'newest';
  if (value === 'harga-terendah' || value === 'price_asc') return 'price_asc';
  if (value === 'harga-tertinggi' || value === 'price_desc') return 'price_desc';
  if (value === 'rating') return 'rating';
  return 'popular';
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

export function normalizeServiceDate(value: string | null): string {
  return SERVICE_DATE_OPTIONS.some((option) => option.date === value)
    ? (value as string)
    : TODAY_DATE;
}

export function serviceDateParam(date: string): string | null {
  return date === TODAY_DATE ? null : date;
}

export interface CatalogFilters {
  query: string;
  category: string;
  label: LabelFilter;
  onlyAvailable: boolean;
  sortBy: SortOption;
  date: string;
}

export function parseCatalogFilters(
  params: URLSearchParams,
  isKnownCategory?: (slug: string) => boolean
): CatalogFilters {
  const category = params.get('kategori') || 'all';
  return {
    query: params.get('q') ?? '',
    category:
      category === 'all' || !isKnownCategory || isKnownCategory(category) ? category : 'all',
    label: normalizeLabelFilter(params.get('label')),
    onlyAvailable: params.get('tersedia') === '1',
    sortBy: normalizeSortOption(params.get('urutkan')),
    date: normalizeServiceDate(params.get('tanggal')),
  };
}

export function serializeCatalogFilters(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  if (filters.category !== 'all') params.set('kategori', filters.category);
  if (filters.label !== 'all') params.set('label', filters.label);
  if (filters.onlyAvailable) params.set('tersedia', '1');
  const sortParam = sortOptionParam(filters.sortBy);
  if (sortParam) params.set('urutkan', sortParam);
  const dateParam = serviceDateParam(filters.date);
  if (dateParam) params.set('tanggal', dateParam);
  return params;
}
