import { Suspense } from 'react';
import { PageLoader } from '../common/PageLoader';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  CalendarDays,
  Sparkles,
  FolderTree,
  ClipboardList,
  CreditCard,
  Boxes,
  Truck,
  TicketPercent,
  Users,
  MessageSquareHeart,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../common/BrandLogo';
import { NotificationBell } from '../common/NotificationBell';
import { NotificationCenter } from '../common/NotificationCenter';
import { Button } from '../ui/Button';

const BREADCRUMB_MAP: Record<string, string> = {
  dashboard: 'Dashboard Overview',
  products: 'Menu Management',
  create: 'Tambah Menu',
  edit: 'Edit Menu',
  categories: 'Category Management',
  'today-menu': "Today's Menu",
  'new-arrivals': 'New Arrivals',
  orders: 'Order Management',
  payments: 'Payment Management',
  inventory: 'Inventory Management',
  deliveries: 'Delivery Management',
  promotions: 'Promotion Management',
  customers: 'Customer Management',
  reviews: 'Review Management',
  content: 'Content Management',
  analytics: 'Sales Analytics',
  settings: 'Settings',
};

export function AdminLayout() {
  const {
    adminSession,
    orders,
    deliveries,
    inventory,
    settings,
    notifications,
    logoutAdmin,
    updateSettings,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const adminUnread = notifications.filter((n) => n.audience === 'admin' && !n.readAt).length;

  if (!adminSession) {
    return (
      <div className="min-h-dvh bg-canvas flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md text-center animate-fade-up">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <span className="mx-auto mt-10 grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="mt-5 text-kicker font-bold uppercase text-terracotta">
            Portal Admin
          </p>
          <h1 className="mt-2 font-editorial text-[2rem] font-medium leading-tight text-ink">
            Sesi admin diperlukan
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-muted">
            Halaman ini hanya terbuka setelah Anda masuk dengan akun staf Suapan
            Pertama. Sesi mungkin belum dimulai atau sudah berakhir.
          </p>
          <div className="mt-7 flex flex-col gap-2.5">
            <Button
              type="button"
              size="lg"
              fullWidth
              onClick={() =>
                navigate('/admin/login', {
                  state: { from: `${location.pathname}${location.search}` },
                })
              }
            >
              Masuk ke Portal Admin
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Link
              to="/"
              className="inline-flex h-11 items-center justify-center rounded-pill text-sm font-semibold text-muted transition-colors hover:text-primary"
            >
              Kembali ke customer website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'PEMBAYARAN_BERHASIL' || o.status === 'DIKONFIRMASI'
  ).length;
  const unassignedDeliveriesCount = deliveries.filter(
    (d) => d.methodCode !== 'PICKUP' && d.status === 'UNASSIGNED'
  ).length;
  const lowStockCount = inventory.filter(
    (i) => i.quotaTotal - i.soldQty - i.reservedQty <= i.minStock
  ).length;

  const navGroups = [
    {
      label: 'Ringkasan',
      items: [
        { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      ],
    },
    {
      label: 'Operasional',
      items: [
        { to: '/admin/orders', icon: ClipboardList, label: 'Pesanan', badge: pendingOrdersCount },
        { to: '/admin/deliveries', icon: Truck, label: 'Pengiriman', badge: unassignedDeliveriesCount },
        { to: '/admin/today-menu', icon: CalendarDays, label: 'Menu Hari Ini' },
        { to: '/admin/inventory', icon: Boxes, label: 'Stok & Kuota', badge: lowStockCount },
      ],
    },
    {
      label: 'Katalog',
      items: [
        { to: '/admin/products', icon: UtensilsCrossed, label: 'Daftar Menu' },
        { to: '/admin/categories', icon: FolderTree, label: 'Kategori' },
        { to: '/admin/new-arrivals', icon: Sparkles, label: 'Menu Terbaru' },
      ],
    },
    {
      label: 'Keuangan',
      items: [
        { to: '/admin/payments', icon: CreditCard, label: 'Pembayaran' },
        { to: '/admin/analytics', icon: BarChart3, label: 'Laporan Penjualan' },
      ],
    },
    {
      label: 'Pemasaran & Konten',
      items: [
        { to: '/admin/promotions', icon: TicketPercent, label: 'Promosi & Voucher' },
        { to: '/admin/reviews', icon: MessageSquareHeart, label: 'Ulasan & Testimoni' },
        { to: '/admin/content', icon: FileText, label: 'Konten Website' },
      ],
    },
    {
      label: 'Pelanggan & Sistem',
      items: [
        { to: '/admin/customers', icon: Users, label: 'Pelanggan' },
        { to: '/admin/settings', icon: Settings, label: 'Pengaturan' },
      ],
    },
  ];

  const pathSegments = location.pathname.split('/').filter(Boolean).slice(1);

  const SidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-line">
      <div className="h-16 px-4 border-b border-line flex items-center justify-between gap-2 shrink-0">
        {!sidebarCollapsed && <BrandLogo compact />}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((v) => !v)}
          aria-label="Perkecil atau perluas sidebar"
          className="hidden lg:flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-ink"
        >
          {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup sidebar admin"
          className="lg:hidden grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-primary-soft"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!sidebarCollapsed && (
              <p className="px-3 mb-1.5 text-[11px] font-bold text-muted">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    title={item.label}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors ${
                        isActive
                          ? 'bg-primary-soft text-primary'
                          : 'text-ink hover:bg-canvas'
                      }`
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </div>
                    {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md bg-primary text-white text-[10px] font-bold tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-line space-y-1.5">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-muted hover:bg-canvas hover:text-ink"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {!sidebarCollapsed && <span>Lihat Customer Website</span>}
        </Link>
        <button
          type="button"
          onClick={() => {
            logoutAdmin();
            navigate('/admin/login');
          }}
          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-brick hover:bg-error-soft"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!sidebarCollapsed && <span>Keluar</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="admin-mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex bg-ink/45 lg:hidden"
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigasi admin"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
              className="h-full w-[min(19rem,86vw)] pb-[env(safe-area-inset-bottom)] shadow-overlay"
            >
              {SidebarContent}
            </motion.aside>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup sidebar admin"
              className="flex-1"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-surface px-3 sm:gap-4 sm:px-4 md:h-16 md:px-6">
          <div className="flex min-w-0 items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka sidebar admin"
              className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-primary-soft lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 truncate text-xs text-muted">
              <Link to="/admin/dashboard" className="hidden font-semibold hover:text-primary sm:inline">
                Admin
              </Link>
              {pathSegments.map((seg, i) => (
                <span key={i} className="inline-flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className={i === pathSegments.length - 1 ? 'font-bold text-ink' : ''}>
                    {BREADCRUMB_MAP[seg] || seg}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ isStoreOpen: !settings.isStoreOpen })}
              aria-pressed={settings.isStoreOpen}
              className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-bold transition-colors ${
                settings.isStoreOpen
                  ? 'border-leaf/30 bg-leaf-soft text-leaf-strong'
                  : 'border-brick/30 bg-error-soft text-brick'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${settings.isStoreOpen ? 'bg-leaf' : 'bg-brick'}`}
                aria-hidden="true"
              />
              <span className="sm:hidden">{settings.isStoreOpen ? 'Buka' : 'Tutup'}</span>
              <span className="hidden sm:inline">{settings.isStoreOpen ? 'Toko Buka' : 'Toko Tutup'}</span>
            </button>

            <NotificationBell unread={adminUnread} onClick={() => setNotificationsOpen(true)} />

            <div className="hidden text-right md:block">
              <p className="text-xs font-bold leading-none text-ink">{adminSession.name}</p>
              <p className="mt-0.5 text-[10px] font-semibold text-primary">{adminSession.role}</p>
            </div>
          </div>
        </header>

        <main className="admin-main mx-auto w-full max-w-[1400px] flex-1 p-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-4 md:p-6">
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </main>
      </div>

      <NotificationCenter
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        audience="admin"
      />
    </div>
  );
}
