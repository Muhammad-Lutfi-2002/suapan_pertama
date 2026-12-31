import Stripe from 'stripe';

const globalStore = globalThis as typeof globalThis & { __suapanStripe?: Stripe };

export function getStripe(): Stripe {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    throw new Error('STRIPE_SECRET_KEY belum dikonfigurasi.');
  }
  if (!globalStore.__suapanStripe) {
    globalStore.__suapanStripe = new Stripe(secret);
  }
  return globalStore.__suapanStripe;
}

export function getWebhookSecret(): string | null {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  return secret ? secret : null;
}
