import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Address,
  AuditLog,
  CartItem,
  Category,
  Courier,
  Customer,
  DailyMenu,
  Delivery,
  DeliveryMethodCode,
  DeliveryMethodConfig,
  DeliveryStatus,
  InventoryRecord,
  MarketplaceClick,
  Order,
  OrderStatus,
  Payment,
  PaymentMethod,
  Product,
  Review,
  ServiceArea,
  StockMovement,
  StoreContent,
  StoreSettings,
  Voucher,
} from '../types';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CATEGORIES,
  INITIAL_CONTENT,
  INITIAL_COURIERS,
  INITIAL_CUSTOMERS,
  INITIAL_DAILY_MENUS,
  INITIAL_DELIVERIES,
  INITIAL_DELIVERY_METHODS,
  INITIAL_INVENTORY,
  INITIAL_MARKETPLACE_CLICKS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SERVICE_AREAS,
  INITIAL_SETTINGS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_VOUCHERS,
  TODAY_DATE,
} from '../data/mockData';
import {
  generateOrderNumber,
  generatePickupCode,
  ORDER_TRANSITIONS,
} from '../utils/format';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export interface ProductAvailability {
  available: number;
  quotaTotal: number;
  soldQty: number;
  reservedQty: number;
  effectivePrice: number;
  basePrice: number;
  hasDiscount: boolean;
  isDailyMenu: boolean;
  dailyMenu?: DailyMenu;
  inventory?: InventoryRecord;
}

export interface CheckoutPayload {
  idempotencyKey: string;
  serviceDate: string;
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  isGuest: boolean;
  deliveryMethod: DeliveryMethodCode;
  zoneId?: string;
  addressText: string;
  recipientName: string;
  recipientPhone: string;
  courierNote?: string;
  slotLabel: string;
  customerNote?: string;
  voucherCode?: string;
  paymentMethod: PaymentMethod;
  paymentChannel: string;
}

interface AdminSession {
  email: string;
  name: string;
  role: 'ADMIN' | 'OWNER';
}

interface PersistedState {
  categories: Category[];
  products: Product[];
  dailyMenus: DailyMenu[];
  inventory: InventoryRecord[];
  stockMovements: StockMovement[];
  cart: CartItem[];
  customers: Customer[];
  activeCustomerId: string | null;
  orders: Order[];
  payments: Payment[];
  deliveries: Delivery[];
  deliveryMethods: DeliveryMethodConfig[];
  serviceAreas: ServiceArea[];
  couriers: Courier[];
  vouchers: Voucher[];
  reviews: Review[];
  content: StoreContent;
  settings: StoreSettings;
  auditLogs: AuditLog[];
  marketplaceClicks: MarketplaceClick[];
  adminSession: AdminSession | null;
}

const STORAGE_KEY = 'suapan_pertama_frontend_v1';

const defaultState: PersistedState = {
  categories: INITIAL_CATEGORIES,
  products: INITIAL_PRODUCTS,
  dailyMenus: INITIAL_DAILY_MENUS,
  inventory: INITIAL_INVENTORY,
  stockMovements: INITIAL_STOCK_MOVEMENTS,
  cart: [
    {
      id: 'ci-init-1',
      productId: 'prod-1',
      serviceDate: TODAY_DATE,
      quantity: 1,
      note: 'Sambal dipisah',
      priceRef: 35000,
    },
  ],
  customers: INITIAL_CUSTOMERS,
  activeCustomerId: 'cust-1',
  orders: INITIAL_ORDERS,
  payments: INITIAL_PAYMENTS,
  deliveries: INITIAL_DELIVERIES,
  deliveryMethods: INITIAL_DELIVERY_METHODS,
  serviceAreas: INITIAL_SERVICE_AREAS,
  couriers: INITIAL_COURIERS,
  vouchers: INITIAL_VOUCHERS,
  reviews: INITIAL_REVIEWS,
  content: INITIAL_CONTENT,
  settings: INITIAL_SETTINGS,
  auditLogs: INITIAL_AUDIT_LOGS,
  marketplaceClicks: INITIAL_MARKETPLACE_CLICKS,
  adminSession: {
    email: 'ratna.owner@suapanpertama.id',
    name: 'Ibu Ratna (Owner)',
    role: 'OWNER',
  },
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

interface AppContextValue extends PersistedState {
  activeCustomer: Customer | null;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Helpers
  getProductAvailability: (productId: string, serviceDate: string) => ProductAvailability;
  validateVoucher: (
    code: string,
    subtotal: number,
    method?: DeliveryMethodCode
  ) => { valid: boolean; voucher?: Voucher; discountAmount: number; shippingDiscount: number; reason?: string };

  // Cart Actions
  addToCart: (productId: string, serviceDate: string, quantity?: number, note?: string) => boolean;
  updateCartQty: (cartItemId: string, quantity: number) => void;
  updateCartNote: (cartItemId: string, note: string) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCartByDate: (serviceDate?: string) => void;

  // Checkout & Payment Actions
  createOrder: (payload: CheckoutPayload) => { ok: boolean; order?: Order; error?: string };
  simulatePaymentResult: (orderId: string, result: 'BERHASIL' | 'GAGAL' | 'KEDALUWARSA') => void;
  changePaymentMethod: (orderId: string, method: PaymentMethod, channel: string) => void;

  // Order Tracking & Customer Actions
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus, reason?: string, returnStock?: boolean) => boolean;
  reorderToCart: (orderId: string) => number;
  submitReview: (orderId: string, productId: string, rating: number, comment: string) => void;
  loginCustomer: (phoneOrEmail: string) => boolean;
  registerCustomer: (name: string, phoneWa: string, email: string) => void;
  logoutCustomer: () => void;
  updateCustomerProfile: (name: string, phoneWa: string, email: string) => void;
  saveCustomerAddress: (addr: Omit<Address, 'id'> & { id?: string }) => void;
  deleteCustomerAddress: (addrId: string) => void;
  trackMarketplaceClick: (platform: 'SHOPEEFOOD' | 'GOFOOD', sourcePage: string) => void;

  // Admin Session
  loginAdmin: (email: string, role: 'ADMIN' | 'OWNER') => void;
  logoutAdmin: () => void;

  // Admin CRUD
  saveProduct: (product: Omit<Product, 'id' | 'createdAt' | 'ratingAvg' | 'ratingCount'> & { id?: string }) => Product;
  archiveProduct: (productId: string) => void;
  saveCategory: (cat: Omit<Category, 'id'> & { id?: string }) => void;
  deleteCategory: (categoryId: string) => boolean;
  upsertDailyMenu: (entry: Omit<DailyMenu, 'id'> & { id?: string }, quotaTotal: number) => void;
  copyDailyMenus: (fromDate: string, toDate: string) => number;
  toggleDailyMenuStatus: (dailyMenuId: string, status: DailyMenu['status']) => void;
  updateNewArrivalConfig: (productId: string, isNew: boolean, newUntil?: string, newSortOrder?: number) => void;
  adjustInventory: (productId: string, serviceDate: string, delta: number, reason: string) => boolean;
  assignDeliveryCourier: (
    deliveryId: string,
    payload: {
      courierId?: string;
      courierName: string;
      courierPhone: string;
      plateNumber: string;
      providerBookingRef: string;
      trackingUrl?: string;
      actualCourierCost?: number;
    }
  ) => void;
  updateDeliveryStatus: (deliveryId: string, status: DeliveryStatus, note?: string) => void;
  updateDeliveryMethodConfig: (code: DeliveryMethodCode, patch: Partial<DeliveryMethodConfig>) => void;
  saveServiceArea: (area: Omit<ServiceArea, 'id'> & { id?: string }) => void;
  saveCourier: (courier: Omit<Courier, 'id'> & { id?: string }) => void;
  saveVoucher: (voucher: Omit<Voucher, 'id' | 'usedCount'> & { id?: string }) => void;
  toggleVoucherActive: (voucherId: string) => void;
  toggleCustomerStatus: (customerId: string) => void;
  toggleReviewVisibility: (reviewId: string) => void;
  toggleReviewTestimonial: (reviewId: string) => void;
  replyReview: (reviewId: string, reply: string) => void;
  updateContent: (patch: Partial<StoreContent>) => void;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  processPaymentException: (paymentId: string, status: Payment['status'], note: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
    showToast('Data simulasi berhasil dikembalikan ke awal.', 'info');
  };

  const appendAudit = (
    prev: PersistedState,
    entity: string,
    action: string,
    detail: string
  ): AuditLog[] => {
    const actor = prev.adminSession?.name || 'Admin Sistem';
    const role = prev.adminSession?.role || 'ADMIN';
    return [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        actorName: actor,
        role,
        entity,
        action,
        detail,
        createdAt: new Date().toISOString(),
      },
      ...prev.auditLogs,
    ].slice(0, 60);
  };

  const getProductAvailability = (productId: string, serviceDate: string): ProductAvailability => {
    const product = state.products.find((p) => p.id === productId);
    const basePrice = product?.basePrice ?? 0;
    const dailyMenu = state.dailyMenus.find(
      (dm) => dm.productId === productId && dm.menuDate === serviceDate && dm.isActive
    );
    const inventory = state.inventory.find(
      (inv) => inv.productId === productId && inv.serviceDate === serviceDate
    );

    let effectivePrice = basePrice;
    if (dailyMenu?.dailyPrice && dailyMenu.dailyPrice > 0) {
      effectivePrice = dailyMenu.dailyPrice;
    } else if (product?.promoPrice && product.promoPrice > 0 && product.promoPrice < basePrice) {
      effectivePrice = product.promoPrice;
    }

    if (!product || !product.isActive || product.isArchived) {
      return {
        available: 0,
        quotaTotal: 0,
        soldQty: 0,
        reservedQty: 0,
        effectivePrice,
        basePrice,
        hasDiscount: effectivePrice < basePrice,
        isDailyMenu: Boolean(dailyMenu),
        dailyMenu,
        inventory,
      };
    }

    if (dailyMenu && (dailyMenu.status === 'HABIS' || dailyMenu.status === 'DITUTUP')) {
      return {
        available: 0,
        quotaTotal: inventory?.quotaTotal ?? 0,
        soldQty: inventory?.soldQty ?? 0,
        reservedQty: inventory?.reservedQty ?? 0,
        effectivePrice,
        basePrice,
        hasDiscount: effectivePrice < basePrice,
        isDailyMenu: true,
        dailyMenu,
        inventory,
      };
    }

    if (inventory) {
      const available = Math.max(0, inventory.quotaTotal - inventory.soldQty - inventory.reservedQty);
      return {
        available,
        quotaTotal: inventory.quotaTotal,
        soldQty: inventory.soldQty,
        reservedQty: inventory.reservedQty,
        effectivePrice,
        basePrice,
        hasDiscount: effectivePrice < basePrice,
        isDailyMenu: Boolean(dailyMenu),
        dailyMenu,
        inventory,
      };
    }

    // Made to order or default fallback for future dates
    const fallbackQuota =
      product.availabilityMode === 'MADE_TO_ORDER' || product.availabilityMode === 'STOCK'
        ? product.defaultDailyQuota
        : 0;

    return {
      available: fallbackQuota,
      quotaTotal: fallbackQuota,
      soldQty: 0,
      reservedQty: 0,
      effectivePrice,
      basePrice,
      hasDiscount: effectivePrice < basePrice,
      isDailyMenu: Boolean(dailyMenu),
      dailyMenu,
    };
  };

  const validateVoucher = (
    code: string,
    subtotal: number,
    method?: DeliveryMethodCode
  ) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return { valid: false, discountAmount: 0, shippingDiscount: 0, reason: 'Masukkan kode voucher.' };

    const voucher = state.vouchers.find((v) => v.code.toUpperCase() === clean);
    if (!voucher || !voucher.isActive) {
      return { valid: false, discountAmount: 0, shippingDiscount: 0, reason: 'Kode voucher tidak dikenal atau nonaktif.' };
    }
    if (voucher.usedCount >= voucher.quotaTotal) {
      return { valid: false, discountAmount: 0, shippingDiscount: 0, reason: 'Kuota voucher telah habis.' };
    }
    if (subtotal < voucher.minSpend) {
      const diff = voucher.minSpend - subtotal;
      return {
        valid: false,
        voucher,
        discountAmount: 0,
        shippingDiscount: 0,
        reason: `Minimal belanja Rp${voucher.minSpend.toLocaleString('id-ID')} (tambah Rp${diff.toLocaleString('id-ID')} lagi).`,
      };
    }
    if (voucher.appliesToMethod !== 'ALL' && method && voucher.appliesToMethod !== method) {
      return {
        valid: false,
        voucher,
        discountAmount: 0,
        shippingDiscount: 0,
        reason: `Voucher hanya berlaku untuk metode ${voucher.appliesToMethod}.`,
      };
    }

    if (voucher.type === 'PERCENT') {
      const raw = Math.floor((subtotal * voucher.value) / 100);
      const capped = voucher.maxDiscount ? Math.min(raw, voucher.maxDiscount) : raw;
      return { valid: true, voucher, discountAmount: capped, shippingDiscount: 0 };
    }
    if (voucher.type === 'FIXED') {
      return { valid: true, voucher, discountAmount: Math.min(subtotal, voucher.value), shippingDiscount: 0 };
    }
    // FREE_SHIPPING
    return { valid: true, voucher, discountAmount: 0, shippingDiscount: voucher.maxDiscount ?? voucher.value };
  };

  const addToCart = (productId: string, serviceDate: string, quantity = 1, note = ''): boolean => {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod || !prod.isActive || prod.isArchived) {
      showToast('Produk tidak tersedia.', 'error');
      return false;
    }
    const avail = getProductAvailability(productId, serviceDate);
    if (avail.available <= 0) {
      showToast(`Maaf, stok ${prod.name} untuk tanggal tersebut sudah habis.`, 'error');
      return false;
    }

    const cleanNote = note.trim().slice(0, 150);
    const existingQtyForProductDate = state.cart
      .filter((c) => c.productId === productId && c.serviceDate === serviceDate)
      .reduce((acc, c) => acc + c.quantity, 0);

    if (existingQtyForProductDate + quantity > avail.available) {
      showToast(`Sisa stok hanya ${avail.available} porsi.`, 'warning');
      return false;
    }

    setState((prev) => {
      const idx = prev.cart.findIndex(
        (c) =>
          c.productId === productId &&
          c.serviceDate === serviceDate &&
          c.note.trim().toLowerCase() === cleanNote.toLowerCase()
      );
      if (idx >= 0) {
        const updated = [...prev.cart];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + quantity,
          priceRef: avail.effectivePrice,
        };
        return { ...prev, cart: updated };
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          {
            id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            productId,
            serviceDate,
            quantity,
            note: cleanNote,
            priceRef: avail.effectivePrice,
          },
        ],
      };
    });

    showToast(`${prod.name} ditambahkan ke keranjang.`, 'success');
    return true;
  };

  const updateCartQty = (cartItemId: string, quantity: number) => {
    const item = state.cart.find((c) => c.id === cartItemId);
    if (!item) return;
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    const avail = getProductAvailability(item.productId, item.serviceDate);
    const otherQty = state.cart
      .filter((c) => c.id !== cartItemId && c.productId === item.productId && c.serviceDate === item.serviceDate)
      .reduce((sum, c) => sum + c.quantity, 0);
    const maxAllowed = Math.max(1, avail.available - otherQty);
    const finalQty = Math.min(quantity, maxAllowed);
    if (quantity > maxAllowed) {
      showToast(`Maksimal tersisa ${avail.available} porsi untuk menu ini.`, 'warning');
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => (c.id === cartItemId ? { ...c, quantity: finalQty } : c)),
    }));
  };

  const updateCartNote = (cartItemId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) =>
        c.id === cartItemId ? { ...c, note: note.slice(0, 150) } : c
      ),
    }));
  };

  const removeFromCart = (cartItemId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.id !== cartItemId),
    }));
  };

  const clearCartByDate = (serviceDate?: string) => {
    setState((prev) => ({
      ...prev,
      cart: serviceDate ? prev.cart.filter((c) => c.serviceDate !== serviceDate) : [],
    }));
  };

  const createOrder = (payload: CheckoutPayload): { ok: boolean; order?: Order; error?: string } => {
    if (state.settings.isOrdersPaused || !state.settings.isStoreOpen) {
      return { ok: false, error: state.settings.pauseMessage || 'Toko sedang tutup sementara.' };
    }

    // Idempotency check (BR-06)
    const duplicate = state.orders.find((o) => o.idempotencyKey === payload.idempotencyKey);
    if (duplicate) {
      return { ok: true, order: duplicate };
    }

    if (payload.items.length === 0) {
      return { ok: false, error: 'Tidak ada item untuk di-checkout.' };
    }

    // Re-validate stock per product
    const qtyPerProduct: Record<string, number> = {};
    for (const ci of payload.items) {
      qtyPerProduct[ci.productId] = (qtyPerProduct[ci.productId] || 0) + ci.quantity;
    }

    for (const [productId, reqQty] of Object.entries(qtyPerProduct)) {
      const prod = state.products.find((p) => p.id === productId);
      const avail = getProductAvailability(productId, payload.serviceDate);
      if (!prod || avail.available < reqQty) {
        return {
          ok: false,
          error: `Stok ${prod?.name || 'menu'} hanya tersisa ${avail.available} porsi.`,
        };
      }
    }

    // Compute totals server-style
    let subtotal = 0;
    const orderItems = payload.items.map((ci, idx) => {
      const prod = state.products.find((p) => p.id === ci.productId)!;
      const avail = getProductAvailability(ci.productId, payload.serviceDate);
      const lineTotal = avail.effectivePrice * ci.quantity;
      subtotal += lineTotal;
      return {
        id: `oi-${Date.now()}-${idx}`,
        productId: prod.id,
        productNameSnapshot: prod.name,
        imageSnapshot: prod.image,
        basePriceSnapshot: prod.basePrice,
        unitPriceSnapshot: avail.effectivePrice,
        discountPerUnit: Math.max(0, prod.basePrice - avail.effectivePrice),
        quantity: ci.quantity,
        lineTotal,
        note: ci.note,
        isDailyPrice: Boolean(avail.dailyMenu?.dailyPrice),
      };
    });

    // Shipping fee
    let shippingFee = 0;
    let zoneName = 'Pickup';
    if (payload.deliveryMethod !== 'PICKUP') {
      const area = state.serviceAreas.find((a) => a.id === payload.zoneId && a.isActive);
      if (!area) {
        return { ok: false, error: 'Kecamatan tujuan belum termasuk area layanan.' };
      }
      zoneName = area.zoneName;
      if (payload.deliveryMethod === 'INTERNAL') shippingFee = area.internalFee;
      else if (payload.deliveryMethod === 'GOSEND') shippingFee = area.gosendEstimateFee;
      else if (payload.deliveryMethod === 'SHOPEE_DELIVERY') shippingFee = area.shopeeEstimateFee;
    }

    // Voucher
    let discountTotal = 0;
    let shippingDiscount = 0;
    let appliedVoucherCode: string | undefined;
    if (payload.voucherCode) {
      const vCheck = validateVoucher(payload.voucherCode, subtotal, payload.deliveryMethod);
      if (!vCheck.valid) {
        return { ok: false, error: vCheck.reason || 'Voucher tidak valid.' };
      }
      discountTotal = vCheck.discountAmount;
      shippingDiscount = Math.min(shippingFee, vCheck.shippingDiscount);
      appliedVoucherCode = vCheck.voucher?.code;
    }

    const grandTotal = Math.max(0, subtotal - discountTotal + shippingFee - shippingDiscount);
    const isZeroTotal = grandTotal === 0; // BR-19
    const nowIso = new Date().toISOString();
    const expiryMinutes =
      payload.paymentMethod === 'VA' ? state.settings.vaExpiryMinutes : state.settings.qrisExpiryMinutes;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000).toISOString();

    const orderId = `ord-${Date.now()}`;
    const orderNumber = generateOrderNumber();

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      idempotencyKey: payload.idempotencyKey,
      trackingToken: `trk-${Math.random().toString(36).slice(2, 12)}`,
      customerId: payload.isGuest ? null : state.activeCustomerId,
      isGuest: payload.isGuest,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerEmail: payload.customerEmail,
      serviceType: payload.deliveryMethod,
      serviceDate: payload.serviceDate,
      slotLabel: payload.slotLabel,
      status: isZeroTotal ? 'PEMBAYARAN_BERHASIL' : 'MENUNGGU_PEMBAYARAN',
      subtotal,
      discountTotal,
      shippingFee,
      shippingDiscount,
      totalAmount: grandTotal,
      voucherCode: appliedVoucherCode,
      customerNote: payload.customerNote,
      expiresAt,
      createdAt: nowIso,
      paidAt: isZeroTotal ? nowIso : undefined,
      items: orderItems,
      statusHistory: [
        {
          id: `osh-${Date.now()}-1`,
          fromStatus: null,
          toStatus: 'MENUNGGU_PEMBAYARAN',
          actorName: 'Sistem Checkout',
          createdAt: nowIso,
        },
        ...(isZeroTotal
          ? [
              {
                id: `osh-${Date.now()}-2`,
                fromStatus: 'MENUNGGU_PEMBAYARAN' as OrderStatus,
                toStatus: 'PEMBAYARAN_BERHASIL' as OrderStatus,
                actorName: 'Sistem (Total Rp0 BR-19)',
                createdAt: nowIso,
              },
            ]
          : []),
      ],
    };

    const methodCfg = state.deliveryMethods.find((m) => m.code === payload.deliveryMethod)!;
    const newDelivery: Delivery = {
      id: `del-${Date.now()}`,
      orderId,
      orderNumber,
      methodCode: payload.deliveryMethod,
      methodNameSnapshot: methodCfg.name,
      bookingMode: methodCfg.integrationMode,
      status: 'UNASSIGNED',
      recipientName: payload.recipientName,
      recipientPhone: payload.recipientPhone,
      addressText:
        payload.deliveryMethod === 'PICKUP'
          ? state.content.storeAddress
          : payload.addressText,
      zoneName,
      courierNote: payload.courierNote,
      feeCharged: shippingFee,
      feeDiscount: shippingDiscount,
      pickupCode: payload.deliveryMethod === 'PICKUP' ? generatePickupCode() : undefined,
      scheduledDate: payload.serviceDate,
      scheduledSlot: payload.slotLabel,
      updatedAt: nowIso,
    };

    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      orderId,
      orderNumber,
      customerName: payload.customerName,
      method: isZeroTotal ? 'NONE' : payload.paymentMethod,
      channel: isZeroTotal ? 'Tanpa Pembayaran (Rp0)' : payload.paymentChannel,
      provider: 'Demo Payment Gateway',
      providerRef: `DEMO-${orderNumber}`,
      amount: grandTotal,
      status: isZeroTotal ? 'BERHASIL' : 'PENDING',
      vaNumber:
        !isZeroTotal && payload.paymentMethod === 'VA'
          ? `8801${payload.customerPhone.slice(-10).padStart(10, '0')}`
          : undefined,
      qrPayload:
        !isZeroTotal && payload.paymentMethod === 'QRIS'
          ? `DEMO-QRIS-${orderNumber}-${grandTotal}`
          : undefined,
      expiresAt,
      paidAt: isZeroTotal ? nowIso : undefined,
      createdAt: nowIso,
    };

    setState((prev) => {
      // Reserve or commit inventory
      const nextInventory = [...prev.inventory];
      const newMovements: StockMovement[] = [];

      for (const [productId, qty] of Object.entries(qtyPerProduct)) {
        const invIdx = nextInventory.findIndex(
          (i) => i.productId === productId && i.serviceDate === payload.serviceDate
        );
        const prod = prev.products.find((p) => p.id === productId);
        if (invIdx >= 0) {
          const inv = nextInventory[invIdx];
          nextInventory[invIdx] = {
            ...inv,
            reservedQty: isZeroTotal ? inv.reservedQty : inv.reservedQty + qty,
            soldQty: isZeroTotal ? inv.soldQty + qty : inv.soldQty,
          };
          const balance =
            nextInventory[invIdx].quotaTotal -
            nextInventory[invIdx].soldQty -
            nextInventory[invIdx].reservedQty;
          newMovements.push({
            id: `sm-${Date.now()}-${productId}`,
            inventoryId: inv.id,
            productId,
            serviceDate: payload.serviceDate,
            orderId,
            orderNumber,
            type: isZeroTotal ? 'COMMIT' : 'RESERVE',
            qty,
            balanceAfter: Math.max(0, balance),
            reason: isZeroTotal ? 'Pesanan Rp0 langsung terkonfirmasi' : 'Reservasi stok checkout',
            actorName: payload.customerName,
            createdAt: nowIso,
          });
        } else if (prod) {
          const newInvId = `inv-${Date.now()}-${productId}`;
          const createdInv: InventoryRecord = {
            id: newInvId,
            productId,
            serviceDate: payload.serviceDate,
            quotaTotal: prod.defaultDailyQuota,
            soldQty: isZeroTotal ? qty : 0,
            reservedQty: isZeroTotal ? 0 : qty,
            minStock: 3,
          };
          nextInventory.push(createdInv);
          newMovements.push({
            id: `sm-${Date.now()}-${productId}`,
            inventoryId: newInvId,
            productId,
            serviceDate: payload.serviceDate,
            orderId,
            orderNumber,
            type: isZeroTotal ? 'COMMIT' : 'RESERVE',
            qty,
            balanceAfter: Math.max(0, createdInv.quotaTotal - createdInv.soldQty - createdInv.reservedQty),
            reason: 'Reservasi stok checkout',
            actorName: payload.customerName,
            createdAt: nowIso,
          });
        }
      }

      const nextVouchers = appliedVoucherCode
        ? prev.vouchers.map((v) =>
            v.code === appliedVoucherCode ? { ...v, usedCount: v.usedCount + 1 } : v
          )
        : prev.vouchers;

      const purchasedIds = new Set(payload.items.map((i) => i.id));

      return {
        ...prev,
        inventory: nextInventory,
        stockMovements: [...newMovements, ...prev.stockMovements],
        vouchers: nextVouchers,
        orders: [newOrder, ...prev.orders],
        payments: [newPayment, ...prev.payments],
        deliveries: [newDelivery, ...prev.deliveries],
        cart: prev.cart.filter((c) => !purchasedIds.has(c.id)),
      };
    });

    return { ok: true, order: newOrder };
  };

  const simulatePaymentResult = (
    orderId: string,
    result: 'BERHASIL' | 'GAGAL' | 'KEDALUWARSA'
  ) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const order = prev.orders.find((o) => o.id === orderId);
      if (!order) return prev;
      if (order.status !== 'MENUNGGU_PEMBAYARAN' && result !== 'BERHASIL') return prev;

      const nextInventory = [...prev.inventory];
      const newMovements: StockMovement[] = [];

      const qtyPerProduct: Record<string, number> = {};
      for (const item of order.items) {
        qtyPerProduct[item.productId] = (qtyPerProduct[item.productId] || 0) + item.quantity;
      }

      if (result === 'BERHASIL') {
        for (const [productId, qty] of Object.entries(qtyPerProduct)) {
          const idx = nextInventory.findIndex(
            (i) => i.productId === productId && i.serviceDate === order.serviceDate
          );
          if (idx >= 0) {
            const inv = nextInventory[idx];
            nextInventory[idx] = {
              ...inv,
              reservedQty: Math.max(0, inv.reservedQty - qty),
              soldQty: inv.soldQty + qty,
            };
            newMovements.push({
              id: `sm-${Date.now()}-${productId}`,
              inventoryId: inv.id,
              productId,
              serviceDate: order.serviceDate,
              orderId: order.id,
              orderNumber: order.orderNumber,
              type: 'COMMIT',
              qty,
              balanceAfter: Math.max(
                0,
                nextInventory[idx].quotaTotal - nextInventory[idx].soldQty - nextInventory[idx].reservedQty
              ),
              reason: 'Simulasi pembayaran berhasil (COMMIT)',
              actorName: 'Demo Payment Gateway',
              createdAt: nowIso,
            });
          }
        }
      } else if (result === 'KEDALUWARSA') {
        for (const [productId, qty] of Object.entries(qtyPerProduct)) {
          const idx = nextInventory.findIndex(
            (i) => i.productId === productId && i.serviceDate === order.serviceDate
          );
          if (idx >= 0) {
            const inv = nextInventory[idx];
            nextInventory[idx] = {
              ...inv,
              reservedQty: Math.max(0, inv.reservedQty - qty),
            };
            newMovements.push({
              id: `sm-${Date.now()}-${productId}`,
              inventoryId: inv.id,
              productId,
              serviceDate: order.serviceDate,
              orderId: order.id,
              orderNumber: order.orderNumber,
              type: 'RELEASE',
              qty,
              balanceAfter: Math.max(
                0,
                nextInventory[idx].quotaTotal - nextInventory[idx].soldQty - nextInventory[idx].reservedQty
              ),
              reason: 'Pembayaran kedaluwarsa (RELEASE)',
              actorName: 'Scheduler Demo',
              createdAt: nowIso,
            });
          }
        }
      }

      const nextOrderStatus: OrderStatus =
        result === 'BERHASIL'
          ? 'PEMBAYARAN_BERHASIL'
          : result === 'KEDALUWARSA'
          ? 'KEDALUWARSA'
          : 'MENUNGGU_PEMBAYARAN';

      const nextOrders = prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: nextOrderStatus,
              paidAt: result === 'BERHASIL' ? nowIso : o.paidAt,
              statusHistory:
                nextOrderStatus !== o.status
                  ? [
                      ...o.statusHistory,
                      {
                        id: `osh-${Date.now()}`,
                        fromStatus: o.status,
                        toStatus: nextOrderStatus,
                        actorName: 'Simulasi Payment Gateway',
                        reason:
                          result === 'BERHASIL'
                            ? 'Simulasi pembayaran sukses'
                            : 'Batas waktu pembayaran habis',
                        createdAt: nowIso,
                      },
                    ]
                  : o.statusHistory,
            }
          : o
      );

      const nextPayments = prev.payments.map((p) =>
        p.orderId === orderId && p.status === 'PENDING'
          ? {
              ...p,
              status: result,
              paidAt: result === 'BERHASIL' ? nowIso : undefined,
            }
          : p
      );

      // Update voucher count if expired
      const nextVouchers =
        result === 'KEDALUWARSA' && order.voucherCode
          ? prev.vouchers.map((v) =>
              v.code === order.voucherCode ? { ...v, usedCount: Math.max(0, v.usedCount - 1) } : v
            )
          : prev.vouchers;

      return {
        ...prev,
        inventory: nextInventory,
        stockMovements: [...newMovements, ...prev.stockMovements],
        orders: nextOrders,
        payments: nextPayments,
        vouchers: nextVouchers,
      };
    });

    if (result === 'BERHASIL') {
      showToast('Simulasi pembayaran berhasil! Pesanan diteruskan ke dapur.', 'success');
    } else if (result === 'GAGAL') {
      showToast('Simulasi pembayaran gagal. Anda dapat mencoba lagi atau mengganti metode.', 'error');
    } else {
      showToast('Simulasi pembayaran kedaluwarsa. Stok pesanan telah dilepas kembali.', 'warning');
    }
  };

  const changePaymentMethod = (orderId: string, method: PaymentMethod, channel: string) => {
    const nowIso = new Date().toISOString();
    const expiryMinutes =
      method === 'VA' ? state.settings.vaExpiryMinutes : state.settings.qrisExpiryMinutes;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000).toISOString();

    setState((prev) => {
      const order = prev.orders.find((o) => o.id === orderId);
      if (!order) return prev;
      const cancelledOld = prev.payments.map((p) =>
        p.orderId === orderId && (p.status === 'PENDING' || p.status === 'GAGAL')
          ? { ...p, status: 'DIBATALKAN' as const }
          : p
      );
      const newPay: Payment = {
        id: `pay-${Date.now()}`,
        orderId,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        method,
        channel,
        provider: 'Demo Payment Gateway',
        providerRef: `DEMO-${order.orderNumber}-${Date.now().toString().slice(-4)}`,
        amount: order.totalAmount,
        status: 'PENDING',
        vaNumber:
          method === 'VA'
            ? `8801${order.customerPhone.slice(-10).padStart(10, '0')}`
            : undefined,
        qrPayload: method === 'QRIS' ? `DEMO-QRIS-${order.orderNumber}` : undefined,
        expiresAt,
        createdAt: nowIso,
      };
      return {
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, expiresAt } : o)),
        payments: [newPay, ...cancelledOld],
      };
    });
    showToast(`Metode pembayaran diganti ke ${channel}.`, 'info');
  };

  const updateOrderStatus = (
    orderId: string,
    nextStatus: OrderStatus,
    reason?: string,
    returnStock = false
  ): boolean => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return false;
    const allowed = ORDER_TRANSITIONS[order.status] || [];
    if (!allowed.includes(nextStatus)) {
      showToast(`Transisi status dari ${order.status} ke ${nextStatus} tidak diizinkan.`, 'error');
      return false;
    }

    const nowIso = new Date().toISOString();

    setState((prev) => {
      const nextInventory = [...prev.inventory];
      const newMovements: StockMovement[] = [];

      if (nextStatus === 'DIBATALKAN') {
        const wasPaid = order.status !== 'MENUNGGU_PEMBAYARAN';
        const qtyPerProduct: Record<string, number> = {};
        for (const item of order.items) {
          qtyPerProduct[item.productId] = (qtyPerProduct[item.productId] || 0) + item.quantity;
        }
        for (const [productId, qty] of Object.entries(qtyPerProduct)) {
          const idx = nextInventory.findIndex(
            (i) => i.productId === productId && i.serviceDate === order.serviceDate
          );
          if (idx >= 0) {
            const inv = nextInventory[idx];
            if (!wasPaid) {
              nextInventory[idx] = { ...inv, reservedQty: Math.max(0, inv.reservedQty - qty) };
              newMovements.push({
                id: `sm-${Date.now()}-${productId}`,
                inventoryId: inv.id,
                productId,
                serviceDate: order.serviceDate,
                orderId: order.id,
                orderNumber: order.orderNumber,
                type: 'RELEASE',
                qty,
                balanceAfter: Math.max(
                  0,
                  nextInventory[idx].quotaTotal - nextInventory[idx].soldQty - nextInventory[idx].reservedQty
                ),
                reason: reason || 'Pesanan dibatalkan sebelum bayar',
                actorName: prev.adminSession?.name || 'Customer',
                createdAt: nowIso,
              });
            } else if (returnStock) {
              nextInventory[idx] = { ...inv, soldQty: Math.max(0, inv.soldQty - qty) };
              newMovements.push({
                id: `sm-${Date.now()}-${productId}`,
                inventoryId: inv.id,
                productId,
                serviceDate: order.serviceDate,
                orderId: order.id,
                orderNumber: order.orderNumber,
                type: 'RETURN',
                qty,
                balanceAfter: Math.max(
                  0,
                  nextInventory[idx].quotaTotal - nextInventory[idx].soldQty - nextInventory[idx].reservedQty
                ),
                reason: reason || 'Batal setelah bayar — makanan belum dimasak',
                actorName: prev.adminSession?.name || 'Admin',
                createdAt: nowIso,
              });
            }
          }
        }
      }

      const nextOrders = prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: nextStatus,
              cancelReason: nextStatus === 'DIBATALKAN' ? reason : o.cancelReason,
              completedAt: nextStatus === 'SELESAI' ? nowIso : o.completedAt,
              statusHistory: [
                ...o.statusHistory,
                {
                  id: `osh-${Date.now()}`,
                  fromStatus: o.status,
                  toStatus: nextStatus,
                  actorName: prev.adminSession?.name || o.customerName,
                  reason,
                  createdAt: nowIso,
                },
              ],
            }
          : o
      );

      // Sync delivery status if needed
      const nextDeliveries = prev.deliveries.map((d) => {
        if (d.orderId !== orderId) return d;
        if (nextStatus === 'DIKIRIM') return { ...d, status: 'ON_DELIVERY' as const, updatedAt: nowIso };
        if (nextStatus === 'SELESAI') return { ...d, status: 'DELIVERED' as const, updatedAt: nowIso };
        if (nextStatus === 'DIBATALKAN') return { ...d, status: 'CANCELLED' as const, updatedAt: nowIso };
        return d;
      });

      const nextPayments =
        nextStatus === 'DIBATALKAN'
          ? prev.payments.map((p) =>
              p.orderId === orderId
                ? {
                    ...p,
                    status:
                      p.status === 'BERHASIL'
                        ? ('REFUND_REQUIRED' as const)
                        : ('DIBATALKAN' as const),
                    note: reason,
                  }
                : p
            )
          : prev.payments;

      return {
        ...prev,
        inventory: nextInventory,
        stockMovements: [...newMovements, ...prev.stockMovements],
        orders: nextOrders,
        deliveries: nextDeliveries,
        payments: nextPayments,
        auditLogs: appendAudit(
          prev,
          `Order ${order.orderNumber}`,
          'Ubah Status',
          `${order.status} -> ${nextStatus}${reason ? ` (${reason})` : ''}`
        ),
      };
    });

    showToast(`Status pesanan ${order.orderNumber} diperbarui menjadi ${nextStatus}.`, 'success');
    return true;
  };

  const reorderToCart = (orderId: string): number => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return 0;
    let addedCount = 0;
    for (const item of order.items) {
      const avail = getProductAvailability(item.productId, TODAY_DATE);
      if (avail.available > 0) {
        const qty = Math.min(item.quantity, avail.available);
        addToCart(item.productId, TODAY_DATE, qty, item.note);
        addedCount += 1;
      }
    }
    if (addedCount === 0) {
      showToast('Menu dari pesanan lama sedang tidak tersedia hari ini.', 'warning');
    }
    return addedCount;
  };

  const submitReview = (orderId: string, productId: string, rating: number, comment: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    const prod = state.products.find((p) => p.id === productId);
    if (!order || !prod) return;

    const newRev: Review = {
      id: `rev-${Date.now()}`,
      orderId,
      orderNumber: order.orderNumber,
      productId,
      productName: prod.name,
      customerName: order.customerName,
      rating,
      comment: comment.trim().slice(0, 500),
      status: 'TAMPIL',
      isTestimonial: false,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      const allReviews = [newRev, ...prev.reviews];
      const prodReviews = allReviews.filter((r) => r.productId === productId && r.status === 'TAMPIL');
      const avg =
        prodReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, prodReviews.length);
      return {
        ...prev,
        reviews: allReviews,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, ratingAvg: Number(avg.toFixed(1)), ratingCount: prodReviews.length }
            : p
        ),
      };
    });
    showToast('Terima kasih! Ulasan Anda telah tersimpan.', 'success');
  };

  const loginCustomer = (phoneOrEmail: string): boolean => {
    const q = phoneOrEmail.trim().toLowerCase();
    const found = state.customers.find(
      (c) => c.email.toLowerCase() === q || c.phoneWa.includes(q.replace(/\D/g, ''))
    );
    if (!found) {
      showToast('Akun tidak ditemukan. Silakan daftar atau gunakan Guest Checkout.', 'error');
      return false;
    }
    if (found.status === 'BLOKIR') {
      showToast('Akun ini sedang dinonaktifkan sementara.', 'error');
      return false;
    }
    setState((prev) => ({ ...prev, activeCustomerId: found.id }));
    showToast(`Selamat datang kembali, ${found.name}!`, 'success');
    return true;
  };

  const registerCustomer = (name: string, phoneWa: string, email: string) => {
    const newCust: Customer = {
      id: `cust-${Date.now()}`,
      name,
      phoneWa,
      email,
      status: 'AKTIF',
      joinedAt: TODAY_DATE,
      addresses: [],
    };
    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      activeCustomerId: newCust.id,
    }));
    showToast(`Akun atas nama ${name} berhasil dibuat.`, 'success');
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, activeCustomerId: null }));
    showToast('Anda telah keluar dari akun.', 'info');
  };

  const updateCustomerProfile = (name: string, phoneWa: string, email: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === prev.activeCustomerId ? { ...c, name, phoneWa, email } : c
      ),
    }));
    showToast('Profil berhasil diperbarui.', 'success');
  };

  const saveCustomerAddress = (addr: Omit<Address, 'id'> & { id?: string }) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => {
        if (c.id !== prev.activeCustomerId) return c;
        let nextAddrs = [...c.addresses];
        if (addr.isDefault) {
          nextAddrs = nextAddrs.map((a) => ({ ...a, isDefault: false }));
        }
        if (addr.id) {
          nextAddrs = nextAddrs.map((a) => (a.id === addr.id ? { ...addr, id: addr.id! } : a));
        } else {
          nextAddrs.push({
            ...addr,
            id: `addr-${Date.now()}`,
            isDefault: nextAddrs.length === 0 ? true : addr.isDefault,
          });
        }
        return { ...c, addresses: nextAddrs };
      }),
    }));
    showToast('Alamat tersimpan berhasil diperbarui.', 'success');
  };

  const deleteCustomerAddress = (addrId: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === prev.activeCustomerId
          ? { ...c, addresses: c.addresses.filter((a) => a.id !== addrId) }
          : c
      ),
    }));
    showToast('Alamat dihapus.', 'info');
  };

  const trackMarketplaceClick = (platform: 'SHOPEEFOOD' | 'GOFOOD', sourcePage: string) => {
    setState((prev) => ({
      ...prev,
      marketplaceClicks: [
        {
          id: `mc-${Date.now()}`,
          platform,
          sourcePage,
          clickedAt: new Date().toISOString(),
        },
        ...prev.marketplaceClicks,
      ],
    }));
  };

  const loginAdmin = (email: string, role: 'ADMIN' | 'OWNER') => {
    const name = role === 'OWNER' ? 'Ibu Ratna (Owner)' : 'Admin Dapur (Sinta)';
    setState((prev) => ({
      ...prev,
      adminSession: { email, name, role },
    }));
    showToast(`Masuk sebagai ${name}.`, 'success');
  };

  const logoutAdmin = () => {
    setState((prev) => ({ ...prev, adminSession: null }));
    showToast('Keluar dari Admin Dashboard.', 'info');
  };

  const saveProduct = (
    product: Omit<Product, 'id' | 'createdAt' | 'ratingAvg' | 'ratingCount'> & { id?: string }
  ): Product => {
    let saved!: Product;
    setState((prev) => {
      if (product.id) {
        const existing = prev.products.find((p) => p.id === product.id);
        saved = {
          ...(existing || ({} as Product)),
          ...product,
          id: product.id,
          createdAt: existing?.createdAt || TODAY_DATE,
          ratingAvg: existing?.ratingAvg ?? 5.0,
          ratingCount: existing?.ratingCount ?? 0,
        };
        return {
          ...prev,
          products: prev.products.map((p) => (p.id === product.id ? saved : p)),
          auditLogs: appendAudit(prev, 'Menu', 'Edit Menu', `${saved.name} (${saved.basePrice})`),
        };
      }
      saved = {
        ...product,
        id: `prod-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        ratingAvg: 5.0,
        ratingCount: 0,
      };
      const newInv: InventoryRecord = {
        id: `inv-${Date.now()}`,
        productId: saved.id,
        serviceDate: TODAY_DATE,
        quotaTotal: saved.defaultDailyQuota,
        soldQty: 0,
        reservedQty: 0,
        minStock: 3,
      };
      return {
        ...prev,
        products: [saved, ...prev.products],
        inventory: [newInv, ...prev.inventory],
        auditLogs: appendAudit(prev, 'Menu', 'Tambah Menu', saved.name),
      };
    });
    showToast('Data menu berhasil disimpan.', 'success');
    return saved;
  };

  const archiveProduct = (productId: string) => {
    setState((prev) => {
      const target = prev.products.find((p) => p.id === productId);
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, isActive: false, isArchived: true } : p
        ),
        auditLogs: appendAudit(prev, 'Menu', 'Arsipkan Menu', target?.name || productId),
      };
    });
    showToast('Menu diarsipkan (data pesanan lama tetap utuh).', 'info');
  };

  const saveCategory = (cat: Omit<Category, 'id'> & { id?: string }) => {
    setState((prev) => {
      if (cat.id) {
        return {
          ...prev,
          categories: prev.categories.map((c) => (c.id === cat.id ? { ...cat, id: cat.id! } : c)),
          auditLogs: appendAudit(prev, 'Kategori', 'Edit Kategori', cat.name),
        };
      }
      return {
        ...prev,
        categories: [...prev.categories, { ...cat, id: `cat-${Date.now()}` }],
        auditLogs: appendAudit(prev, 'Kategori', 'Tambah Kategori', cat.name),
      };
    });
    showToast('Kategori berhasil disimpan.', 'success');
  };

  const deleteCategory = (categoryId: string): boolean => {
    const hasProducts = state.products.some((p) => p.categoryId === categoryId && !p.isArchived);
    if (hasProducts) {
      showToast('Kategori masih memiliki produk aktif. Nonaktifkan atau pindahkan produk terlebih dahulu.', 'error');
      return false;
    }
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
    showToast('Kategori dihapus.', 'info');
    return true;
  };

  const upsertDailyMenu = (entry: Omit<DailyMenu, 'id'> & { id?: string }, quotaTotal: number) => {
    setState((prev) => {
      const existingDm = prev.dailyMenus.find(
        (d) => d.productId === entry.productId && d.menuDate === entry.menuDate
      );
      const nextDailyMenus = existingDm
        ? prev.dailyMenus.map((d) =>
            d.id === existingDm.id ? { ...entry, id: existingDm.id } : d
          )
        : [...prev.dailyMenus, { ...entry, id: `dm-${Date.now()}` }];

      const existingInv = prev.inventory.find(
        (i) => i.productId === entry.productId && i.serviceDate === entry.menuDate
      );
      if (existingInv && quotaTotal < existingInv.soldQty + existingInv.reservedQty) {
        showToast(
          `Kuota tidak boleh kurang dari jumlah terjual + ditahan (${existingInv.soldQty + existingInv.reservedQty}).`,
          'error'
        );
        return prev;
      }

      const nextInventory = existingInv
        ? prev.inventory.map((i) => (i.id === existingInv.id ? { ...i, quotaTotal } : i))
        : [
            ...prev.inventory,
            {
              id: `inv-${Date.now()}`,
              productId: entry.productId,
              serviceDate: entry.menuDate,
              quotaTotal,
              soldQty: 0,
              reservedQty: 0,
              minStock: 3,
            },
          ];

      const prod = prev.products.find((p) => p.id === entry.productId);
      return {
        ...prev,
        dailyMenus: nextDailyMenus,
        inventory: nextInventory,
        auditLogs: appendAudit(
          prev,
          "Today's Menu",
          'Atur Menu Harian',
          `${prod?.name || entry.productId} (${entry.menuDate}) kuota ${quotaTotal}`
        ),
      };
    });
    showToast('Menu harian berhasil disimpan.', 'success');
  };

  const copyDailyMenus = (fromDate: string, toDate: string): number => {
    const sourceMenus = state.dailyMenus.filter((d) => d.menuDate === fromDate);
    if (sourceMenus.length === 0) {
      showToast('Tidak ada menu pada tanggal sumber.', 'warning');
      return 0;
    }
    let count = 0;
    setState((prev) => {
      const nextMenus = [...prev.dailyMenus];
      const nextInv = [...prev.inventory];

      for (const sm of sourceMenus) {
        const exists = nextMenus.some(
          (d) => d.productId === sm.productId && d.menuDate === toDate
        );
        if (!exists) {
          count += 1;
          nextMenus.push({
            ...sm,
            id: `dm-${Date.now()}-${sm.productId}`,
            menuDate: toDate,
            status: 'TERSEDIA',
          });
          const srcInv = prev.inventory.find(
            (i) => i.productId === sm.productId && i.serviceDate === fromDate
          );
          const hasTargetInv = nextInv.some(
            (i) => i.productId === sm.productId && i.serviceDate === toDate
          );
          if (!hasTargetInv) {
            nextInv.push({
              id: `inv-${Date.now()}-${sm.productId}`,
              productId: sm.productId,
              serviceDate: toDate,
              quotaTotal: srcInv?.quotaTotal ?? 15,
              soldQty: 0,
              reservedQty: 0,
              minStock: srcInv?.minStock ?? 3,
            });
          }
        }
      }
      return { ...prev, dailyMenus: nextMenus, inventory: nextInv };
    });
    showToast(`Berhasil menyalin menu ke tanggal ${toDate}.`, 'success');
    return count;
  };

  const toggleDailyMenuStatus = (dailyMenuId: string, status: DailyMenu['status']) => {
    setState((prev) => ({
      ...prev,
      dailyMenus: prev.dailyMenus.map((d) => (d.id === dailyMenuId ? { ...d, status } : d)),
    }));
    showToast(`Status menu harian diubah ke ${status}.`, 'info');
  };

  const updateNewArrivalConfig = (
    productId: string,
    isNew: boolean,
    newUntil?: string,
    newSortOrder?: number
  ) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              isNew,
              newUntil: newUntil ?? p.newUntil,
              newSortOrder: newSortOrder ?? p.newSortOrder,
            }
          : p
      ),
    }));
    showToast('Pengaturan New Arrival diperbarui.', 'success');
  };

  const adjustInventory = (
    productId: string,
    serviceDate: string,
    delta: number,
    reason: string
  ): boolean => {
    if (!reason.trim()) {
      showToast('Alasan penyesuaian stok wajib diisi (BR-25).', 'error');
      return false;
    }
    const existing = state.inventory.find(
      (i) => i.productId === productId && i.serviceDate === serviceDate
    );
    if (!existing) return false;
    const newTotal = existing.quotaTotal + delta;
    if (newTotal < existing.soldQty + existing.reservedQty) {
      showToast('Kuota baru tidak boleh kurang dari jumlah terjual + ditahan.', 'error');
      return false;
    }

    setState((prev) => {
      const nextInv = prev.inventory.map((i) =>
        i.id === existing.id ? { ...i, quotaTotal: newTotal } : i
      );
      const balanceAfter = Math.max(0, newTotal - existing.soldQty - existing.reservedQty);
      const prod = prev.products.find((p) => p.id === productId);
      const movement: StockMovement = {
        id: `sm-${Date.now()}`,
        inventoryId: existing.id,
        productId,
        serviceDate,
        type: 'ADJUST',
        qty: delta,
        balanceAfter,
        reason,
        actorName: prev.adminSession?.name || 'Admin',
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        inventory: nextInv,
        stockMovements: [movement, ...prev.stockMovements],
        auditLogs: appendAudit(
          prev,
          'Inventory',
          'Penyesuaian Stok',
          `${prod?.name || productId} (${serviceDate}): ${delta >= 0 ? '+' : ''}${delta} (${reason})`
        ),
      };
    });
    showToast('Penyesuaian stok berhasil dicatat.', 'success');
    return true;
  };

  const assignDeliveryCourier = (
    deliveryId: string,
    payload: {
      courierId?: string;
      courierName: string;
      courierPhone: string;
      plateNumber: string;
      providerBookingRef: string;
      trackingUrl?: string;
      actualCourierCost?: number;
    }
  ) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      deliveries: prev.deliveries.map((d) =>
        d.id === deliveryId
          ? {
              ...d,
              courierId: payload.courierId,
              courierNameSnapshot: payload.courierName,
              courierPhoneSnapshot: payload.courierPhone,
              plateSnapshot: payload.plateNumber,
              providerBookingRef: payload.providerBookingRef,
              trackingUrl: payload.trackingUrl,
              actualCourierCost: payload.actualCourierCost ?? d.actualCourierCost,
              status: 'COURIER_ASSIGNED',
              updatedAt: nowIso,
            }
          : d
      ),
      auditLogs: appendAudit(
        prev,
        'Delivery',
        'Tugaskan Kurir',
        `${payload.courierName} (Ref: ${payload.providerBookingRef})`
      ),
    }));
    showToast('Kurir berhasil ditugaskan.', 'success');
  };

  const updateDeliveryStatus = (deliveryId: string, status: DeliveryStatus, note?: string) => {
    const nowIso = new Date().toISOString();
    const delivery = state.deliveries.find((d) => d.id === deliveryId);
    if (!delivery) return;

    setState((prev) => {
      const nextDeliveries = prev.deliveries.map((d) =>
        d.id === deliveryId ? { ...d, status, updatedAt: nowIso } : d
      );

      // Sync Order status per SRS 5A.9
      let syncedOrderStatus: OrderStatus | null = null;
      if (status === 'PICKED_UP' || status === 'ON_DELIVERY') syncedOrderStatus = 'DIKIRIM';
      if (status === 'DELIVERED') syncedOrderStatus = 'SELESAI';

      const nextOrders = syncedOrderStatus
        ? prev.orders.map((o) =>
            o.id === delivery.orderId && o.status !== syncedOrderStatus
              ? {
                  ...o,
                  status: syncedOrderStatus!,
                  completedAt: syncedOrderStatus === 'SELESAI' ? nowIso : o.completedAt,
                  statusHistory: [
                    ...o.statusHistory,
                    {
                      id: `osh-${Date.now()}`,
                      fromStatus: o.status,
                      toStatus: syncedOrderStatus!,
                      actorName: prev.adminSession?.name || 'Admin Pengiriman',
                      reason: note,
                      createdAt: nowIso,
                    },
                  ],
                }
              : o
          )
        : prev.orders;

      return {
        ...prev,
        deliveries: nextDeliveries,
        orders: nextOrders,
        auditLogs: appendAudit(
          prev,
          `Delivery ${delivery.orderNumber}`,
          'Ubah Status Pengiriman',
          `${delivery.status} -> ${status}`
        ),
      };
    });
    showToast(`Status pengiriman diperbarui menjadi ${status}.`, 'success');
  };

  const updateDeliveryMethodConfig = (
    code: DeliveryMethodCode,
    patch: Partial<DeliveryMethodConfig>
  ) => {
    setState((prev) => ({
      ...prev,
      deliveryMethods: prev.deliveryMethods.map((m) =>
        m.code === code ? { ...m, ...patch } : m
      ),
      auditLogs: appendAudit(prev, 'Delivery Config', 'Ubah Metode', `${code}`),
    }));
    showToast('Konfigurasi metode pengiriman diperbarui.', 'success');
  };

  const saveServiceArea = (area: Omit<ServiceArea, 'id'> & { id?: string }) => {
    setState((prev) => ({
      ...prev,
      serviceAreas: area.id
        ? prev.serviceAreas.map((a) => (a.id === area.id ? { ...area, id: area.id! } : a))
        : [...prev.serviceAreas, { ...area, id: `area-${Date.now()}` }],
    }));
    showToast('Area layanan berhasil disimpan.', 'success');
  };

  const saveCourier = (courier: Omit<Courier, 'id'> & { id?: string }) => {
    setState((prev) => ({
      ...prev,
      couriers: courier.id
        ? prev.couriers.map((c) => (c.id === courier.id ? { ...courier, id: courier.id! } : c))
        : [...prev.couriers, { ...courier, id: `cour-${Date.now()}` }],
    }));
    showToast('Data kurir disimpan.', 'success');
  };

  const saveVoucher = (voucher: Omit<Voucher, 'id' | 'usedCount'> & { id?: string }) => {
    setState((prev) => ({
      ...prev,
      vouchers: voucher.id
        ? prev.vouchers.map((v) =>
            v.id === voucher.id ? { ...v, ...voucher, id: voucher.id! } : v
          )
        : [...prev.vouchers, { ...voucher, id: `voc-${Date.now()}`, usedCount: 0 }],
      auditLogs: appendAudit(prev, 'Promosi', 'Simpan Voucher', voucher.code),
    }));
    showToast(`Voucher ${voucher.code} disimpan.`, 'success');
  };

  const toggleVoucherActive = (voucherId: string) => {
    setState((prev) => ({
      ...prev,
      vouchers: prev.vouchers.map((v) =>
        v.id === voucherId ? { ...v, isActive: !v.isActive } : v
      ),
    }));
  };

  const toggleCustomerStatus = (customerId: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? { ...c, status: c.status === 'AKTIF' ? 'BLOKIR' : 'AKTIF' }
          : c
      ),
    }));
    showToast('Status akun pelanggan diperbarui.', 'info');
  };

  const toggleReviewVisibility = (reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId
          ? { ...r, status: r.status === 'TAMPIL' ? 'DISEMBUNYIKAN' : 'TAMPIL' }
          : r
      ),
    }));
    showToast('Visibilitas ulasan diperbarui.', 'info');
  };

  const toggleReviewTestimonial = (reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, isTestimonial: !r.isTestimonial } : r
      ),
    }));
    showToast('Pilihan testimoni homepage diperbarui.', 'success');
  };

  const replyReview = (reviewId: string, reply: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === reviewId ? { ...r, adminReply: reply } : r)),
    }));
    showToast('Balasan ulasan dipublikasikan.', 'success');
  };

  const updateContent = (patch: Partial<StoreContent>) => {
    setState((prev) => ({
      ...prev,
      content: { ...prev.content, ...patch },
      auditLogs: appendAudit(prev, 'Content', 'Update Konten', Object.keys(patch).join(', ')),
    }));
    showToast('Konten website berhasil diperbarui.', 'success');
  };

  const updateSettings = (patch: Partial<StoreSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      auditLogs: appendAudit(prev, 'Settings', 'Update Pengaturan', Object.keys(patch).join(', ')),
    }));
    showToast('Pengaturan toko berhasil disimpan.', 'success');
  };

  const processPaymentException = (
    paymentId: string,
    status: Payment['status'],
    note: string
  ) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId ? { ...p, status, note } : p
      ),
      auditLogs: appendAudit(prev, 'Payment', 'Proses Pengecualian', `${paymentId} -> ${status}`),
    }));
    showToast('Status transaksi pembayaran diperbarui.', 'success');
  };

  const activeCustomer =
    state.customers.find((c) => c.id === state.activeCustomerId) || null;

  return (
    <AppContext.Provider
      value={{
        ...state,
        activeCustomer,
        toasts,
        showToast,
        dismissToast,
        resetDemoData,
        getProductAvailability,
        validateVoucher,
        addToCart,
        updateCartQty,
        updateCartNote,
        removeFromCart,
        clearCartByDate,
        createOrder,
        simulatePaymentResult,
        changePaymentMethod,
        updateOrderStatus,
        reorderToCart,
        submitReview,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        updateCustomerProfile,
        saveCustomerAddress,
        deleteCustomerAddress,
        trackMarketplaceClick,
        loginAdmin,
        logoutAdmin,
        saveProduct,
        archiveProduct,
        saveCategory,
        deleteCategory,
        upsertDailyMenu,
        copyDailyMenus,
        toggleDailyMenuStatus,
        updateNewArrivalConfig,
        adjustInventory,
        assignDeliveryCourier,
        updateDeliveryStatus,
        updateDeliveryMethodConfig,
        saveServiceArea,
        saveCourier,
        saveVoucher,
        toggleVoucherActive,
        toggleCustomerStatus,
        toggleReviewVisibility,
        toggleReviewTestimonial,
        replyReview,
        updateContent,
        updateSettings,
        processPaymentException,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
