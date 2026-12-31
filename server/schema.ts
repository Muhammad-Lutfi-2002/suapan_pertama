import { bigserial, integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const payments = pgTable('payments', {
  id: text('id').primaryKey(),
  orderId: text('order_id').notNull().unique(),
  orderNumber: text('order_number').notNull(),
  provider: text('provider').notNull().default('stripe'),
  providerRef: text('provider_ref'),
  providerPaymentRef: text('provider_payment_ref'),
  amount: integer('amount').notNull(),
  currency: text('currency').notNull().default('IDR'),
  status: text('status').notNull().default('PENDING'),
  method: text('method').notNull(),
  channel: text('channel').notNull(),
  checkoutUrl: text('checkout_url'),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email'),
  description: text('description'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  attemptCount: integer('attempt_count').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const paymentWebhookEvents = pgTable('payment_webhook_events', {
  id: text('id').primaryKey(),
  provider: text('provider').notNull().default('stripe'),
  type: text('type').notNull(),
  payload: jsonb('payload').notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
  processedAt: timestamp('processed_at', { withTimezone: true }),
  outcome: text('outcome'),
});

export const paymentTransactions = pgTable('payment_transactions', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  paymentId: text('payment_id'),
  providerRef: text('provider_ref'),
  kind: text('kind').notNull(),
  eventType: text('event_type'),
  rawStatus: text('raw_status'),
  amount: integer('amount'),
  outcome: text('outcome'),
  payload: jsonb('payload'),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
});

export type PaymentRecord = typeof payments.$inferSelect;
export type PaymentTransactionInsert = typeof paymentTransactions.$inferInsert;
