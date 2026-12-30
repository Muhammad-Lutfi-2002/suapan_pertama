import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  IMG_AYAM_BAKAR,
  IMG_HERO,
  IMG_NASI_BOX,
  IMG_SAYUR_ASEM,
  IMG_SNACK_TEA,
  IMG_SOTO_BETAWI,
} from '../../data/mockData';
import { AvailabilityMode, Product } from '../../types';
import { FoodImage } from '../../components/common/FoodImage';

const GALLERY_PRESETS = [
  { label: 'Ayam Bakar', url: IMG_AYAM_BAKAR },
  { label: 'Soto Betawi', url: IMG_SOTO_BETAWI },
  { label: 'Nasi Box', url: IMG_NASI_BOX },
  { label: 'Sayur Asem', url: IMG_SAYUR_ASEM },
  { label: 'Camilan & Teh', url: IMG_SNACK_TEA },
  { label: 'Hidangan Keluarga', url: IMG_HERO },
];

export function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, categories, saveProduct, showToast } = useApp();

  const existing = id ? products.find((p) => p.id === id) : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [categoryId, setCategoryId] = useState(existing?.categoryId || categories[0]?.id || '');
  const [basePrice, setBasePrice] = useState(String(existing?.basePrice || 30000));
  const [promoPrice, setPromoPrice] = useState(existing?.promoPrice ? String(existing.promoPrice) : '');
  const [shortDesc, setShortDesc] = useState(existing?.shortDesc || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [ingredients, setIngredients] = useState(existing?.ingredients || '');
  const [allergens, setAllergens] = useState(existing?.allergens || '');
  const [portionInfo, setPortionInfo] = useState(existing?.portionInfo || '1 porsi');
  const [spiceLevel, setSpiceLevel] = useState<Product['spiceLevel']>(existing?.spiceLevel || 'Sedang');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(String(existing?.prepTimeMinutes || 25));
  const [availabilityMode, setAvailabilityMode] = useState<AvailabilityMode>(
    existing?.availabilityMode || 'DAILY_QUOTA'
  );
  const [defaultDailyQuota, setDefaultDailyQuota] = useState(
    String(existing?.defaultDailyQuota || 20)
  );
  const [image, setImage] = useState(existing?.image || IMG_AYAM_BAKAR);
  const [isActive, setIsActive] = useState(existing?.isActive ?? true);

  const handleLocalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto maksimal 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Math.round(Number(basePrice));
    if (!name.trim() || numPrice <= 0) {
      showToast('Nama menu dan harga normal (> 0) wajib diisi.', 'error');
      return;
    }
    const numPromo = promoPrice ? Math.round(Number(promoPrice)) : undefined;

    saveProduct({
      id: existing?.id,
      categoryId,
      name: name.trim(),
      slug: name.trim().toLowerCase().replace(/\s+/g, '-'),
      shortDesc: shortDesc.trim() || description.trim().slice(0, 80),
      description: description.trim(),
      ingredients: ingredients.trim(),
      allergens: allergens.trim(),
      portionInfo: portionInfo.trim(),
      spiceLevel,
      prepTimeMinutes: Number(prepTimeMinutes) || 20,
      basePrice: numPrice,
      promoPrice: numPromo && numPromo > 0 ? numPromo : undefined,
      image,
      gallery: [image],
      availabilityMode,
      minQty: existing?.minQty ?? 1,
      maxQty: existing?.maxQty ?? 30,
      defaultDailyQuota: Number(defaultDailyQuota) || 15,
      isActive,
      isNew: existing?.isNew ?? true,
      newUntil: existing?.newUntil || '2026-12-31',
      newSortOrder: existing?.newSortOrder ?? 1,
      isBestSeller: existing?.isBestSeller ?? false,
      isRecommended: existing?.isRecommended ?? false,
    });
    navigate('/admin/products');
  };

  return (
    <div className="max-w-4xl space-y-5">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-primary"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Daftar Menu</span>
      </Link>

      <h1 className="page-title">
        {existing ? `Edit Menu: ${existing.name}` : 'Tambah Menu Baru'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-line p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Image Preview & Upload */}
          <div className="md:col-span-5 space-y-3">
            <label className="block text-xs font-bold text-ink">Foto Utama Produk (4:3)</label>
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-line bg-primary-soft">
              <FoodImage src={image} alt={name || 'Preview Menu'} className="w-full h-full object-cover" />
            </div>
            <label className="w-full py-2.5 px-4 rounded-xl border border-dashed border-primary text-xs font-bold text-primary flex items-center justify-center gap-2 cursor-pointer hover:bg-primary-soft">
              <Upload className="w-4 h-4" />
              <span>Unggah Foto Lokal (JPG/PNG/WebP)</span>
              <input type="file" accept="image/*" onChange={handleLocalUpload} className="hidden" />
            </label>
            <div>
              <p className="text-[11px] font-semibold text-muted mb-1.5">Atau pilih dari galeri dapur:</p>
              <div className="grid grid-cols-3 gap-1.5">
                {GALLERY_PRESETS.map((g) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => setImage(g.url)}
                    className={`p-1 rounded-lg border text-[10px] font-semibold truncate ${
                      image === g.url ? 'border-primary bg-primary-soft' : 'border-line'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Fields */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Nama Makanan <span className="text-brick">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-line text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Kategori</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Estimasi Siap (menit)</label>
                <input
                  type="number"
                  min={5}
                  value={prepTimeMinutes}
                  onChange={(e) => setPrepTimeMinutes(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Harga Normal (Rp) <span className="text-brick">*</span>
                </label>
                <input
                  type="number"
                  min={1000}
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Harga Promo (Opsional)</label>
                <input
                  type="number"
                  value={promoPrice}
                  onChange={(e) => setPromoPrice(e.target.value)}
                  placeholder="Kosongkan jika normal"
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Mode Stok</label>
                <select
                  value={availabilityMode}
                  onChange={(e) => setAvailabilityMode(e.target.value as AvailabilityMode)}
                  className="w-full h-10 px-2.5 rounded-xl border border-line text-xs bg-white"
                >
                  <option value="DAILY_QUOTA">Kuota Harian</option>
                  <option value="STOCK">Stok Umum</option>
                  <option value="MADE_TO_ORDER">Made to Order</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Kuota Default</label>
                <input
                  type="number"
                  min={1}
                  value={defaultDailyQuota}
                  onChange={(e) => setDefaultDailyQuota(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Level Pedas</label>
                <select
                  value={spiceLevel}
                  onChange={(e) => setSpiceLevel(e.target.value as Product['spiceLevel'])}
                  className="w-full h-10 px-2.5 rounded-xl border border-line text-xs bg-white"
                >
                  <option value="Tidak Pedas">Tidak Pedas</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Pedas">Pedas</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Deskripsi Singkat</label>
              <input
                type="text"
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-line text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Deskripsi Lengkap</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-xl border border-line text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Komposisi</label>
                <input
                  type="text"
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Alergen / Porsi</label>
                <input
                  type="text"
                  value={allergens}
                  onChange={(e) => setAllergens(e.target.value)}
                  placeholder="Contoh: Kacang, Kedelai"
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span>Aktifkan menu di katalog customer</span>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-line flex justify-end gap-3">
          <Link
            to="/admin/products"
            className="px-5 py-2.5 rounded-md border border-line text-xs font-bold text-muted"
          >
            Batal
          </Link>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold"
          >
            Simpan Menu
          </button>
        </div>
      </form>
    </div>
  );
}
