import { randomUUID } from 'node:crypto';
import { and, eq, inArray, sql } from 'drizzle-orm';
import type Stripe from 'stripe';
import type { DeliveryMethodCode } from '../src/types';
import { getDb } from './db';
import { computeOrderPricing, type PricingBreakdown } from './pricing';
import { paymentTransactions, payments, type PaymentRecord, type PaymentTransactionInsert } from './schema';
import { getStripe } from './stripe';

export type GatewayStatus =
  | 'PENDING'
  | 'BERHASIL'
  | 'GAGAL'
  | 'KEDALUWARSA'
  | 'MISMATCH'
  | 'REFUNDED'
  | 'DIBATALKAN';

export interface CreatePaymentInput {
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

export type CreatePaymentResult =
  | {
      ok: true;
      status: 'PENDING';
      amount: number;
      checkoutUrl: string;
      providerRef: string;
      expiresAt: string;
    }
  | {
      ok: true;
      status: 'BERHASIL';
      amount: number;
      checkoutUrl: null;
      providerRef: string | null;
      expiresAt: string | null;
    }
  | { ok: false; httpStatus: number; code: string; error: string; serverTotal?: number };

export interface PaymentSnapshot {
  orderId: string;
  status: GatewayStatus;
  amount: number;
  paidAt: string | null;
  providerRef: string | null;
  checkoutUrl: string | null;
  expiresAt: string | null;
}

interface EventContext {
  source: 'webhook' | 'status_check';
  eventId: string;
  eventType: string;
  created: number;
}

const MIN_CHECKOUT_LIFETIME_SECONDS = 31 * 60;
const MAX_CHECKOUT_LIFETIME_SECONDS = 24 * 60 * 60 - 60;
const REUSABLE_URL_BUFFER_MS = 30_000;

function serializePayment(row: PaymentRecord): PaymentSnapshot {
  return {
    orderId: row.orderId,
    status: row.status as GatewayStatus,
    amount: row.amount,
    paidAt: row.paidAt ? row.paidAt.toISOString() : null,
    providerRef: row.providerRef,
    checkoutUrl: row.status === 'PENDING' ? row.checkoutUrl : null,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
  };
}

async function logTransaction(entry: PaymentTransactionInsert): Promise<void> {
  try {
    await getDb().insert(paymentTransactions).values(entry);
  } catch (error) {
    console.error('[payments] gagal mencatat payment_transactions', error);
  }
}

function normalizeEmail(value?: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 200) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : null;
}

function buildLineItems(pricing: PricingBreakdown): Stripe.Checkout.SessionCreateParams.LineItem[] {
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = pricing.lines.map((line) => ({
    quantity: line.quantity,
    price_data: {
      currency: 'idr',
      unit_amount: line.unitAmount * 100,
      product_data: { name: line.name.slice(0, 120) },
    },
  }));
  if (pricing.shippingFee > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: 'idr',
        unit_amount: pricing.shippingFee * 100,
        product_data: { name: `Ongkos kirim - ${pricing.zoneName}`.slice(0, 120) },
      },
    });
  }
  return lineItems;
}

export async function createPaymentSession(
  input: CreatePaymentInput,
  origin: string
): Promise<CreatePaymentResult> {
  const pricing = computeOrderPricing({
    items: input.items,
    serviceDate: input.serviceDate,
    deliveryMethod: input.serviceType,
    zoneId: input.zoneId,
    shippingFeeHint: input.shippingFee,
    voucherCode: input.voucherCode,
  });
  if (!pricing.ok) {
    return { ok: false, httpStatus: 400, code: pricing.code, error: pricing.error };
  }

  if (input.orderStatus !== 'MENUNGGU_PEMBAYARAN') {
    return {
      ok: false,
      httpStatus: 409,
      code: 'ORDER_NOT_PENDING',
      error: 'Pesanan ini tidak sedang menunggu pembayaran.',
    };
  }

  const total = pricing.total;
  if (total <= 0) {
    return {
      ok: false,
      httpStatus: 409,
      code: 'ZERO_TOTAL',
      error: 'Total pesanan Rp0 tidak memerlukan pembayaran gateway.',
    };
  }
  if (total !== input.expectedTotal) {
    return {
      ok: false,
      httpStatus: 409,
      code: 'TOTAL_MISMATCH',
      error: 'Total pesanan tidak sesuai dengan katalog terbaru.',
      serverTotal: total,
    };
  }

  const orderExpiresMs = Date.parse(input.expiresAt);
  if (!Number.isFinite(orderExpiresMs) || orderExpiresMs <= Date.now()) {
    return {
      ok: false,
      httpStatus: 409,
      code: 'ORDER_EXPIRED',
      error: 'Batas waktu pembayaran pesanan sudah lewat. Buat pesanan baru untuk melanjutkan.',
    };
  }

  const stripe = getStripe();
  const db = getDb();
  const email = normalizeEmail(input.customerEmail);
  const nowMs = Date.now();
  const nowSeconds = Math.floor(nowMs / 1000);
  const sessionExpiresAt = Math.min(
    nowSeconds + MAX_CHECKOUT_LIFETIME_SECONDS,
    Math.max(Math.floor(orderExpiresMs / 1000), nowSeconds + MIN_CHECKOUT_LIFETIME_SECONDS)
  );

  const outcome = await db.transaction(async (tx) => {
    // Serialisai per order agar dua permintaan bersamaan tidak membuat dua Checkout Session.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.orderId}))`);

    const [existing] = await tx
      .select()
      .from(payments)
      .where(eq(payments.orderId, input.orderId))
      .limit(1);

    if (existing?.status === 'BERHASIL') {
      return { kind: 'already_paid' as const, row: existing, staleSessionId: null as string | null };
    }

    if (
      existing &&
      existing.status === 'PENDING' &&
      existing.checkoutUrl &&
      existing.providerRef &&
      existing.amount === total &&
      existing.expiresAt &&
      existing.expiresAt.getTime() > nowMs + REUSABLE_URL_BUFFER_MS
    ) {
      return { kind: 'reuse' as const, row: existing, staleSessionId: null as string | null };
    }

    const paymentId = existing?.id ?? `pay_${randomUUID().replace(/-/g, '').slice(0, 24)}`;
    const attempt = (existing?.attemptCount ?? 0) + 1;
    const staleSessionId = existing?.providerRef && existing.status !== 'PENDING' ? existing.providerRef : null;

    const totalDiscount = pricing.discountTotal + pricing.shippingDiscount;
    let couponId: string | undefined;
    if (totalDiscount > 0) {
      const coupon = await stripe.coupons.create(
        {
          amount_off: totalDiscount * 100,
          currency: 'idr',
          duration: 'once',
          name: pricing.voucherCode ? `Voucher ${pricing.voucherCode}`.slice(0, 40) : 'Diskon pesanan',
        },
        { idempotencyKey: `voucher-${paymentId}-${attempt}` }
      );
      couponId = coupon.id;
    }

    const metadata = {
      paymentId,
      orderId: input.orderId,
      orderNumber: input.orderNumber.slice(0, 60),
    };

    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        ui_mode: 'hosted_page',
        line_items: buildLineItems(pricing),
        discounts: couponId ? [{ coupon: couponId }] : undefined,
        customer_email: email ?? undefined,
        client_reference_id: input.orderId,
        metadata,
        payment_intent_data: {
          metadata,
          description: `Suapan Pertama ${input.orderNumber}`.slice(0, 200),
        },
        locale: 'id',
        expires_at: sessionExpiresAt,
        success_url: `${origin}/payment/${encodeURIComponent(input.orderId)}?gateway=return`,
        cancel_url: `${origin}/payment/${encodeURIComponent(input.orderId)}?gateway=cancel`,
      },
      { idempotencyKey: `checkout-${paymentId}-${attempt}` }
    );

    if (!session.url) {
      throw new Error('Stripe tidak mengembalikan URL Checkout.');
    }

    const description = pricing.voucherCode
      ? `Voucher ${pricing.voucherCode}${pricing.voucherTitle ? ` - ${pricing.voucherTitle}` : ''}`.slice(0, 200)
      : `Pesanan ${input.orderNumber}`.slice(0, 200);
    const nowDate = new Date();

    let row: PaymentRecord | undefined;
    if (existing) {
      [row] = await tx
        .update(payments)
        .set({
          orderNumber: input.orderNumber,
          provider: 'stripe',
          providerRef: session.id,
          providerPaymentRef: null,
          amount: total,
          currency: 'IDR',
          status: 'PENDING',
          method: input.paymentMethod,
          channel: input.paymentChannel.slice(0, 80),
          checkoutUrl: session.url,
          customerName: input.customerName,
          customerEmail: email,
          description,
          expiresAt: new Date(orderExpiresMs),
          paidAt: null,
          attemptCount: attempt,
          updatedAt: nowDate,
        })
        .where(eq(payments.id, paymentId))
        .returning();
    } else {
      [row] = await tx
        .insert(payments)
        .values({
          id: paymentId,
          orderId: input.orderId,
          orderNumber: input.orderNumber,
          provider: 'stripe',
          providerRef: session.id,
          amount: total,
          currency: 'IDR',
          status: 'PENDING',
          method: input.paymentMethod,
          channel: input.paymentChannel.slice(0, 80),
          checkoutUrl: session.url,
          customerName: input.customerName,
          customerEmail: email,
          description,
          expiresAt: new Date(orderExpiresMs),
          attemptCount: attempt,
        })
        .returning();
    }

    if (!row) {
      throw new Error('Gagal menyimpan data pembayaran.');
    }

    await tx.insert(paymentTransactions).values({
      paymentId: row.id,
      providerRef: session.id,
      kind: 'checkout_session_created',
      eventType: 'checkout.session.create',
      rawStatus: 'open',
      amount: total,
      outcome: 'session_created',
      payload: {
        attempt,
        sessionExpiresAt: session.expires_at,
        orderExpiresAt: new Date(orderExpiresMs).toISOString(),
        subtotal: pricing.subtotal,
        discountTotal: pricing.discountTotal,
        shippingFee: pricing.shippingFee,
        shippingDiscount: pricing.shippingDiscount,
        voucherCode: pricing.voucherCode ?? null,
      },
    });

    return { kind: 'created' as const, row, staleSessionId };
  });

  if (outcome.staleSessionId) {
    const stale = outcome.staleSessionId;
    void stripe.checkout.sessions.expire(stale).catch(() => {
      // Sesi lama mungkin sudah kedaluwarsa/berbayar; aman untuk diabaikan.
    });
  }

  const row = outcome.row;
  if (outcome.kind === 'already_paid') {
    return {
      ok: true,
      status: 'BERHASIL',
      amount: row.amount,
      checkoutUrl: null,
      providerRef: row.providerRef,
      expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    };
  }

  return {
    ok: true,
    status: 'PENDING',
    amount: row.amount,
    checkoutUrl: row.checkoutUrl ?? '',
    providerRef: row.providerRef ?? '',
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : new Date(orderExpiresMs).toISOString(),
  };
}

export async function applyPaidSession(
  session: Stripe.Checkout.Session,
  ctx: EventContext
): Promise<{ outcome: string }> {
  const db = getDb();
  if (session.mode !== 'payment') {
    return { outcome: 'ignored:mode' };
  }
  if (session.payment_status !== 'paid') {
    return { outcome: `awaiting:${session.payment_status ?? 'unknown'}` };
  }

  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.providerRef, session.id))
    .limit(1);
  if (!payment) {
    await logTransaction({
      providerRef: session.id,
      kind: ctx.source,
      eventType: ctx.eventType,
      rawStatus: String(session.payment_status),
      amount: typeof session.amount_total === 'number' ? Math.round(session.amount_total / 100) : null,
      outcome: 'payment_not_found',
    });
    return { outcome: 'payment_not_found' };
  }

  const expectedMinor = payment.amount * 100;
  const metadataOrderId = session.metadata?.orderId;
  const metadataPaymentId = session.metadata?.paymentId;
  const mismatch =
    typeof session.amount_total !== 'number' ||
    session.amount_total !== expectedMinor ||
    (session.currency ?? '').toLowerCase() !== payment.currency.toLowerCase() ||
    (metadataOrderId && metadataOrderId !== payment.orderId) ||
    (metadataPaymentId && metadataPaymentId !== payment.id);

  if (mismatch) {
    await db
      .update(payments)
      .set({ status: 'MISMATCH', updatedAt: new Date() })
      .where(
        and(
          eq(payments.id, payment.id),
          inArray(payments.status, ['PENDING', 'GAGAL', 'KEDALUWARSA', 'DIBATALKAN'])
        )
      );
    await logTransaction({
      paymentId: payment.id,
      providerRef: session.id,
      kind: ctx.source,
      eventType: ctx.eventType,
      rawStatus: 'amount_mismatch',
      amount: typeof session.amount_total === 'number' ? Math.round(session.amount_total / 100) : null,
      outcome: 'amount_mismatch',
      payload: {
        expectedMinor,
        receivedMinor: typeof session.amount_total === 'number' ? session.amount_total : null,
        expectedCurrency: payment.currency,
        receivedCurrency: session.currency ?? null,
      },
    });
    return { outcome: 'amount_mismatch' };
  }

  const paymentIntentId =
    typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? null;
  const paidAt = new Date(ctx.created > 0 ? ctx.created * 1000 : Date.now());

  const updated = await db
    .update(payments)
    .set({
      status: 'BERHASIL',
      paidAt,
      providerPaymentRef: paymentIntentId,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(payments.id, payment.id),
        inArray(payments.status, ['PENDING', 'GAGAL', 'KEDALUWARSA', 'MISMATCH', 'DIBATALKAN'])
      )
    )
    .returning({ id: payments.id });

  const outcome = updated.length ? 'paid_applied' : `already:${payment.status.toLowerCase()}`;
  await logTransaction({
    paymentId: payment.id,
    providerRef: session.id,
    kind: ctx.source,
    eventType: ctx.eventType,
    rawStatus: String(session.payment_status),
    amount: payment.amount,
    outcome,
    payload:
      ctx.source === 'webhook'
        ? { eventId: ctx.eventId, paymentIntentId, amountTotal: session.amount_total, currency: session.currency }
        : { paymentIntentId, checkedAt: new Date().toISOString() },
  });
  return { outcome };
}

async function applyUnpaidSessionTransition(
  session: Stripe.Checkout.Session,
  ctx: EventContext,
  nextStatus: 'GAGAL' | 'KEDALUWARSA'
): Promise<{ outcome: string }> {
  const db = getDb();
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.providerRef, session.id))
    .limit(1);
  if (!payment) {
    await logTransaction({
      providerRef: session.id,
      kind: ctx.source,
      eventType: ctx.eventType,
      rawStatus: session.payment_status ?? null,
      outcome: 'payment_not_found',
    });
    return { outcome: 'payment_not_found' };
  }

  const updated = await db
    .update(payments)
    .set({ status: nextStatus, updatedAt: new Date() })
    .where(and(eq(payments.id, payment.id), eq(payments.status, 'PENDING')))
    .returning({ id: payments.id });

  const outcome = updated.length ? `${nextStatus.toLowerCase()}_applied` : `ignored:${payment.status.toLowerCase()}`;
  await logTransaction({
    paymentId: payment.id,
    providerRef: session.id,
    kind: ctx.source,
    eventType: ctx.eventType,
    rawStatus: session.payment_status ?? session.status ?? null,
    amount: payment.amount,
    outcome,
    payload: ctx.source === 'webhook' ? { eventId: ctx.eventId } : { checkedAt: new Date().toISOString() },
  });
  return { outcome };
}

async function applyChargeRefunded(
  charge: Stripe.Charge,
  ctx: EventContext
): Promise<{ outcome: string }> {
  const db = getDb();
  const paymentIntentId =
    typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id;
  if (!paymentIntentId) {
    return { outcome: 'ignored:no_payment_intent' };
  }
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.providerPaymentRef, paymentIntentId))
    .limit(1);
  if (!payment) {
    await logTransaction({
      providerRef: paymentIntentId,
      kind: ctx.source,
      eventType: ctx.eventType,
      rawStatus: 'refunded',
      amount: typeof charge.amount_refunded === 'number' ? Math.round(charge.amount_refunded / 100) : null,
      outcome: 'payment_not_found',
    });
    return { outcome: 'payment_not_found' };
  }

  let outcome: string;
  if (charge.refunded) {
    const updated = await db
      .update(payments)
      .set({ status: 'REFUNDED', updatedAt: new Date() })
      .where(and(eq(payments.id, payment.id), eq(payments.status, 'BERHASIL')))
      .returning({ id: payments.id });
    outcome = updated.length ? 'refund_applied' : `ignored:${payment.status.toLowerCase()}`;
  } else if (charge.amount_refunded > 0) {
    outcome = 'partial_refund_recorded';
  } else {
    outcome = 'ignored:no_refund_amount';
  }

  await logTransaction({
    paymentId: payment.id,
    providerRef: paymentIntentId,
    kind: ctx.source,
    eventType: ctx.eventType,
    rawStatus: charge.refunded ? 'refunded' : 'partially_refunded',
    amount: typeof charge.amount_refunded === 'number' ? Math.round(charge.amount_refunded / 100) : null,
    outcome,
    payload: { eventId: ctx.eventId, amountRefunded: charge.amount_refunded, chargeAmount: charge.amount },
  });
  return { outcome };
}

export async function processStripeEvent(
  event: Stripe.Event,
  source: EventContext['source']
): Promise<{ outcome: string }> {
  const ctx: EventContext = {
    source,
    eventId: event.id,
    eventType: event.type,
    created: event.created,
  };

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      return applyPaidSession(session, ctx);
    }
    case 'checkout.session.async_payment_succeeded': {
      const session = event.data.object as Stripe.Checkout.Session;
      return applyPaidSession(session, ctx);
    }
    case 'checkout.session.async_payment_failed': {
      const session = event.data.object as Stripe.Checkout.Session;
      return applyUnpaidSessionTransition(session, ctx, 'GAGAL');
    }
    case 'checkout.session.expired': {
      const session = event.data.object as Stripe.Checkout.Session;
      return applyUnpaidSessionTransition(session, ctx, 'KEDALUWARSA');
    }
    case 'charge.refunded': {
      const charge = event.data.object as Stripe.Charge;
      return applyChargeRefunded(charge, ctx);
    }
    default:
      return { outcome: 'ignored:unhandled_event' };
  }
}

export async function getPaymentStatus(orderId: string): Promise<PaymentSnapshot | null> {
  const db = getDb();
  let [payment] = await db.select().from(payments).where(eq(payments.orderId, orderId)).limit(1);
  if (!payment) return null;

  if (payment.status === 'PENDING' && payment.providerRef) {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(payment.providerRef);
      const ctx: EventContext = {
        source: 'status_check',
        eventId: `sync_${payment.providerRef}`,
        eventType: `status_sync.${session.payment_status}`,
        created: Math.floor(Date.now() / 1000),
      };
      if (session.payment_status === 'paid') {
        await applyPaidSession(session, ctx);
      } else if (session.status === 'expired') {
        await applyUnpaidSessionTransition(session, ctx, 'KEDALUWARSA');
      }
      [payment] = await db.select().from(payments).where(eq(payments.id, payment.id)).limit(1);
    } catch (error) {
      console.error('[payments] sinkronisasi status ke Stripe gagal', error);
    }
  }

  return payment ? serializePayment(payment) : null;
}

export async function recordRejectedWebhook(reason: string): Promise<void> {
  await logTransaction({
    kind: 'webhook',
    eventType: 'invalid_signature',
    rawStatus: null,
    outcome: 'rejected',
    payload: { reason, receivedAt: new Date().toISOString() },
  });
}

export function isStripeApiError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return error.name.startsWith('Stripe');
}

export function isMissingConfigError(error: unknown): boolean {
  return error instanceof Error && /belum dikonfigurasi/.test(error.message);
}
