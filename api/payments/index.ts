import { z } from 'zod';
import { clientError, json, resolveOrigin } from '../../server/http';
import {
  createPaymentSession,
  isMissingConfigError,
  isStripeApiError,
} from '../../server/payments';

const createPaymentSchema = z.object({
  orderId: z.string().regex(/^[A-Za-z0-9_-]{3,64}$/),
  orderNumber: z.string().min(1).max(40),
  orderStatus: z.string().min(1).max(40),
  customerName: z.string().trim().min(1).max(120),
  customerEmail: z.string().trim().max(200).optional(),
  serviceType: z.enum(['PICKUP', 'INTERNAL', 'GOSEND', 'SHOPEE_DELIVERY']),
  serviceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  zoneId: z.string().max(64).optional(),
  shippingFee: z.number().int().min(0).max(500_000).optional(),
  voucherCode: z.string().max(40).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(64),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1)
    .max(40),
  paymentMethod: z.enum(['QRIS', 'VA', 'SHOPEEPAY']),
  paymentChannel: z.string().min(1).max(80),
  expiresAt: z.string().min(10).max(40),
  expectedTotal: z.number().int().min(0).max(200_000_000),
});

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 64_000) {
    return clientError('PAYLOAD_TOO_LARGE', 'Permintaan terlalu besar.', 413);
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return clientError('INVALID_JSON', 'Format permintaan tidak valid.', 400);
  }

  const parsed = createPaymentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return clientError('INVALID_INPUT', 'Data pesanan tidak lengkap atau tidak valid.', 400);
  }

  try {
    const result = await createPaymentSession(parsed.data, resolveOrigin(request));
    if (!result.ok) {
      return clientError(
        result.code,
        result.error,
        result.httpStatus,
        result.serverTotal !== undefined ? { serverTotal: result.serverTotal } : undefined
      );
    }
    return json(result);
  } catch (error) {
    if (isMissingConfigError(error)) {
      console.error('[api/payments] konfigurasi gateway belum lengkap', error);
      return clientError('GATEWAY_NOT_CONFIGURED', 'Gateway pembayaran belum dikonfigurasi.', 503);
    }
    if (isStripeApiError(error)) {
      console.error('[api/payments] permintaan ke Stripe gagal', error);
      return clientError(
        'GATEWAY_ERROR',
        'Gateway pembayaran sedang tidak dapat memproses permintaan. Coba lagi beberapa saat.',
        502
      );
    }
    console.error('[api/payments] kesalahan tak terduga', error);
    return clientError('INTERNAL_ERROR', 'Terjadi kesalahan pada server pembayaran.', 500);
  }
}
