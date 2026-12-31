import { Suspense, useEffect, useState } from 'react';
import { PageLoader } from '../common/PageLoader';
import { AnimatePresence, motion } from 'motion/react';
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
  BookOpen,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo, BrandLockup } from '../common/BrandLogo';
import { FoodImage } from '../common/FoodImage';
import { NotificationBell } from '../common/NotificationBell';
import { NotificationCenter } from '../common/NotificationCenter';
import { OrderNoticeStack } from '../common/OrderNoticeStack';
import { Button } from '../ui/Button';
import { formatRupiah, formatShortDateID } from '../../utils/format';

const NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/menu', label: 'Menu' },
  { to: '/menu-hari-ini', label: 'Menu Hari Ini' },
  { to: '/about', label: 'Tentang Kami' },
  { to: '/contact', label: 'Kontak' },
];

const MOBILE_DRAWER_LINKS = [
  { to: '/', label: 'Beranda', end: true, Icon: Home },
  { to: '/menu', label: 'Katalog Menu', Icon: UtensilsCrossed },
  { to: '/menu-hari-ini', label: 'Menu Hari Ini', Icon: Clock },
  { to: '/about', label: 'Tentang Dapur Kami', Icon: BookOpen },
  { to: '/contact', label: 'Hubungi Kami', Icon: Phone },
];

export function CustomerLayout() {
  const { pathname } = useLocation();
  const {
    cart,
    products,
    activeCustomer,
    content,
    settings,
    notifications,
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
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [showCartBar, setShowCartBar] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setShowCartBar(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setShowCartBar(window.scrollY > 140);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartBarVisible =
    totalCartItems > 0 &&
    ['/', '/menu', '/menu-hari-ini'].includes(pathname) &&
    showCartBar &&
    !searchOpen &&
    !mobileMenuOpen;
  const cartSubtotal = cart.reduce((sum, item) => {
    const avail = getProductAvailability(item.productId, item.serviceDate);
    return sum + avail.effectivePrice * item.quantity;
  }, 0);

  const customerUnread = notifications.filter((n) => n.audience === 'customer' && !n.readAt);
  const unreadOrderCount = customerUnread.filter(
    (n) => n.category === 'order' || n.category === 'payment'
  ).length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const query = searchQuery.trim();
    navigate(query ? `/menu?q=${encodeURIComponent(query)}` : '/menu');
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Store Closed / Paused Notice */}
      {(!settings.isStoreOpen || settings.isOrdersPaused) && (
        <div className="border-b border-saffron/30 bg-saffron-soft px-4 py-2 text-center text-xs font-medium text-ink md:text-sm">
          {settings.pauseMessage || 'Dapur sedang tutup sementara. Anda tetap dapat melihat menu untuk jadwal berikutnya.'}
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-1 px-3 sm:gap-2 sm:px-4 md:px-6 lg:h-16 lg:gap-4">
          {/* Zone 1: Brand Lockup */}
          <Link to="/" className="inline-flex min-h-11 shrink-0 items-center rounded-lg pr-1" aria-label="Suapan Pertama Beranda">
            <span className="lg:hidden">
              <BrandLogo compact />
            </span>
            <span className="hidden lg:inline-flex">
              <BrandLogo />
            </span>
          </Link>

          {/* Zone 2: Desktop Nav Links */}
          <nav className="hidden flex-1 items-center justify-center gap-6 lg:flex xl:gap-8" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `shrink-0 whitespace-nowrap border-b-2 pb-0.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted hover:text-ink'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Actions */}
          <div className="ml-auto flex items-center gap-0 sm:gap-0.5 lg:ml-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari menu"
              aria-expanded={searchOpen}
              className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-tint active:bg-sunken"
            >
              <Search className="h-5 w-5" />
            </button>

            <NotificationBell unread={customerUnread.length} onClick={() => setNotificationsOpen(true)} />

            <button
              type="button"
              onClick={() => setMiniCartOpen(true)}
              aria-label={
                totalCartItems > 0
                  ? `Buka keranjang belanja, ${totalCartItems} porsi`
                  : 'Buka keranjang belanja'
              }
              className="relative grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-tint active:bg-sunken"
            >
              <ShoppingBag className="h-5 w-5" />
              <AnimatePresence>
                {totalCartItems > 0 && (
                  <motion.span
                    key={totalCartItems}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                    className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold tabular-nums leading-none text-white ring-2 ring-white"
                  >
                    {totalCartItems > 99 ? '99+' : totalCartItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <span className="mx-1 hidden h-5 w-px bg-line sm:block" aria-hidden="true" />

            <Link
              to="/orders"
              className="hidden h-11 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-xs font-semibold text-muted transition-colors hover:bg-canvas hover:text-ink sm:inline-flex"
            >
              Pesanan Saya
            </Link>

            <Link
              to="/profile"
              className="hidden h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-hover sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              <span>{activeCustomer ? activeCustomer.name.split(' ')[0] : 'Masuk'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-tint active:bg-sunken lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              key="search-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-line bg-canvas"
            >
              <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-[1200px] gap-2 px-3 py-3 sm:px-4 md:px-6">
                <label htmlFor="header-search" className="sr-only">
                  Cari menu
                </label>
                <input
                  id="header-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari ayam bakar, soto betawi, nasi box..."
                  autoFocus
                  enterKeyHint="search"
                  className="h-12 flex-1 rounded-xl border border-line bg-surface px-4 text-base text-ink focus:border-primary focus:outline-none"
                />
                <Button type="submit" size="md" className="px-5">
                  Cari
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.button
                key="mobile-nav-backdrop"
                type="button"
                aria-label="Tutup menu navigasi"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-x-0 bottom-0 top-14 z-0 bg-ink/40 lg:hidden"
              />
              <motion.div
                key="mobile-nav-drawer"
                id="mobile-nav-drawer"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 top-full z-10 border-b border-line bg-surface px-3 pb-4 pt-2 shadow-lg lg:hidden"
              >
                <nav aria-label="Navigasi mobile" className="flex flex-col">
                  {MOBILE_DRAWER_LINKS.map(({ to, label, end, Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition-colors ${
                          isActive ? 'bg-primary-soft text-primary' : 'text-ink hover:bg-canvas'
                        }`
                      }
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                </nav>
                <div className="mt-2 flex items-center gap-2 border-t border-line pt-3">
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>{activeCustomer ? `Akun: ${activeCustomer.name.split(' ')[0]}` : 'Masuk / Daftar'}</span>
                  </Link>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line px-4 text-xs font-semibold text-muted transition-colors hover:border-primary hover:text-primary"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Admin</span>
                  </Link>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-0">
        <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-sunken pt-12 pb-28 lg:pb-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-4 md:grid-cols-2 md:px-6 lg:grid-cols-4">
          <div>
            <Link
              to="/"
              aria-label="Suapan Pertama Beranda"
              className="inline-flex rounded-2xl border border-line bg-canvas px-5 py-4 transition-colors hover:border-line-strong"
            >
              <BrandLockup className="h-28 w-auto" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Masakan rumahan hangat dari dapur keluarga dengan bahan segar pilihan, dimasak setiap pagi dalam kuota terbatas.
            </p>
            <p className="mt-4 text-xs font-medium leading-relaxed text-muted">
              QRIS · Virtual Account · ShopeePay
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-bold text-ink">Navigasi</h4>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link to="/menu" className="inline-flex min-h-11 items-center hover:text-primary md:min-h-0">Katalog Menu</Link></li>
              <li><Link to="/menu-hari-ini" className="inline-flex min-h-11 items-center hover:text-primary md:min-h-0">Menu Hari Ini</Link></li>
              <li><Link to="/orders" className="inline-flex min-h-11 items-center hover:text-primary md:min-h-0">Lacak Pesanan</Link></li>
              <li><Link to="/about" className="inline-flex min-h-11 items-center hover:text-primary md:min-h-0">Tentang Dapur Kami</Link></li>
              <li><Link to="/contact" className="inline-flex min-h-11 items-center hover:text-primary md:min-h-0">Hubungi Kami</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-bold text-ink">Kontak &amp; Operasional</h4>
            <ul className="space-y-2.5 text-sm text-muted">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{content.storeAddress}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-primary" />
                <span>{content.operationalHoursText}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span>WhatsApp: +{content.contactWhatsapp}</span>
              </li>
              <li className="flex items-center gap-2">
                <Instagram className="h-4 w-4 shrink-0 text-primary" />
                <span>{content.instagramHandle}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-bold text-ink">Pesan via Marketplace</h4>
            <p className="mb-3 text-xs leading-relaxed text-muted">
              Tautan pengalihan ke toko resmi kami. Harga, promo, dan pengiriman mengikuti ketentuan platform.
            </p>
            <div className="flex flex-col gap-2">
              {content.goFoodActive && (
                <a
                  href={content.goFoodUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMarketplaceClick('GOFOOD', 'footer')}
                  className="inline-flex min-h-11 items-center justify-between rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-primary"
                >
                  <span>GoFood</span>
                  <ExternalLink className="h-4 w-4 text-muted" />
                </a>
              )}
              {content.shopeeFoodActive && (
                <a
                  href={content.shopeeFoodUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMarketplaceClick('SHOPEEFOOD', 'footer')}
                  className="inline-flex min-h-11 items-center justify-between rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-primary"
                >
                  <span>ShopeeFood</span>
                  <ExternalLink className="h-4 w-4 text-muted" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-[1200px] flex-col items-center justify-between gap-4 border-t border-line px-4 pt-6 text-xs text-muted sm:flex-row md:px-6">
          <p>© 2026 Suapan Pertama Homemade Food &amp; Catering. Seluruh harga dalam Rupiah (IDR).</p>
          <div className="flex items-center gap-4">
            <Link
              to="/admin/dashboard"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Buka Admin Dashboard</span>
            </Link>
          </div>
        </div>
      </footer>

      {cartBarVisible && (
        <div className="cart-bar pointer-events-none fixed inset-x-3 bottom-[calc(var(--bottom-nav-offset)+0.5rem)] z-40 lg:hidden">
          <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <Link
              to="/cart"
              className="pointer-events-auto flex h-14 items-center justify-between rounded-2xl bg-primary px-4 text-sm font-semibold text-white shadow-cta transition-transform active:scale-[0.98]"
            >
              <span className="tabular-nums">{totalCartItems} porsi di keranjang</span>
              <span className="inline-flex items-center gap-1">
                Lihat keranjang
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </motion.div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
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
              `relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-primary' : 'text-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="tab"
                    className="absolute top-0 h-1 w-8 rounded-b-md bg-terracotta"
                  />
                )}
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {to === '/cart' && totalCartItems > 0 && (
                    <motion.span
                      key={totalCartItems}
                      initial={{ scale: 1.4 }}
                      animate={{ scale: 1 }}
                      className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold tabular-nums leading-none text-white"
                    >
                      {totalCartItems}
                    </motion.span>
                  )}
                  {to === '/orders' && unreadOrderCount > 0 && (
                    <motion.span
                      key={`unread-${unreadOrderCount}`}
                      initial={{ scale: 1.4 }}
                      animate={{ scale: 1 }}
                      className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold tabular-nums leading-none text-white"
                    >
                      {unreadOrderCount > 9 ? '9+' : unreadOrderCount}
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
      <AnimatePresence>
        {miniCartOpen && (
          <motion.div
            key="mini-cart"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[1px]"
          >
            <div className="flex-1" onClick={() => setMiniCartOpen(false)} aria-hidden="true" />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Keranjang belanja"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
              className="flex h-full w-full max-w-md flex-col border-l border-line bg-surface shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
                <div>
                  <h2 className="text-lg font-bold text-ink">Keranjang Belanja</h2>
                  <p className="text-xs text-muted">{totalCartItems} porsi dipilih</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMiniCartOpen(false)}
                  aria-label="Tutup keranjang"
                  className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-tint"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
                {cart.length === 0 ? (
                  <div className="py-12 text-center">
                    <ShoppingBag className="mx-auto mb-3 h-12 w-12 text-rose" />
                    <p className="text-base font-semibold text-ink">Keranjang Anda masih kosong</p>
                    <p className="mb-5 mt-1 text-sm text-muted">
                      Pilih masakan rumahan hangat favorit keluarga untuk hari ini.
                    </p>
                    <Button
                      onClick={() => {
                        setMiniCartOpen(false);
                        navigate('/menu-hari-ini');
                      }}
                    >
                      Lihat Menu Hari Ini
                    </Button>
                  </div>
                ) : (
                  cart.map((item) => {
                    const prod = products.find((p) => p.id === item.productId);
                    if (!prod) return null;
                    const avail = getProductAvailability(item.productId, item.serviceDate);
                    return (
                      <div key={item.id} className="flex gap-3 border-b border-line pb-4 last:border-b-0">
                        <FoodImage
                          src={prod.image}
                          alt={prod.name}
                          className="h-16 w-20 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/menu/${prod.id}`}
                              onClick={() => setMiniCartOpen(false)}
                              className="line-clamp-1 text-sm font-bold text-ink hover:text-primary"
                            >
                              {prod.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Hapus ${prod.name} dari keranjang`}
                              className="-mr-1.5 -mt-1.5 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-error-soft hover:text-brick"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-xs text-muted">
                            Jadwal: {formatShortDateID(item.serviceDate)}
                          </p>
                          {item.note && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                              Catatan: &ldquo;{item.note}&rdquo;
                            </p>
                          )}
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="text-sm font-bold tabular-nums text-ink">
                              {formatRupiah(avail.effectivePrice * item.quantity)}
                            </span>
                            <div className="inline-flex items-center rounded-full border border-line bg-canvas">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.id, item.quantity - 1)}
                                aria-label={`Kurangi jumlah ${prod.name}`}
                                className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:text-primary active:bg-primary-soft"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="min-w-5 text-center text-sm font-bold tabular-nums text-ink">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.id, item.quantity + 1)}
                                aria-label={`Tambah jumlah ${prod.name}`}
                                className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:text-primary active:bg-primary-soft"
                              >
                                <Plus className="h-4 w-4" />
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
                <div className="space-y-3 border-t border-line bg-canvas p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Subtotal Sementara</span>
                    <span className="text-lg font-bold tabular-nums text-ink">
                      {formatRupiah(cartSubtotal)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setMiniCartOpen(false);
                        navigate('/cart');
                      }}
                    >
                      Lihat Keranjang
                    </Button>
                    <Button
                      onClick={() => {
                        setMiniCartOpen(false);
                        navigate('/cart');
                      }}
                    >
                      Checkout
                    </Button>
                  </div>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <OrderNoticeStack />

      <NotificationCenter
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        audience="customer"
      />
    </div>
  );
}
