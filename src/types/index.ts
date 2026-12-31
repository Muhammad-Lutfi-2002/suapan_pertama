export type UserRole = 'GUEST' | 'CUSTOMER' | 'ADMIN' | 'OWNER';

export type OrderStatus =
  | 'MENUNGGU_PEMBAYARAN'
  | 'PEMBAYARAN_BERHASIL'
  | 'DIKONFIRMASI'
  | 'DIPROSES'
  | 'SIAP_DIAMBIL'
  | 'DIKIRIM'
  | 'SELESAI'
  | 'DIBATALKAN'
  | 'KEDALUWARSA'
  | 'TIDAK_DIAMBIL';

export type PaymentMethod = 'QRIS' | 'VA' | 'SHOPEEPAY' | 'NONE';

export type PaymentStatus =
  | 'PENDING'
  | 'BERHASIL'
  | 'GAGAL'
  | 'KEDALUWARSA'
  | 'DIBATALKAN'
  | 'MISMATCH'
  | 'REFUND_REQUIRED'
  | 'REFUNDED';

export type DeliveryMethodCode = 'PICKUP' | 'INTERNAL' | 'GOSEND' | 'SHOPEE_DELIVERY';

export type IntegrationMode = 'NONE' | 'MANUAL' | 'API';

export type FeeMode = 'FREE' | 'ZONE' | 'DISTANCE_TIER' | 'PROVIDER_QUOTE';

export type DeliveryStatus =
  | 'UNASSIGNED'
  | 'COURIER_REQUESTED'
  | 'COURIER_ASSIGNED'
  | 'AT_PICKUP'
  | 'PICKED_UP'
  | 'ON_DELIVERY'
  | 'DELIVERED'
  | 'FAILED'
  | 'RETURNED'
  | 'CANCELLED';

export type AvailabilityMode = 'DAILY_QUOTA' | 'STOCK' | 'MADE_TO_ORDER';

export type StockMovementType = 'RESERVE' | 'COMMIT' | 'RELEASE' | 'RETURN' | 'ADJUST';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  shortDesc: string;
  description: string;
  ingredients: string;
  allergens: string;
  portionInfo: string;
  spiceLevel: 'Tidak Pedas' | 'Sedang' | 'Pedas';
  prepTimeMinutes: number;
  basePrice: number;
  promoPrice?: number;
  image: string;
  gallery: string[];
  availabilityMode: AvailabilityMode;
  minQty: number;
  maxQty: number;
  defaultDailyQuota: number;
  isActive: boolean;
  isArchived?: boolean;
  isNew: boolean;
  newUntil?: string;
  newSortOrder: number;
  isBestSeller: boolean;
  isRecommended: boolean;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
}

export interface DailyMenu {
  id: string;
  productId: string;
  menuDate: string; // YYYY-MM-DD
  dailyPrice?: number;
  openTime: string;
  closeTime: string;
  status: 'TERSEDIA' | 'HABIS' | 'DITUTUP';
  sortOrder: number;
  isActive: boolean;
}

export interface InventoryRecord {
  id: string;
  productId: string;
  serviceDate: string; // YYYY-MM-DD or 'CONTINUOUS'
  quotaTotal: number;
  soldQty: number;
  reservedQty: number;
  minStock: number;
}

export interface StockMovement {
  id: string;
  inventoryId: string;
  productId: string;
  serviceDate: string;
  orderId?: string;
  orderNumber?: string;
  type: StockMovementType;
  qty: number;
  balanceAfter: number;
  reason: string;
  actorName: string;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  serviceDate: string;
  quantity: number;
  note: string;
  priceRef: number;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  recipientPhone: string;
  addressLine: string;
  kelurahan: string;
  kecamatan: string;
  city: string;
  postalCode: string;
  zoneId: string;
  landmark?: string;
  courierNote?: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phoneWa: string;
  email: string;
  status: 'AKTIF' | 'BLOKIR';
  joinedAt: string;
  addresses: Address[];
  internalNote?: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productNameSnapshot: string;
  imageSnapshot: string;
  basePriceSnapshot: number;
  unitPriceSnapshot: number;
  discountPerUnit: number;
  quantity: number;
  lineTotal: number;
  note: string;
  isDailyPrice: boolean;
}

export interface OrderStatusHistoryItem {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  actorName: string;
  reason?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  idempotencyKey: string;
  trackingToken: string;
  customerId: string | null;
  isGuest: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  serviceType: DeliveryMethodCode;
  serviceDate: string;
  zoneId?: string;
  slotLabel: string;
  status: OrderStatus;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  shippingDiscount: number;
  totalAmount: number;
  voucherCode?: string;
  customerNote?: string;
  cancelReason?: string;
  expiresAt: string;
  createdAt: string;
  paidAt?: string;
  completedAt?: string;
  items: OrderItem[];
  statusHistory: OrderStatusHistoryItem[];
}

export interface Payment {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  method: PaymentMethod;
  channel: string;
  provider: string;
  providerRef: string;
  amount: number;
  status: PaymentStatus;
  vaNumber?: string;
  qrPayload?: string;
  expiresAt: string;
  paidAt?: string;
  createdAt: string;
  note?: string;
}

export interface DeliveryMethodConfig {
  code: DeliveryMethodCode;
  name: string;
  description: string;
  providerType: 'SELF' | 'INTERNAL' | 'THIRD_PARTY';
  integrationMode: IntegrationMode;
  feeMode: FeeMode;
  isActive: boolean;
  isVerified: boolean;
  baseEstimateMinutes: string;
  customerNote: string;
  sortOrder: number;
}

export interface ServiceArea {
  id: string;
  kecamatan: string;
  kelurahan: string;
  city: string;
  zoneName: string;
  internalFee: number;
  gosendEstimateFee: number;
  shopeeEstimateFee: number;
  minSpend: number;
  isActive: boolean;
}

export interface Courier {
  id: string;
  courierType: 'INTERNAL' | 'THIRD_PARTY';
  name: string;
  phone: string;
  vehicleType: string;
  plateNumber: string;
  isActive: boolean;
}

export interface Delivery {
  id: string;
  orderId: string;
  orderNumber: string;
  methodCode: DeliveryMethodCode;
  methodNameSnapshot: string;
  bookingMode: IntegrationMode;
  status: DeliveryStatus;
  recipientName: string;
  recipientPhone: string;
  addressText: string;
  zoneName: string;
  courierNote?: string;
  feeCharged: number;
  feeDiscount: number;
  actualCourierCost?: number;
  courierId?: string;
  courierNameSnapshot?: string;
  courierPhoneSnapshot?: string;
  plateSnapshot?: string;
  providerBookingRef?: string;
  trackingUrl?: string;
  pickupCode?: string;
  scheduledDate: string;
  scheduledSlot: string;
  updatedAt: string;
}

export interface Voucher {
  id: string;
  code: string;
  title: string;
  type: 'PERCENT' | 'FIXED' | 'FREE_SHIPPING';
  value: number;
  maxDiscount?: number;
  minSpend: number;
  quotaTotal: number;
  usedCount: number;
  validFrom: string;
  validTo: string;
  appliesToMethod: 'ALL' | DeliveryMethodCode;
  isActive: boolean;
}

export interface Review {
  id: string;
  orderId: string;
  orderNumber: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  status: 'TAMPIL' | 'DISEMBUNYIKAN';
  isTestimonial: boolean;
  adminReply?: string;
  createdAt: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  badgeText: string;
  isActive: boolean;
  sortOrder: number;
}

export interface StoreContent {
  heroHeadline: string;
  heroDescription: string;
  heroImage: string;
  aboutTitle: string;
  aboutStory: string;
  aboutHighlights: string[];
  banners: PromoBanner[];
  contactPhone: string;
  contactWhatsapp: string;
  contactEmail: string;
  storeAddress: string;
  operationalHoursText: string;
  instagramHandle: string;
  shopeeFoodUrl: string;
  shopeeFoodActive: boolean;
  goFoodUrl: string;
  goFoodActive: boolean;
}

export interface StoreSettings {
  storeName: string;
  isStoreOpen: boolean;
  isOrdersPaused: boolean;
  pauseMessage: string;
  openHour: string;
  closeHour: string;
  qrisExpiryMinutes: number;
  vaExpiryMinutes: number;
  leadTimeHours: number;
  preOrderMaxDays: number;
  enableQris: boolean;
  enableVa: boolean;
  enableShopeePay: boolean;
  enabledVaBanks: string[];
  autoApproveNewArrivalsDays: number;
}

export interface AuditLog {
  id: string;
  actorName: string;
  role: 'ADMIN' | 'OWNER' | 'SYSTEM';
  entity: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface MarketplaceClick {
  id: string;
  platform: 'SHOPEEFOOD' | 'GOFOOD';
  sourcePage: string;
  clickedAt: string;
}
