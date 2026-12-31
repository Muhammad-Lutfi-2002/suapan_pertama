import type { DeliveryMethodCode } from '../types';

export type GatewayPaymentStatus =
  | 'PENDING'
  | 'BERHASIL'
  | 'GAGAL'
  | 'KEDALUWARSA'
  | 'MISMATCH'
  | 'REFUNDED'
  | 'DIBATALKAN';

export interface GatewayPaymentSnapshot {
  orderId: string;
  status: GatewayPaymentStatus;
  amount: number;
  paidAt: string | null;
  providerRef: string | null;
  checkoutUrl: string | null;
  expiresAt: string | null;
}

export interface CreateGatewayPaymentInput {
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  customerName: string;
  customerEmail?: string;
  serviceType: DeliveryMethodCode;
  serviceDate: string;
  zoneId?: string;
  shippingFee?: number;
  voucherCode?: string;
  items: { productId: string; quantity: number }[];
  paymentMethod: 'QRIS' | 'VA' | 'SHOPEEPAY';
  paymentChannel: string;
  expiresAt: string;
  expectedTotal: number;
}

export type CreateGatewayPaymentResult =
  | {
      ok: true;
      status: 'PENDING' | 'BERHASIL';
      amount: number;
      checkoutUrl: string | null;
      providerRef: string | null;
    }
  | {
      ok: false;
      code: string;
      error: string;
      serverTotal?: number;
    };

async function readJson(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const data = (await response.json()) as unknown;
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function createGatewayPayment(
  input: CreateGatewayPaymentInput
): Promise<CreateGatewayPaymentResult> {
  try {
    const response = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await readJson(response);

    if (response.ok && data?.ok === true) {
      return {
        ok: true,
        status: data.status === 'BERHASIL' ? 'BERHASIL' : 'PENDING',
        amount: typeof data.amount === 'number' ? data.amount : input.expectedTotal,
        checkoutUrl: typeof data.checkoutUrl === 'string' && data.checkoutUrl ? data.checkoutUrl : null,
        providerRef: typeof data.providerRef === 'string' ? data.providerRef : null,
      };
    }

    return {
      ok: false,
      code: typeof data?.code === 'string' ? data.code : 'GATEWAY_ERROR',
      error:
        typeof data?.error === 'string'
          ? data.error
          : 'Gateway pembayaran belum dapat memproses permintaan. Coba lagi beberapa saat.',
      serverTotal: typeof data?.serverTotal === 'number' ? data.serverTotal : undefined,
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Tidak dapat terhubung ke server pembayaran. Periksa koneksi Anda lalu coba lagi.',
    };
  }
}

export async function fetchGatewayPaymentStatus(
  orderId: string
): Promise<{ payment: GatewayPaymentSnapshot | null; offline: boolean }> {
  try {
    const response = await fetch(`/api/payments/status?orderId=${encodeURIComponent(orderId)}`, {
      cache: 'no-store',
    });
    if (!response.ok) {
      return { payment: null, offline: true };
    }
    const data = await readJson(response);
    if (!data || data.ok !== true) {
      return { payment: null, offline: true };
    }
    const payment = data.payment as GatewayPaymentSnapshot | null;
    return { payment: payment ?? null, offline: false };
  } catch {
    return { payment: null, offline: true };
  }
}
