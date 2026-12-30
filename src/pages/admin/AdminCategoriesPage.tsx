import { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  UtensilsCrossed,
  Flame,
  Leaf,
  Package,
  Users,
  Cookie,
  CupSoda,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Category } from '../../types';
import { ConfirmModal } from '../../components/common/ConfirmModal';

const ICON_OPTIONS = [
  { key: 'UtensilsCrossed', label: 'Piring & Sendok', Icon: UtensilsCrossed },
  { key: 'Flame', label: 'Masakan Hangat', Icon: Flame },
  { key: 'Leaf', label: 'Sayuran Segar', Icon: Leaf },
  { key: 'Package', label: 'Nasi Box', Icon: Package },
  { key: 'Users', label: 'Paket Keluarga', Icon: Users },
  { key: 'Cookie', label: 'Camilan', Icon: Cookie },
  { key: 'CupSoda', label: 'Minuman', Icon: CupSoda },
];

export function AdminCategoriesPage() {
  const { categories, products, saveCategory, deleteCategory } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [icon, setIcon] = useState('UtensilsCrossed');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const sortedCategories = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setIcon('UtensilsCrossed');
    setDescription('');
    setSortOrder(categories.length + 1);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setIcon(cat.icon);
    setDescription(cat.description);
    setSortOrder(cat.sortOrder);
    setIsActive(cat.isActive);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const computedSlug =
      slug.trim() ||
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    saveCategory({
      id: editing?.id,
      name: name.trim(),
      slug: computedSlug,
      icon,
      description: description.trim(),
      sortOrder,
      isActive,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Category Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Kelola kategori makanan agar pelanggan mudah menelusuri katalog menu.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="self-start sm:self-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-canvas border-b border-line text-xs font-bold text-muted">
              <tr>
                <th className="py-3 px-4 text-center">Urutan</th>
                <th className="py-3 px-4 text-left">Kategori</th>
                <th className="py-3 px-4 text-left">Deskripsi</th>
                <th className="py-3 px-4 text-right">Jumlah Menu</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sortedCategories.map((c) => {
                const iconDef = ICON_OPTIONS.find((i) => i.key === c.icon) || ICON_OPTIONS[0];
                const Icon = iconDef.Icon;
                const prodCount = products.filter((p) => p.categoryId === c.id && !p.isArchived).length;
                return (
                  <tr key={c.id} className="hover:bg-canvas/60">
                    <td className="py-3 px-4 text-center font-bold text-xs tabular-nums text-muted">
                      #{c.sortOrder}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary-soft flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-bold text-ink">{c.name}</p>
                          <p className="text-[11px] font-mono text-muted">/{c.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted max-w-xs">{c.description}</td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-ink">
                      {prodCount}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => saveCategory({ ...c, isActive: !c.isActive })}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                          c.isActive
                            ? 'bg-leaf-soft text-leaf-strong'
                            : 'bg-sunken text-muted'
                        }`}
                      >
                        {c.isActive ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          title="Edit"
                          className="p-1.5 rounded-lg border border-line text-muted hover:text-primary"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          title="Hapus"
                          className="p-1.5 rounded-lg border border-line text-muted hover:text-brick"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-line max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-ink">
              {editing ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h3>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Nama Kategori</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editing) {
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '')
                    );
                  }
                }}
                placeholder="Contoh: Sambal & Pelengkap"
                className="w-full h-10 px-3 rounded-xl border border-line text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Slug URL</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Urutan Tampil</label>
                <input
                  type="number"
                  min={1}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Math.max(1, Number(e.target.value)))}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">Ikon Kategori</label>
              <div className="grid grid-cols-4 gap-2">
                {ICON_OPTIONS.map((opt) => {
                  const Icon = opt.Icon;
                  const active = icon === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setIcon(opt.key)}
                      className={`p-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition-colors ${
                        active
                          ? 'bg-primary-soft border-primary text-primary'
                          : 'border-line text-muted hover:bg-canvas'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="truncate w-full text-center">{opt.label.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Deskripsi Singkat</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-xl border border-line text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-primary"
              />
              Aktifkan kategori di toko customer
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-md border border-line text-xs font-bold text-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-primary text-white text-xs font-bold"
              >
                Simpan Kategori
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus kategori "${deleteTarget?.name}"?`}
        description="Kategori hanya dapat dihapus jika tidak memiliki menu aktif di dalamnya."
        confirmLabel="Hapus Kategori"
        variant="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
