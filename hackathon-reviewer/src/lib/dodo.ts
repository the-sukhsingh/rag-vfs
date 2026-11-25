/**
 * Dodo Payments server-side client & product mapping.
 * Never imported by client components: API keys and webhook secrets stay server-only.
 */

import DodoPayments from 'dodopayments';
import type { PlanId } from './open-innovation/plans';

export type PaidPlanId = Exclude<PlanId, 'sandbox'>;
export type BillingKind = 'plan' | 'topup';

export function dodoEnvironment(): 'test_mode' | 'live_mode' {
  return process.env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode' ? 'live_mode' : 'test_mode';
}

export function getDodoClient() {
  const bearerToken = (process.env.DODO_PAYMENTS_API_KEY || '').trim();
  const webhookKey = (process.env.DODO_PAYMENTS_WEBHOOK_KEY || '').trim();
  const environment = dodoEnvironment();
  return {
    client: new DodoPayments({
      bearerToken,
      ...(webhookKey ? { webhookKey } : {}),
      environment,
    }),
    environment,
    hasApiKey: bearerToken.length > 0,
    hasWebhookKey: webhookKey.length > 0,
  };
}

const PRODUCT_ENV: Record<PaidPlanId | 'topup', string> = {
  starter: 'DODO_PRODUCT_STARTER',
  event: 'DODO_PRODUCT_EVENT',
  scale: 'DODO_PRODUCT_SCALE',
  topup: 'DODO_PRODUCT_TOPUP',
};

export function resolveDodoProductId(kind: BillingKind, planId?: PaidPlanId): { ok: true; productId: string } | { ok: false; error: string } {
  const key = kind === 'topup' ? 'topup' : planId;
  if (!key) return { ok: false, error: 'Missing planId for plan checkout.' };
  const envName = PRODUCT_ENV[key];
  const productId = (process.env[envName] || '').trim();
  if (!productId) {
    return {
      ok: false,
      error: `Dodo Payments product is not configured (${envName}). Add it to .env.local to enable checkout.`,
    };
  }
  return { ok: true, productId };
}

export function appBaseUrl(req: Request): string {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const proto = req.headers.get('x-forwarded-proto') || 'http';
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (host) return `${proto}://${host}`;
  return new URL(req.url).origin;
}
