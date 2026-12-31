import { lazy, Suspense, useEffect } from 'react';
import { PageLoader } from './components/common/PageLoader';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/common/ToastContainer';
import { scheduleScrollTriggerRefresh } from './utils/gsapSetup';

// Layouts
import { CustomerLayout } from './components/customer/CustomerLayout';
import { AdminLayout } from './components/admin/AdminLayout';

// Customer Pages
import { HomePage } from './pages/customer/HomePage';
const MenuCatalogPage = lazy(() => import('./pages/customer/MenuCatalogPage').then((m) => ({ default: m.MenuCatalogPage })));
const TodayMenuPage = lazy(() => import('./pages/customer/TodayMenuPage').then((m) => ({ default: m.TodayMenuPage })));
const ProductDetailPage = lazy(() => import('./pages/customer/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const CartPage = lazy(() => import('./pages/customer/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const PaymentPage = lazy(() => import('./pages/customer/PaymentPage').then((m) => ({ default: m.PaymentPage })));
const OrderPlacedPage = lazy(() => import('./pages/customer/OrderPlacedPage').then((m) => ({ default: m.OrderPlacedPage })));
const OrdersPage = lazy(() => import('./pages/customer/OrdersPage').then((m) => ({ default: m.OrdersPage })));
const OrderTrackingDetailPage = lazy(() => import('./pages/customer/OrderTrackingDetailPage').then((m) => ({ default: m.OrderTrackingDetailPage })));
const ProfilePage = lazy(() => import('./pages/customer/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AboutPage = lazy(() => import('./pages/customer/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/customer/ContactPage').then((m) => ({ default: m.ContactPage })));

// Admin Pages
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })));
const AdminProductFormPage = lazy(() => import('./pages/admin/AdminProductFormPage').then((m) => ({ default: m.AdminProductFormPage })));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })));
const AdminTodayMenuPage = lazy(() => import('./pages/admin/AdminTodayMenuPage').then((m) => ({ default: m.AdminTodayMenuPage })));
const AdminNewArrivalsPage = lazy(() => import('./pages/admin/AdminNewArrivalsPage').then((m) => ({ default: m.AdminNewArrivalsPage })));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })));
const AdminPaymentsPage = lazy(() => import('./pages/admin/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage })));
const AdminInventoryPage = lazy(() => import('./pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage })));
const AdminDeliveriesPage = lazy(() => import('./pages/admin/AdminDeliveriesPage').then((m) => ({ default: m.AdminDeliveriesPage })));
const AdminPromotionsPage = lazy(() => import('./pages/admin/AdminPromotionsPage').then((m) => ({ default: m.AdminPromotionsPage })));
const AdminCustomersPage = lazy(() => import('./pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage })));
const AdminReviewsPage = lazy(() => import('./pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage })));
const AdminContentPage = lazy(() => import('./pages/admin/AdminContentPage').then((m) => ({ default: m.AdminContentPage })));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));

// Design Foundation
const DesignSystemPage = lazy(() => import('./pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const titles: Record<string, string> = { menu: 'Menu', 'menu-hari-ini': 'Menu Hari Ini', cart: 'Keranjang', checkout: 'Checkout', payment: 'Pembayaran', 'order-confirmation': 'Pesanan Dibuat', orders: 'Pesanan', profile: 'Akun', about: 'Tentang Kami', contact: 'Kontak', admin: 'Admin', 'design-system': 'Fondasi Visual' };
    const title = titles[pathname.split('/')[1]];
    document.title = title ? `${title} | Suapan Pertama` : 'Suapan Pertama — Masakan Rumahan & Katering Harian';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    return scheduleScrollTriggerRefresh(100);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Design Foundation Reference */}
          <Route path="/design-system" element={<DesignSystemPage />} />

          {/* Customer Website Routes */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuCatalogPage />} />
            <Route path="/menu/:id" element={<ProductDetailPage />} />
            <Route path="/menu-hari-ini" element={<TodayMenuPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation/:orderId" element={<OrderPlacedPage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/payment/:orderId" element={<PaymentPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderTrackingDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Admin Login */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Admin Dashboard Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/create" element={<AdminProductFormPage />} />
            <Route path="products/:id/edit" element={<AdminProductFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="today-menu" element={<AdminTodayMenuPage />} />
            <Route path="new-arrivals" element={<AdminNewArrivalsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="deliveries" element={<AdminDeliveriesPage />} />
            <Route path="promotions" element={<AdminPromotionsPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
