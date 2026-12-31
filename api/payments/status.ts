import { clientError, json } from '../../server/http';
import { getPaymentStatus } from '../../server/payments';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get('orderId') ?? '';

  if (!/^[A-Za-z0-9_-]{3,64}$/.test(orderId)) {
    return clientError('INVALID_ORDER_ID', 'Nomor referensi pesanan tidak valid.', 400);
  }

  try {
    const payment = await getPaymentStatus(orderId);
    return json({ ok: true, payment });
  } catch (error) {
    console.error('[api/payments/status] gagal memeriksa pembayaran', error);
    return clientError('STATUS_UNAVAILABLE', 'Status pembayaran belum dapat diperiksa.', 503);
  }
}
