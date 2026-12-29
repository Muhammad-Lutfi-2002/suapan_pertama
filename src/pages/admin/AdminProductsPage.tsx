import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Archive, Eye } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TODAY_DATE } from '../../data/mockData';
import { formatRupiah, formatShortDateID } from '../../utils/format';
import { FoodImage } from '../../components/common/FoodImage';
import { ConfirmModal } from '../../components/common/ConfirmModal';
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
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Menu Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Kelola master produk makanan, harga normal, mode ketersediaan, dan status tayang.
          </p>
        </div>
        <Link
          to="/admin/products/create"
          className="self-start sm:self-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Menu Baru</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-line p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama menu..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-line text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 px-3 rounded-xl border border-line text-sm bg-white"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-10 px-3 rounded-xl border border-line text-sm bg-white"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
              <tr>
                <th className="py-3 px-4 text-left">Produk</th>
                <th className="py-3 px-4 text-left">Kategori</th>
                <th className="py-3 px-4 text-right">Harga</th>
                <th className="py-3 px-4 text-right">Stok Hari Ini</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-left">Ditambahkan</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleProducts.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                const avail = getProductAvailability(p.id, TODAY_DATE);
                return (
                  <tr key={p.id} className="hover:bg-canvas/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <FoodImage
                          src={p.image}
                          alt={p.name}
                          className="w-12 h-9 rounded-lg object-cover shrink-0 border border-line"
                        />
                        <div>
                          <p className="font-bold text-ink">{p.name}</p>
                          <p className="text-[11px] text-muted">{p.availabilityMode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted">{cat?.name || '-'}</td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums">
                      {formatRupiah(p.basePrice)}
                      {p.promoPrice && (
                        <span className="block text-[11px] font-medium text-[#4F6B45]">
                          Promo: {formatRupiah(p.promoPrice)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-xs font-bold tabular-nums">
                      {avail.available} / {avail.quotaTotal}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => saveProduct({ ...p, isActive: !p.isActive })}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                          p.isActive
                            ? 'bg-[#E5F2EB] text-[#2F7A5A]'
                            : 'bg-[#F2ECE9] text-muted'
                        }`}
                      >
                        {p.isActive ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted tabular-nums">
                      {formatShortDateID(p.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewProd(p)}
                          title="Preview"
                          className="p-1.5 rounded-lg border border-line text-muted hover:text-primary"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          title="Edit"
                          className="p-1.5 rounded-lg border border-line text-muted hover:text-primary"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(p)}
                          title="Arsipkan"
                          className="p-1.5 rounded-lg border border-line text-muted hover:text-[#C0504D]"
                        >
                          <Archive className="w-3.5 h-3.5" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="bg-white rounded-2xl border border-line max-w-md w-full overflow-hidden shadow-xl">
            <div className="aspect-[4/3]">
              <FoodImage src={previewProd.image} alt={previewProd.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 space-y-2">
              <h3 className="text-lg font-bold text-ink">{previewProd.name}</h3>
              <p className="text-base font-extrabold text-primary tabular-nums">
                {formatRupiah(previewProd.basePrice)}
              </p>
              <p className="text-xs text-muted">{previewProd.description}</p>
              <p className="text-xs text-ink">
                <strong>Komposisi:</strong> {previewProd.ingredients}
              </p>
              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setPreviewProd(null)}
                  className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
                >
                  Tutup
                </button>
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
