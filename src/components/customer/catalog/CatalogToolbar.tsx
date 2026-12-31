import { useState } from 'react';
import { Check, LayoutGrid, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category } from '../../../types';
import { Button, IconButton } from '../../ui/Button';
import { Chip, ChipRail } from '../../ui/Chip';
import { Select } from '../../ui/Field';
import { Dialog } from '../../ui/Dialog';
import {
  LABEL_OPTIONS,
  SORT_OPTIONS,
  getCategoryIcon,
  type LabelFilter,
  type SortOption,
} from './catalogConfig';

interface CatalogToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  categories: Category[];
  categoryCounts: Record<string, number>;
  totalProductCount: number;
  selectedCategory: string;
  onCategoryChange: (slug: string) => void;
  selectedLabel: LabelFilter;
  onLabelChange: (label: LabelFilter) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onlyAvailable: boolean;
  onOnlyAvailableChange: (value: boolean) => void;
  onReset: () => void;
  resultCount: number;
}

export function CatalogToolbar({
  query,
  onQueryChange,
  categories,
  categoryCounts,
  totalProductCount,
  selectedCategory,
  onCategoryChange,
  selectedLabel,
  onLabelChange,
  sortBy,
  onSortChange,
  onlyAvailable,
  onOnlyAvailableChange,
  onReset,
  resultCount,
}: CatalogToolbarProps) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const activeSheetFilters =
    (selectedLabel !== 'all' ? 1 : 0) + (sortBy !== 'popular' ? 1 : 0) + (onlyAvailable ? 1 : 0);

  return (
    <div className="catalog-toolbar border-y border-line bg-white/95 backdrop-blur-md xl:sticky xl:top-16 xl:z-30">
      <div className="container-page py-3 md:py-4">
        <div className="flex items-center gap-2.5 md:gap-3">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="catalog-search" className="sr-only">
              Cari menu, lauk, atau bahan
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Cari menu, lauk, atau bahan..."
              className="h-12 w-full rounded-xl border border-line bg-canvas/50 pl-10 pr-12 text-sm text-ink placeholder:text-muted/70 transition-colors duration-150 focus:border-primary focus:bg-white [&::-webkit-search-cancel-button]:hidden lg:h-11"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Hapus pencarian"
                className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors duration-150 hover:bg-tint hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="hidden w-44 shrink-0 lg:block">
            <Select
              value={selectedLabel}
              onChange={(e) => onLabelChange(e.target.value as LabelFilter)}
              aria-label="Filter label menu"
              className="w-full text-sm font-medium"
            >
              {LABEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="hidden w-[11.5rem] shrink-0 lg:block">
            <Select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Urutkan menu"
              className="w-full text-sm font-medium"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <Chip
            selected={onlyAvailable}
            onClick={() => onOnlyAvailableChange(!onlyAvailable)}
            icon={
              onlyAvailable ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : undefined
            }
            className="hidden h-11 lg:inline-flex"
          >
            Tersedia saja
          </Chip>

          <span className="relative shrink-0 lg:hidden">
            <IconButton
              variant="secondary"
              size="icon"
              label="Saring menu"
              onClick={() => setSheetOpen(true)}
              aria-haspopup="dialog"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </IconButton>
            {activeSheetFilters > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-primary px-1.5 text-[11px] font-bold tabular-nums text-white"
              >
                {activeSheetFilters}
              </span>
            )}
          </span>
        </div>

        <ChipRail className="mt-3" role="group" aria-label="Filter kategori">
          <Chip
            selected={selectedCategory === 'all'}
            onClick={() => onCategoryChange('all')}
            count={totalProductCount}
            icon={<LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Semua
          </Chip>
          {categories.map((category) => {
            const Icon = getCategoryIcon(category.icon);
            return (
              <Chip
                key={category.id}
                selected={selectedCategory === category.slug}
                onClick={() => onCategoryChange(category.slug)}
                count={categoryCounts[category.id] ?? 0}
                icon={<Icon className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                {category.name}
              </Chip>
            );
          })}
        </ChipRail>
      </div>

      <Dialog
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        variant="sheet-bottom"
        title="Saring Menu"
        description="Pilih label, urutan, dan ketersediaan hidangan."
        footer={
          <>
            <Button variant="secondary" onClick={onReset} className="sm:mr-auto">
              Reset
            </Button>
            <Button onClick={() => setSheetOpen(false)}>
              Lihat {resultCount} hidangan
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <div>
            <p id="sheet-label-heading" className="text-sm font-semibold text-ink">
              Label menu
            </p>
            <div
              role="group"
              aria-labelledby="sheet-label-heading"
              className="mt-2.5 flex flex-wrap gap-2"
            >
              {LABEL_OPTIONS.map((option) => (
                <Chip
                  key={option.value}
                  selected={selectedLabel === option.value}
                  onClick={() => onLabelChange(option.value)}
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="sheet-sort" className="text-sm font-semibold text-ink">
              Urutkan menu
            </label>
            <Select
              id="sheet-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="mt-2.5 w-full text-sm font-medium"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <p id="sheet-availability-heading" className="text-sm font-semibold text-ink">
              Ketersediaan
            </p>
            <div className="mt-2.5">
              <Chip
                selected={onlyAvailable}
                onClick={() => onOnlyAvailableChange(!onlyAvailable)}
                icon={
                  onlyAvailable ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : undefined
                }
              >
                Tersedia saja
              </Chip>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Sembunyikan menu yang kuotanya sudah habis pada tanggal layanan terpilih.
              </p>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
