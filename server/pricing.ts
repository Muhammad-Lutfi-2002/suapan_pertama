import {
  INITIAL_DAILY_MENUS,
  INITIAL_PRODUCTS,
  INITIAL_SERVICE_AREAS,
  INITIAL_VOUCHERS,
} from '../src/data/mockData';
import type { DeliveryMethodCode, Voucher } from '../src/types';

const MAX_QTY_PER_LINE = 50;

export interface PricingItemInput {
  productId: string;
  quantity: number;
}

export interface PricingInput {
  items: PricingItemInput[];
  serviceDate: string;
  deliveryMethod: DeliveryMethodCode;
  zoneId?: string;
  shippingFeeHint?: number;
  voucherCode?: string;
}

export interface PricedLine {
  productId: string;
  name: string;
  quantity: number;
  unitAmount: number;
  lineTotal: number;
}

export interface PricingBreakdown {
  ok: true;
  lines: PricedLine[];
  subtotal: number;
  discountTotal: number;
  shippingDiscount: number;
  shippingFee: number;
  total: number;
  voucherCode?: string;
  voucherTitle?: string;
  zoneName: string;
}

export interface PricingFailure {
  ok: false;
  code: string;
  error: string;
}

export type PricingOutcome = PricingBreakdown | PricingFailure;

function fail(code: string, error: string): PricingFailure {
  return { ok: false, code, error };
}

function resolveVoucher(
  code: string,
  subtotal: number,
  method: DeliveryMethodCode
): { valid: boolean; voucher?: Voucher; discountAmount: number; shippingDiscount: number; reason?: string } {
  const clean = code.trim().toUpperCase();
  if (!clean) return { valid: false, discountAmount: 0, shippingDiscount: 0, reason: 'Kode voucher kosong.' };

  const voucher = INITIAL_VOUCHERS.find((v) => v.code.toUpperCase() === clean);
  if (!voucher || !voucher.isActive) {
    return { valid: false, discountAmount: 0, shippingDiscount: 0, reason: 'Kode voucher tidak dikenal atau nonaktif.' };
  }
  if (voucher.usedCount >= voucher.quotaTotal) {
    return { valid: false, discountAmount: 0, shippingDiscount: 0, reason: 'Kuota voucher telah habis.' };
  }
  if (subtotal < voucher.minSpend) {
    return { valid: false, voucher, discountAmount: 0, shippingDiscount: 0, reason: 'Minimal belanja voucher belum terpenuhi.' };
  }
  if (voucher.appliesToMethod !== 'ALL' && voucher.appliesToMethod !== method) {
    return { valid: false, voucher, discountAmount: 0, shippingDiscount: 0, reason: `Voucher hanya berlaku untuk metode ${voucher.appliesToMethod}.` };
  }
  if (voucher.type === 'PERCENT') {
    const raw = Math.floor((subtotal * voucher.value) / 100);
    return { valid: true, voucher, discountAmount: voucher.maxDiscount ? Math.min(raw, voucher.maxDiscount) : raw, shippingDiscount: 0 };
  }
  if (voucher.type === 'FIXED') {
    return { valid: true, voucher, discountAmount: Math.min(subtotal, voucher.value), shippingDiscount: 0 };
  }
  return { valid: true, voucher, discountAmount: 0, shippingDiscount: voucher.maxDiscount ?? voucher.value };
}

function feeForMethod(method: DeliveryMethodCode, area: { internalFee: number; gosendEstimateFee: number; shopeeEstimateFee: number }): number {
  if (method === 'INTERNAL') return area.internalFee;
  if (method === 'GOSEND') return area.gosendEstimateFee;
  if (method === 'SHOPEE_DELIVERY') return area.shopeeEstimateFee;
  return 0;
}

/** Recomputes the order total from the catalog — never trusts client-supplied amounts. */
export function computeOrderPricing(input: PricingInput): PricingOutcome {
  if (!input.items.length) return fail('EMPTY_ITEMS', 'Tidak ada item pesanan.');
  if (input.items.length > 40) return fail('TOO_MANY_ITEMS', 'Jumlah item pesanan terlalu banyak.');

  const grouped = new Map<string, number>();
  for (const item of input.items) {
    if (!item.productId || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QTY_PER_LINE) {
      return fail('INVALID_ITEM', 'Jumlah item pesanan tidak valid.');
    }
    grouped.set(item.productId, (grouped.get(item.productId) ?? 0) + item.quantity);
  }

  const lines: PricedLine[] = [];
  let subtotal = 0;

  for (const [productId, quantity] of grouped) {
    if (quantity > MAX_QTY_PER_LINE) return fail('INVALID_ITEM', 'Jumlah per menu melebihi batas.');
    const product = INITIAL_PRODUCTS.find((p) => p.id === productId);
    if (!product || !product.isActive || product.isArchived) {
      return fail('PRODUCT_UNAVAILABLE', 'Salah satu menu pada pesanan sudah tidak tersedia.');
    }
    const dailyMenu = INITIAL_DAILY_MENUS.find(
      (dm) => dm.productId === productId && dm.menuDate === input.serviceDate && dm.isActive
    );
    if (dailyMenu && (dailyMenu.status === 'HABIS' || dailyMenu.status === 'DITUTUP')) {
      return fail('PRODUCT_UNAVAILABLE', 'Salah satu menu harian sedang habis atau ditutup.');
    }

    let unitAmount = product.basePrice;
    if (dailyMenu?.dailyPrice && dailyMenu.dailyPrice > 0) {
      unitAmount = dailyMenu.dailyPrice;
    } else if (product.promoPrice && product.promoPrice > 0 && product.promoPrice < product.basePrice) {
      unitAmount = product.promoPrice;
    }

    const lineTotal = unitAmount * quantity;
    subtotal += lineTotal;
    lines.push({ productId, name: product.name, quantity, unitAmount, lineTotal });
  }

  // Ongkos kirim
  let shippingFee = 0;
  let zoneName = 'Ambil di tempat';
  if (input.deliveryMethod !== 'PICKUP') {
    const activeAreas = INITIAL_SERVICE_AREAS.filter((a) => a.isActive);
    const areaById = input.zoneId ? activeAreas.find((a) => a.id === input.zoneId) : undefined;
    if (areaById) {
      zoneName = areaById.zoneName;
      shippingFee = feeForMethod(input.deliveryMethod, areaById);
    } else if (input.zoneId) {
      return fail('ZONE_INVALID', 'Kecamatan tujuan belum termasuk area layanan.');
    } else if (typeof input.shippingFeeHint === 'number' && input.shippingFeeHint >= 0) {
      // Pesanan lama yang dibuat sebelum zona disimpan: pastikan tarif cocok dengan salah satu area aktif.
      const areaByFee = activeAreas.find((a) => feeForMethod(input.deliveryMethod, a) === input.shippingFeeHint);
      if (!areaByFee) {
        return fail('ZONE_REQUIRED', 'Kecamatan tujuan belum termasuk area layanan.');
      }
      zoneName = areaByFee.zoneName;
      shippingFee = input.shippingFeeHint;
    } else {
      return fail('ZONE_REQUIRED', 'Kecamatan tujuan belum termasuk area layanan.');
    }
  }

  // Voucher
  let discountTotal = 0;
  let shippingDiscount = 0;
  let voucherCode: string | undefined;
  let voucherTitle: string | undefined;
  if (input.voucherCode) {
    const check = resolveVoucher(input.voucherCode, subtotal, input.deliveryMethod);
    if (!check.valid) {
      return fail('VOUCHER_INVALID', check.reason ?? 'Voucher tidak valid.');
    }
    discountTotal = check.discountAmount;
    shippingDiscount = Math.min(shippingFee, check.shippingDiscount);
    voucherCode = check.voucher?.code;
    voucherTitle = check.voucher?.title;
  }

  const total = Math.max(0, subtotal - discountTotal + shippingFee - shippingDiscount);
  if (!Number.isInteger(total) || total > 200_000_000) {
    return fail('TOTAL_INVALID', 'Total pesanan tidak valid.');
  }

  return {
    ok: true,
    lines,
    subtotal,
    discountTotal,
    shippingDiscount,
    shippingFee,
    total,
    voucherCode,
    voucherTitle,
    zoneName,
  };
}
