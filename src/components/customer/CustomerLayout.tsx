import { Suspense } from 'react';
import { PageLoader } from '../common/PageLoader';
import { useState } from 'react';
import { motion } from 'motion/react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  Home,
  UtensilsCrossed,
  ClipboardList,
  ShieldCheck,
  MapPin,
  Clock,
  Phone,
  Instagram,
  ExternalLink,
  Trash2,
  Plus,
  Minus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo, BrandLockup } from '../common/BrandLogo';
import { FoodImage } from '../common/FoodImage';
import { formatRupiah, formatShortDateID } from '../../utils/format';

export function CustomerLayout() {
  const { pathname } = useLocation();
  const {
    cart,
    products,
    activeCustomer,
    content,
    settings,
    getProductAvailability,
    updateCartQty,
    removeFromCart,
    trackMarketplaceClick,
  } = useApp();

  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [miniCartOpen, setMiniCartOpen] = useState(false);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => {
    const avail = getProductAvailability(item.productId, item.serviceDate);
    return sum + avail.effectivePrice * item.quantity;
  }, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/menu?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navLinks = [
    { to: '/', label: 'Beranda', end: true },
    { to: '/menu', label: 'Menu' },
    { to: '/menu-hari-ini', label: 'Menu Hari Ini' },
    { to: '/about', label: 'Tentang Kami' },
    { to: '/contact', label: 'Kontak' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Store Closed / Paused Notice */}
      {(!settings.isStoreOpen || settings.isOrdersPaused) && (
        <div className="bg-[#FBE3B0] text-ink text-xs md:text-sm py-2 px-4 text-center font-medium border-b border-line">
          {settings.pauseMessage || 'Dapur sedang tutup sementara. Anda tetap dapat melihat menu untuk jadwal berikutnya.'}
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-line">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-16 flex items-center gap-3 md:gap-4">
          {/* Zone 1: Brand Lockup */}
          <Link to="/" className="shrink-0 rounded-lg" aria-label="Suapan Pertama Beranda">
            <BrandLogo />
          </Link>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex flex-1 items-center justify-center gap-6 xl:gap-8" aria-label="Navigasi utama">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `text-sm font-semibold whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                    isActive
                      ? 'text-primary border-primary'
                      : 'text-muted border-transparent hover:text-ink'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Actions */}
          <div className="ml-auto lg:ml-0 flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari menu"
              aria-expanded={searchOpen}
              className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-tint transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setMiniCartOpen(true)}
              aria-label="Buka keranjang belanja"
              className="relative grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-tint transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartItems > 0 && (
                <span className="absolute -right-1 -top-1 min-w-[18px] h-[18px] px-1 rounded-full bg-terracotta text-white text-[10px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white">
                  {totalCartItems}
                </span>
              )}
            </button>

            <span className="hidden sm:block mx-1 h-5 w-px bg-line" aria-hidden="true" />

            <Link
              to="/orders"
              className="hidden sm:inline-flex h-10 items-center rounded-full px-3 text-xs font-semibold text-muted hover:bg-canvas hover:text-ink whitespace-nowrap shrink-0 transition-colors"
            >
              Pesanan Saya
            </Link>

            <Link
              to="/profile"
              className="hidden sm:inline-flex h-10 items-center gap-1.5 px-4 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5" />
              <span>{activeCustomer ? activeCustomer.name.split(' ')[0] : 'Masuk'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-tint transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-line bg-canvas px-4 py-3">
            <form onSubmit={handleSearchSubmit} className="max-w-[1200px] mx-auto flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari ayam bakar, soto betawi, nasi box..."
                autoFocus
                className="flex-1 h-11 px-4 rounded-xl bg-white border border-line text-base text-ink focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="px-5 h-11 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Cari
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-line bg-white px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive ? 'bg-tint text-primary' : 'text-ink hover:bg-canvas'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-line flex items-center justify-between gap-2">
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full bg-primary text-white text-sm font-semibold"
              >
                {activeCustomer ? `Akun: ${activeCustomer.name}` : 'Masuk / Daftar'}
              </Link>
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 rounded-md border border-line text-xs font-semibold text-muted"
              >
                Admin
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 lg:pb-0">
        <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-[#EDE3D2] border-t border-line pt-12 pb-24 lg:pb-12">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link
              to="/"
              aria-label="Suapan Pertama Beranda"
              className="inline-flex rounded-2xl border border-line bg-canvas px-5 py-4 transition-colors hover:border-line-strong"
            >
              <BrandLockup className="h-28 w-auto" />
            </Link>
            <p className="mt-4 text-sm text-muted leading-relaxed">
              Masakan rumahan hangat dari dapur keluarga dengan bahan segar pilihan, dimasak setiap pagi dalam kuota terbatas.
            </p>
            <p className="mt-4 text-xs font-medium leading-relaxed text-muted">
              QRIS · Virtual Account · ShopeePay
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-ink mb-3">Navigasi</h4>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link to="/menu" className="hover:text-primary">Katalog Menu</Link></li>
              <li><Link to="/menu-hari-ini" className="hover:text-primary">Menu Hari Ini</Link></li>
              <li><Link to="/orders" className="hover:text-primary">Lacak Pesanan</Link></li>
              <li><Link to="/about" className="hover:text-primary">Tentang Dapur Kami</Link></li>
              <li><Link to="/contact" className="hover:text-primary">Hubungi Kami</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-ink mb-3">Kontak &amp; Operasional</h4>
            <ul className="space-y-2.5 text-sm text-muted">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>{content.storeAddress}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <span>{content.operationalHoursText}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span>WhatsApp: +{content.contactWhatsapp}</span>
              </li>
              <li className="flex items-center gap-2">
                <Instagram className="w-4 h-4 text-primary shrink-0" />
                <span>{content.instagramHandle}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-ink mb-3">Pesan via Marketplace</h4>
            <p className="text-xs text-muted mb-3 leading-relaxed">
              Tautan pengalihan ke toko resmi kami. Harga, promo, dan pengiriman mengikuti ketentuan platform.
            </p>
            <div className="flex flex-col gap-2">
              {content.goFoodActive && (
                <a
                  href={content.goFoodUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMarketplaceClick('GOFOOD', 'footer')}
                  className="inline-flex items-center justify-between px-4 py-2 rounded-xl bg-white border border-line text-sm font-semibold text-ink hover:border-primary transition-colors"
                >
                  <span>GoFood</span>
                  <ExternalLink className="w-4 h-4 text-muted" />
                </a>
              )}
              {content.shopeeFoodActive && (
                <a
                  href={content.shopeeFoodUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMarketplaceClick('SHOPEEFOOD', 'footer')}
                  className="inline-flex items-center justify-between px-4 py-2 rounded-xl bg-white border border-line text-sm font-semibold text-ink hover:border-primary transition-colors"
                >
                  <span>ShopeeFood</span>
                  <ExternalLink className="w-4 h-4 text-muted" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 md:px-6 mt-10 pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© 2026 Suapan Pertama Homemade Food &amp; Catering. Seluruh harga dalam Rupiah (IDR).</p>
          <div className="flex items-center gap-4">
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Buka Admin Dashboard</span>
            </Link>
          </div>
        </div>
      </footer>

      {totalCartItems > 0 && ['/', '/menu', '/menu-hari-ini'].includes(pathname) && (
        <>
          <div className="h-16 lg:hidden" />
          <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="lg:hidden fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40">
            <Link to="/cart" className="flex h-12 items-center justify-between rounded-xl bg-primary px-4 text-sm font-semibold text-white active:scale-[0.98] transition-transform">
              <span className="tabular-nums">{totalCartItems} porsi di keranjang</span>
              <span>Lihat keranjang</span>
            </Link>
          </motion.div>
        </>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-line grid grid-cols-5 pb-[env(safe-area-inset-bottom)]"
      >
        {[
          { to: '/', label: 'Beranda', Icon: Home },
          { to: '/menu', label: 'Menu', Icon: UtensilsCrossed },
          { to: '/cart', label: 'Keranjang', Icon: ShoppingBag },
          { to: '/orders', label: 'Pesanan', Icon: ClipboardList },
          { to: '/profile', label: 'Akun', Icon: User },
        ].map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${isActive ? 'text-primary' : 'text-muted'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId="tab" className="absolute top-0 h-1 w-8 rounded-b-md bg-terracotta" />}
                <span className="relative">
                  <Icon className="w-5 h-5" />
                  {to === '/cart' && totalCartItems > 0 && (
                    <motion.span key={totalCartItems} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {totalCartItems}
                    </motion.span>
                  )}
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Slide-over Mini Cart Drawer */}
      {miniCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/35 backdrop-blur-[1px]">
          <div
            className="flex-1"
            onClick={() => setMiniCartOpen(false)}
            aria-hidden="true"
          />
          <aside className="w-full max-w-md bg-white h-full flex flex-col border-l border-line shadow-2xl">
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-ink">Keranjang Belanja</h2>
                <p className="text-xs text-muted">{totalCartItems} porsi dipilih</p>
              </div>
              <button
                type="button"
                onClick={() => setMiniCartOpen(false)}
                aria-label="Tutup keranjang"
                className="p-2 rounded-full hover:bg-tint text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-12 h-12 mx-auto text-[#B9787A] mb-3" />
                  <p className="text-base font-semibold text-ink">Keranjang Anda masih kosong</p>
                  <p className="text-sm text-muted mt-1 mb-5">
                    Pilih masakan rumahan hangat favorit keluarga untuk hari ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMiniCartOpen(false);
                      navigate('/menu-hari-ini');
                    }}
                    className="px-5 py-2.5 rounded-md bg-primary text-white text-sm font-semibold"
                  >
                    Lihat Menu Hari Ini
                  </button>
                </div>
              ) : (
                cart.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  if (!prod) return null;
                  const avail = getProductAvailability(item.productId, item.serviceDate);
                  return (
                    <div
                      key={item.id}
                      className="flex gap-3 pb-4 border-b border-line last:border-b-0"
                    >
                      <FoodImage
                        src={prod.image}
                        alt={prod.name}
                        className="w-20 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/menu/${prod.id}`}
                            onClick={() => setMiniCartOpen(false)}
                            className="text-sm font-bold text-ink hover:text-primary line-clamp-1"
                          >
                            {prod.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Hapus ${prod.name}`}
                            className="text-muted hover:text-[#C0504D] p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-muted mt-0.5">
                          Jadwal: {formatShortDateID(item.serviceDate)}
                        </p>
                        {item.note && (
                          <p className="text-xs text-muted mt-0.5 line-clamp-1">
                            Catatan: "{item.note}"
                          </p>
                        )}
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-sm font-bold text-ink tabular-nums">
                            {formatRupiah(avail.effectivePrice * item.quantity)}
                          </span>
                          <div className="inline-flex items-center border border-line rounded-full bg-canvas">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, item.quantity - 1)}
                              aria-label="Kurangi jumlah"
                              className="w-7 h-7 flex items-center justify-center text-ink hover:text-primary"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2 text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, item.quantity + 1)}
                              aria-label="Tambah jumlah"
                              className="w-7 h-7 flex items-center justify-center text-ink hover:text-primary"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-line bg-canvas space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Subtotal Sementara</span>
                  <span className="text-lg font-bold text-ink tabular-nums">
                    {formatRupiah(cartSubtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMiniCartOpen(false);
                      navigate('/cart');
                    }}
                    className="py-2.5 px-4 rounded-md border border-primary text-primary text-sm font-semibold hover:bg-white transition-colors"
                  >
                    Lihat Keranjang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMiniCartOpen(false);
                      navigate('/cart');
                    }}
                    className="py-2.5 px-4 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
