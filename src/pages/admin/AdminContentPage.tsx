import { useState } from 'react';
import { Save, Plus, ExternalLink, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PromoBanner } from '../../types';

export function AdminContentPage() {
  const { content, marketplaceClicks, updateContent } = useApp();

  const [heroHeadline, setHeroHeadline] = useState(content.heroHeadline);
  const [heroDescription, setHeroDescription] = useState(content.heroDescription);
  const [aboutTitle, setAboutTitle] = useState(content.aboutTitle);
  const [aboutStory, setAboutStory] = useState(content.aboutStory);
  const [contactPhone, setContactPhone] = useState(content.contactPhone);
  const [contactWhatsapp, setContactWhatsapp] = useState(content.contactWhatsapp);
  const [contactEmail, setContactEmail] = useState(content.contactEmail);
  const [storeAddress, setStoreAddress] = useState(content.storeAddress);
  const [operationalHoursText, setOperationalHoursText] = useState(content.operationalHoursText);
  const [instagramHandle, setInstagramHandle] = useState(content.instagramHandle);
  const [shopeeFoodUrl, setShopeeFoodUrl] = useState(content.shopeeFoodUrl);
  const [shopeeFoodActive, setShopeeFoodActive] = useState(content.shopeeFoodActive);
  const [goFoodUrl, setGoFoodUrl] = useState(content.goFoodUrl);
  const [goFoodActive, setGoFoodActive] = useState(content.goFoodActive);
  const [banners, setBanners] = useState<PromoBanner[]>(content.banners);

  const shopeeClicks = marketplaceClicks.filter((c) => c.platform === 'SHOPEEFOOD').length;
  const goFoodClicks = marketplaceClicks.filter((c) => c.platform === 'GOFOOD').length;

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    updateContent({
      heroHeadline,
      heroDescription,
      aboutTitle,
      aboutStory,
      contactPhone,
      contactWhatsapp,
      contactEmail,
      storeAddress,
      operationalHoursText,
      instagramHandle,
      shopeeFoodUrl,
      shopeeFoodActive,
      goFoodUrl,
      goFoodActive,
      banners,
    });
  };

  const addBanner = () => {
    setBanners((prev) => [
      ...prev,
      {
        id: `ban-${Date.now()}`,
        title: 'Promo Paket Spesial Mingguan',
        subtitle: 'Pesan paket keluarga lebih hemat untuk makan bersama di rumah.',
        ctaLabel: 'Lihat Menu',
        ctaLink: '/menu',
        badgeText: 'PROMO',
        isActive: true,
        sortOrder: prev.length + 1,
      },
    ]);
  };

  const updateBanner = (id: string, patch: Partial<PromoBanner>) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const removeBanner = (id: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Content Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Kelola teks Hero, Banner Promosi, Cerita Tentang Kami, Kontak, dan Link Marketplace (ShopeeFood & GoFood).
          </p>
        </div>
        <button
          type="submit"
          className="self-start sm:self-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Semua Konten</span>
        </button>
      </div>

      {/* Hero Section */}
      <div className="bg-white rounded-2xl border border-line p-5 space-y-4">
        <h2 className="text-base font-bold text-ink">Hero Homepage</h2>
        <div>
          <label className="block text-xs font-bold text-ink mb-1">Headline Utama</label>
          <input
            type="text"
            value={heroHeadline}
            onChange={(e) => setHeroHeadline(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-line text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-ink mb-1">Deskripsi Hero</label>
          <textarea
            rows={2}
            value={heroDescription}
            onChange={(e) => setHeroDescription(e.target.value)}
            className="w-full p-3 rounded-xl border border-line text-sm"
          />
        </div>
      </div>

      {/* Promo Banners */}
      <div className="bg-white rounded-2xl border border-line p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink">Banner Promosi</h2>
          <button
            type="button"
            onClick={addBanner}
            className="px-3.5 py-1.5 rounded-md border border-line text-xs font-bold text-ink hover:border-primary inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Banner</span>
          </button>
        </div>

        <div className="space-y-3">
          {banners.map((b) => (
            <div
              key={b.id}
              className="p-4 rounded-xl bg-canvas border border-line space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-primary">Banner #{b.sortOrder}</span>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                    <input
                      type="checkbox"
                      checked={b.isActive}
                      onChange={(e) => updateBanner(b.id, { isActive: e.target.checked })}
                      className="accent-primary"
                    />
                    Aktif
                  </label>
                  <button
                    type="button"
                    onClick={() => removeBanner(b.id)}
                    className="p-1 text-[#C0504D]"
                    title="Hapus banner"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={b.badgeText}
                  onChange={(e) => updateBanner(b.id, { badgeText: e.target.value })}
                  placeholder="Badge (cth: PROMO)"
                  className="h-9 px-3 rounded-lg border border-line bg-white text-xs font-bold"
                />
                <input
                  type="text"
                  value={b.title}
                  onChange={(e) => updateBanner(b.id, { title: e.target.value })}
                  placeholder="Judul banner"
                  className="h-9 px-3 rounded-lg border border-line bg-white text-xs md:col-span-2"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={b.subtitle}
                  onChange={(e) => updateBanner(b.id, { subtitle: e.target.value })}
                  placeholder="Subjudul"
                  className="h-9 px-3 rounded-lg border border-line bg-white text-xs md:col-span-2"
                />
                <input
                  type="text"
                  value={b.ctaLabel}
                  onChange={(e) => updateBanner(b.id, { ctaLabel: e.target.value })}
                  placeholder="Teks tombol CTA"
                  className="h-9 px-3 rounded-lg border border-line bg-white text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* About & Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-line p-5 space-y-3">
          <h2 className="text-base font-bold text-ink">Tentang Kami (About Us)</h2>
          <div>
            <label className="block text-xs font-bold text-ink mb-1">Judul Bagian</label>
            <input
              type="text"
              value={aboutTitle}
              onChange={(e) => setAboutTitle(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-line text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-ink mb-1">Cerita Usaha</label>
            <textarea
              rows={5}
              value={aboutStory}
              onChange={(e) => setAboutStory(e.target.value)}
              className="w-full p-3 rounded-xl border border-line text-sm"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5 space-y-3">
          <h2 className="text-base font-bold text-ink">Kontak, Alamat & Jam Operasional</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-ink mb-1">Telepon</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-line text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1">WhatsApp</label>
              <input
                type="text"
                value={contactWhatsapp}
                onChange={(e) => setContactWhatsapp(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-line text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-ink mb-1">Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-line text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1">Instagram</label>
              <input
                type="text"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-line text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-ink mb-1">Jam Operasional</label>
            <input
              type="text"
              value={operationalHoursText}
              onChange={(e) => setOperationalHoursText(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-line text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-ink mb-1">Alamat Dapur / Pickup</label>
            <textarea
              rows={2}
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-line text-xs"
            />
          </div>
        </div>
      </div>

      {/* Marketplace Links (BR-22 Redirect-only) */}
      <div className="bg-white rounded-2xl border border-line p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-ink">
              Kanal Redirect Marketplace (BR-22)
            </h2>
            <p className="text-xs text-muted">
              ShopeeFood & GoFood hanya berfungsi sebagai tombol redirect keluar; transaksi diproses di aplikasi mitra masing-masing.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold tabular-nums">
            <span className="px-3 py-1 rounded-lg bg-canvas border border-line text-ink">
              ShopeeFood: {shopeeClicks} klik
            </span>
            <span className="px-3 py-1 rounded-lg bg-canvas border border-line text-ink">
              GoFood: {goFoodClicks} klik
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-line space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-ink inline-flex items-center gap-1.5">
                <ExternalLink className="w-4 h-4 text-[#EE4D2D]" />
                ShopeeFood
              </span>
              <label className="flex items-center gap-1.5 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={shopeeFoodActive}
                  onChange={(e) => setShopeeFoodActive(e.target.checked)}
                  className="accent-primary"
                />
                Tampilkan
              </label>
            </div>
            <input
              type="url"
              value={shopeeFoodUrl}
              onChange={(e) => setShopeeFoodUrl(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-line text-xs font-mono"
            />
          </div>

          <div className="p-4 rounded-xl border border-line space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-ink inline-flex items-center gap-1.5">
                <ExternalLink className="w-4 h-4 text-[#00AA13]" />
                GoFood
              </span>
              <label className="flex items-center gap-1.5 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={goFoodActive}
                  onChange={(e) => setGoFoodActive(e.target.checked)}
                  className="accent-primary"
                />
                Tampilkan
              </label>
            </div>
            <input
              type="url"
              value={goFoodUrl}
              onChange={(e) => setGoFoodUrl(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-line text-xs font-mono"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
