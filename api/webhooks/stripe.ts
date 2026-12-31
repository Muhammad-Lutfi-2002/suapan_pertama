import { eq } from 'drizzle-orm';
import type Stripe from 'stripe';
import { getDb } from '../../server/db';
import { clientError, json } from '../../server/http';
import { processStripeEvent, recordRejectedWebhook } from '../../server/payments';
import { paymentWebhookEvents } from '../../server/schema';
import { getStripe, getWebhookSecret } from '../../server/stripe';

const MAX_WEBHOOK_BYTES = 512_000;

export async function POST(request: Request) {
  const secret = getWebhookSecret();
  if (!secret) {
    console.error('[webhooks/stripe] STRIPE_WEBHOOK_SECRET belum diset; webhook ditolak.');
    return clientError('WEBHOOK_NOT_CONFIGURED', 'Webhook belum dikonfigurasi.', 500);
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    await recordRejectedWebhook('missing_signature');
    return clientError('MISSING_SIGNATURE', 'Tanda tangan webhook tidak ada.', 400);
  }

  const rawBody = await request.text();
  if (!rawBody || rawBody.length > MAX_WEBHOOK_BYTES) {
    await recordRejectedWebhook('invalid_body');
    return clientError('INVALID_BODY', 'Isi webhook tidak valid.', 400);
  }

  let event: Stripe.Event;
  try {
    // constructEventAsync bekerja di runtime Node maupun Bun (SubtleCrypto).
    event = await getStripe().webhooks.constructEventAsync(rawBody, signature, secret);
  } catch (error) {
    console.warn('[webhooks/stripe] verifikasi tanda tangan gagal', error instanceof Error ? error.message : error);
    await recordRejectedWebhook('signature_verification_failed');
    return clientError('INVALID_SIGNATURE', 'Tanda tangan webhook tidak valid.', 400);
  }

  const db = getDb();

  // Klaim event secara atomik: pengiriman ulang dengan event.id yang sama tidak diproses dua kali.
  const claimed = await db
    .insert(paymentWebhookEvents)
    .values({
      id: event.id,
      provider: 'stripe',
      type: event.type,
      payload: event as unknown as Record<string, unknown>,
    })
    .onConflictDoNothing({ target: paymentWebhookEvents.id })
    .returning({ id: paymentWebhookEvents.id });

  if (claimed.length === 0) {
    return json({ ok: true, duplicate: true });
  }

  try {
    const result = await processStripeEvent(event, 'webhook');
    await db
      .update(paymentWebhookEvents)
      .set({ processedAt: new Date(), outcome: result.outcome })
      .where(eq(paymentWebhookEvents.id, event.id));
    return json({ ok: true, outcome: result.outcome });
  } catch (error) {
    console.error('[webhooks/stripe] gagal memproses event', event.type, error);
    // Lepaskan klaim agar retry Stripe berikutnya bisa memproses ulang event ini.
    await db.delete(paymentWebhookEvents).where(eq(paymentWebhookEvents.id, event.id)).catch(() => undefined);
    return clientError('PROCESSING_FAILED', 'Gagal memproses event.', 500);
  }
}
