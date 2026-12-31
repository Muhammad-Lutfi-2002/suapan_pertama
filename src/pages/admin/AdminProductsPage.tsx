import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Archive, Eye } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import { formatRupiah, formatShortDateID } from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Product } from '../../types';

export function AdminProductsPage() {
  const {
    products,
    categories,
    getProductAvailability,
    archiveProduct,
    saveProduct,
  } = useApp();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [previewProd, setPreviewProd] = useState<Product | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Product | null>(null);

  const visibleProducts = products
    .filter((p) => !p.isArchived)
    .filter((p) => {
      if (query && !p.name.toLowerCase().includes(query.toLowerCase())) return false;
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (statusFilter === 'active' && !p.isActive) return false;
      if (statusFilter === 'inactive' && p.isActive) return false;
      return true;
    });

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title">Menu Management</h1>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            Kelola master produk makanan, harga normal, mode ketersediaan, dan status tayang.
          </p>
        </div>
        <ButtonLink to="/admin/products/create" size="lg" className="w-full sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Menu Baru</span>
        </ButtonLink>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3.5 sm:p-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <label htmlFor="admin-product-search" className="sr-only">
            Cari nama menu
          </label>
          <input
            id="admin-product-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama menu..."
            className="h-12 w-full rounded-xl border border-line pl-10 pr-3 text-base sm:text-sm lg:h-11"
          />
        </div>
        <label htmlFor="admin-product-category" className="sr-only">
          Filter kategori
        </label>
        <select
          id="admin-product-category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-12 rounded-xl border border-line bg-white px-3 text-base sm:text-sm lg:h-11"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <label htmlFor="admin-product-status" className="sr-only">
          Filter status
        </label>
        <select
          id="admin-product-status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-12 rounded-xl border border-line bg-white px-3 text-base sm:text-sm lg:h-11"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
      </div>

      {/* Mobile: record cards */}
      <div className="space-y-3 md:hidden">
        {visibleProducts.length === 0 && (
          <p className="rounded-2xl border border-line bg-white p-6 text-center text-sm text-muted">
            Tidak ada menu yang cocok dengan filter.
          </p>
        )}
        {visibleProducts.map((p) => {
          const cat = categories.find((c) => c.id === p.categoryId);
          const avail = getProductAvailability(p.id, TODAY_DATE);
          return (
            <article key={p.id} className="rounded-2xl border border-line bg-white p-3.5">
              <div className="flex gap-3">
                <FoodImage
                  src={p.image}
                  alt={p.name}
                  className="h-16 w-16 shrink-0 rounded-xl border border-line object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold leading-snug text-ink">{p.name}</p>
                    <button
                      type="button"
                      onClick={() => saveProduct({ ...p, isActive: !p.isActive })}
                      aria-pressed={p.isActive}
                      className={`shrink-0 rounded-full px-3 text-[11px] font-bold transition-colors ${
                        p.isActive
                          ? 'min-h-11 bg-leaf-soft text-leaf-strong'
                          : 'min-h-11 bg-sunken text-muted'
                      }`}
                    >
                      {p.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {cat?.name || '-'} · {p.availabilityMode}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
                    <div>
                      <p className="text-sm font-bold tabular-nums text-ink">
                        {formatRupiah(p.basePrice)}
                      </p>
                      {p.promoPrice && (
                        <p className="text-[11px] font-medium text-leaf-strong">
                          Promo: {formatRupiah(p.promoPrice)}
                        </p>
                      )}
                    </div>
                    <p className="text-[11px] font-bold tabular-nums text-muted">
                      Stok hari ini {avail.available}/{avail.quotaTotal}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <Button variant="secondary" size="sm" onClick={() => setPreviewProd(p)} className="px-2">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lihat</span>
                </Button>
                <ButtonLink
                  to={`/admin/products/${p.id}/edit`}
                  variant="secondary"
                  size="sm"
                  className="px-2"
                >
                  <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </ButtonLink>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setArchiveTarget(p)}
                  className="border-brick/40 px-2 text-brick hover:border-brick hover:bg-error-soft hover:text-brick"
                >
                  <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Arsip</span>
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop: table */}
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-canvas text-xs font-bold text-muted">
              <tr>
                <th className="px-4 py-3 text-left">Produk</th>
                <th className="px-4 py-3 text-left">Kategori</th>
                <th className="px-4 py-3 text-right">Harga</th>
                <th className="px-4 py-3 text-right">Stok Hari Ini</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Ditambahkan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleProducts.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                const avail = getProductAvailability(p.id, TODAY_DATE);
                return (
                  <tr key={p.id} className="transition-colors hover:bg-canvas/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <FoodImage
                          src={p.image}
                          alt={p.name}
                          className="h-9 w-12 shrink-0 rounded-lg border border-line object-cover"
                        />
                        <div>
                          <p className="font-bold text-ink">{p.name}</p>
                          <p className="text-[11px] text-muted">{p.availabilityMode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{cat?.name || '-'}</td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">
                      {formatRupiah(p.basePrice)}
                      {p.promoPrice && (
                        <span className="block text-[11px] font-medium text-leaf-strong">
                          Promo: {formatRupiah(p.promoPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-bold tabular-nums">
                      {avail.available} / {avail.quotaTotal}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => saveProduct({ ...p, isActive: !p.isActive })}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                          p.isActive
                            ? 'bg-leaf-soft text-leaf-strong'
                            : 'bg-sunken text-muted'
                        }`}
                      >
                        {p.isActive ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums text-muted">
                      {formatShortDateID(p.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewProd(p)}
                          aria-label={`Pratinjau ${p.name}`}
                          className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:text-primary"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          aria-label={`Edit ${p.name}`}
                          className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:text-primary"
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(p)}
                          aria-label={`Arsipkan ${p.name}`}
                          className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:text-brick"
                        >
                          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Modal */}
      {previewProd && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau ${previewProd.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewProd(null);
          }}
        >
          <div className="max-h-[92dvh] w-full max-w-md overflow-hidden overflow-y-auto rounded-t-3xl border border-line bg-white shadow-xl sm:rounded-2xl">
            <div className="aspect-[4/3]">
              <FoodImage src={previewProd.image} alt={previewProd.name} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-2 p-4 sm:p-5">
              <h3 className="text-lg font-bold text-ink">{previewProd.name}</h3>
              <p className="text-base font-extrabold tabular-nums text-primary">
                {formatRupiah(previewProd.basePrice)}
              </p>
              <p className="text-xs leading-relaxed text-muted">{previewProd.description}</p>
              <p className="text-xs leading-relaxed text-ink">
                <strong>Komposisi:</strong> {previewProd.ingredients}
              </p>
              <div className="flex justify-end pt-3">
                <Button onClick={() => setPreviewProd(null)}>Tutup</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(archiveTarget)}
        title={`Arsipkan ${archiveTarget?.name}?`}
        description="Menu akan disembunyikan dari katalog customer, namun riwayat pesanan terdahulu tetap tersimpan utuh (BR-18)."
        confirmLabel="Arsipkan Menu"
        variant="danger"
        onCancel={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveProduct(archiveTarget.id);
          setArchiveTarget(null);
        }}
      />
    </div>
  );
}
