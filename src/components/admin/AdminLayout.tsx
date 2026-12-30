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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo, BrandLockup } from '../common/BrandLogo';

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
    logoutAdmin,
    updateSettings,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!adminSession) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-line max-w-md w-full p-8 text-center space-y-4">
          <div className="flex justify-center">
            <span className="inline-flex rounded-2xl border border-line bg-canvas px-5 py-4">
              <BrandLockup className="h-28 w-auto" />
            </span>
          </div>
          <h1 className="text-xl font-bold text-ink">Sesi Admin Diperlukan</h1>
          <p className="text-sm text-muted">
            Silakan masuk terlebih dahulu untuk mengakses Admin Dashboard Suapan Pertama.
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="w-full py-2.5 rounded-full bg-primary text-white text-sm font-bold"
          >
            Ke Halaman Login Admin
          </button>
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
          className="hidden lg:flex p-1.5 rounded-lg text-muted hover:bg-primary-soft hover:text-ink"
        >
          {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-muted"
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
                      `flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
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
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-muted hover:bg-canvas hover:text-ink"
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
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-brick hover:bg-brick-soft"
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
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex bg-ink/40">
          <aside className="w-64 h-full">{SidebarContent}</aside>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-line px-4 md:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka sidebar admin"
              className="lg:hidden p-2 rounded-lg text-ink hover:bg-primary-soft"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted truncate">
              <Link to="/admin/dashboard" className="font-semibold hover:text-primary">
                Admin
              </Link>
              {pathSegments.map((seg, i) => (
                <span key={i} className="inline-flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span
                    className={
                      i === pathSegments.length - 1 ? 'font-bold text-ink' : ''
                    }
                  >
                    {BREADCRUMB_MAP[seg] || seg}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => updateSettings({ isStoreOpen: !settings.isStoreOpen })}
              className={`px-3 py-1.5 rounded-md text-xs font-bold border transition-colors whitespace-nowrap ${
                settings.isStoreOpen
                  ? 'bg-leaf-soft text-leaf-strong border-leaf/30'
                  : 'bg-brick-soft text-brick border-brick/30'
              }`}
            >
              {settings.isStoreOpen ? 'Toko Buka' : 'Toko Tutup'}
            </button>

            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-ink leading-none">{adminSession.name}</p>
              <p className="text-[10px] font-semibold text-primary mt-0.5">{adminSession.role}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 max-w-[1400px] w-full mx-auto">
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}
