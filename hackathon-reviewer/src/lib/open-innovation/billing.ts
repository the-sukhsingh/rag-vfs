/**
 * Per-hackathon billing records and idempotent Dodo Payments webhook fulfillment.
 * Access (plan upgrades and +25 review top-up packs) is granted ONLY from verified
 * webhooks, never from return_url query parameters.
 */

import { and, desc, eq, sql } from 'drizzle-orm';
import type DodoPayments from 'dodopayments';
import { ensureDatabaseInitialized, getDb, schema } from '@/db';
import { getDodoClient } from '@/lib/dodo';
import { TOP_UP_PACK, normalisePlanId, type PlanId } from './plans';

const PLAN_RANK: Record<PlanId, number> = {
  sandbox: 0,
  starter: 1,
  event: 2,
  scale: 3,
};

export function canUpgradePlan(current: PlanId, target: PlanId): boolean {
  return PLAN_RANK[target] > PLAN_RANK[current];
}

export interface BillingPaymentRecord {
  id: string;
  hackathonId: string;
  userId: string | null;
  checkoutSessionId: string | null;
  paymentId: string | null;
  kind: 'plan' | 'topup';
  planId: string | null;
  quantity: number;
  amountCents: number | null;
  currency: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export async function listHackathonPayments(hackathonId: string): Promise<BillingPaymentRecord[]> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select()
    .from(schema.billingPayments)
    .where(eq(schema.billingPayments.hackathonId, hackathonId))
    .orderBy(desc(schema.billingPayments.createdAt));
  return rows.map((r) => ({
    id: r.id,
    hackathonId: r.hackathonId,
    userId: r.userId,
    checkoutSessionId: r.checkoutSessionId,
    paymentId: r.paymentId,
    kind: r.kind === 'topup' ? 'topup' : 'plan',
    planId: r.planId,
    quantity: r.quantity,
    amountCents: r.amountCents,
    currency: r.currency,
    status: r.status,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function recordPendingCheckout(input: {
  id: string;
  hackathonId: string;
  userId: string;
  checkoutSessionId: string;
  kind: 'plan' | 'topup';
  planId?: string | null;
  quantity: number;
  amountCents: number;
}) {
  await ensureDatabaseInitialized();
  const at = new Date().toISOString();
  await getDb().insert(schema.billingPayments).values({
    id: input.id,
    hackathonId: input.hackathonId,
    userId: input.userId,
    checkoutSessionId: input.checkoutSessionId,
    paymentId: null,
    kind: input.kind,
    planId: input.planId ?? null,
    quantity: input.quantity,
    amountCents: input.amountCents,
    currency: 'USD',
    status: 'pending',
    createdAt: at,
    updatedAt: at,
  });
}

async function applyGrantForPayment(
  hackathonId: string,
  kind: 'plan' | 'topup',
  planId: PlanId | null,
  quantity: number,
) {
  const db = getDb();
  const [hackathon] = await db.select().from(schema.hackathons).where(eq(schema.hackathons.id, hackathonId)).limit(1);
  if (!hackathon) return;

  if (kind === 'plan' && planId && planId !== 'sandbox') {
    const current = normalisePlanId(hackathon.planId);
    if (PLAN_RANK[planId] > PLAN_RANK[current]) {
      await db.update(schema.hackathons).set({ planId }).where(eq(schema.hackathons.id, hackathon.id));
    }
  } else if (kind === 'topup') {
    const added = Math.max(1, quantity) * TOP_UP_PACK.submissions;
    await db
      .update(schema.hackathons)
      .set({ extraSubmissions: sql`${schema.hackathons.extraSubmissions} + ${added}` })
      .where(eq(schema.hackathons.id, hackathon.id));
  }
}

async function revokeGrantForPayment(row: typeof schema.billingPayments.$inferSelect) {
  const db = getDb();
  if (row.kind === 'topup') {
    const removed = Math.max(1, row.quantity) * TOP_UP_PACK.submissions;
    await db
      .update(schema.hackathons)
      .set({ extraSubmissions: sql`GREATEST(0, ${schema.hackathons.extraSubmissions} - ${removed})` })
      .where(eq(schema.hackathons.id, row.hackathonId));
    return;
  }

  // Recompute the highest remaining active paid plan for this hackathon
  const activePlans = await db
    .select({ planId: schema.billingPayments.planId })
    .from(schema.billingPayments)
    .where(
      and(
        eq(schema.billingPayments.hackathonId, row.hackathonId),
        eq(schema.billingPayments.kind, 'plan'),
        eq(schema.billingPayments.status, 'succeeded'),
      ),
    );
  let best: PlanId = 'sandbox';
  for (const p of activePlans) {
    const candidate = normalisePlanId(p.planId);
    if (PLAN_RANK[candidate] > PLAN_RANK[best]) best = candidate;
  }
  await db.update(schema.hackathons).set({ planId: best }).where(eq(schema.hackathons.id, row.hackathonId));
}

function parseQuantity(raw: unknown): number {
  const n = Math.floor(Number(raw));
  return Number.isFinite(n) && n >= 1 ? Math.min(20, n) : 1;
}

export async function processDodoWebhookEvent(
  webhookId: string,
  event: DodoPayments.UnwrapWebhookEvent,
): Promise<{ duplicate: boolean; handled: boolean }> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const at = new Date().toISOString();

  // Claim webhook-id atomically; Dodo retries on non-2xx and may deliver duplicates
  const claimed = await db
    .insert(schema.billingWebhookEvents)
    .values({ webhookId, eventType: event.type, receivedAt: at })
    .onConflictDoNothing()
    .returning({ webhookId: schema.billingWebhookEvents.webhookId });
  if (claimed.length === 0) {
    return { duplicate: true, handled: false };
  }

  if (event.type === 'payment.succeeded') {
    const payment = event.data;
    const meta = (payment.metadata ?? {}) as Record<string, string | undefined>;
    const hackathonId = (meta.hackathon_id || '').trim();
    const kind = meta.kind === 'topup' ? 'topup' : meta.kind === 'plan' ? 'plan' : null;
    if (!hackathonId || !kind) return { duplicate: false, handled: false };

    const planId = kind === 'plan' ? normalisePlanId(meta.plan_id) : null;
    const quantity = parseQuantity(meta.quantity);
    const userId = meta.user_id?.trim() || null;

    // Deduplicate on payment_id so two webhook deliveries for one payment never double-credit
    const [existingByPayment] = await db
      .select()
      .from(schema.billingPayments)
      .where(eq(schema.billingPayments.paymentId, payment.payment_id))
      .limit(1);
    if (existingByPayment?.status === 'succeeded') {
      return { duplicate: false, handled: true };
    }

    const checkoutRef = meta.checkout_ref?.trim() || null;
    if (checkoutRef) {
      const upd = await db
        .update(schema.billingPayments)
        .set({
          paymentId: payment.payment_id,
          amountCents: payment.total_amount ?? null,
          currency: payment.currency ?? 'USD',
          status: 'succeeded',
          updatedAt: at,
        })
        .where(eq(schema.billingPayments.id, checkoutRef))
        .returning({ id: schema.billingPayments.id });
      if (upd.length === 0) {
        await db
          .insert(schema.billingPayments)
          .values({
            id: checkoutRef,
            hackathonId,
            userId,
            checkoutSessionId: null,
            paymentId: payment.payment_id,
            kind,
            planId,
            quantity,
            amountCents: payment.total_amount ?? null,
            currency: payment.currency ?? 'USD',
            status: 'succeeded',
            createdAt: at,
            updatedAt: at,
          })
          .onConflictDoNothing();
      }
    } else {
      await db
        .insert(schema.billingPayments)
        .values({
          id: `pay_${payment.payment_id}`,
          hackathonId,
          userId,
          checkoutSessionId: null,
          paymentId: payment.payment_id,
          kind,
          planId,
          quantity,
          amountCents: payment.total_amount ?? null,
          currency: payment.currency ?? 'USD',
          status: 'succeeded',
          createdAt: at,
          updatedAt: at,
        })
        .onConflictDoNothing();
    }

    await applyGrantForPayment(hackathonId, kind, planId, quantity);
    return { duplicate: false, handled: true };
  }

  if (event.type === 'payment.failed' || event.type === 'payment.cancelled') {
    const payment = event.data;
    const status = event.type === 'payment.failed' ? 'failed' : 'cancelled';
    const meta = (payment.metadata ?? {}) as Record<string, string | undefined>;
    const checkoutRef = meta.checkout_ref?.trim();
    if (checkoutRef) {
      await db
        .update(schema.billingPayments)
        .set({ paymentId: payment.payment_id, status, updatedAt: at })
        .where(eq(schema.billingPayments.id, checkoutRef));
    }
    return { duplicate: false, handled: true };
  }

  if (event.type === 'refund.succeeded') {
    const refund = event.data;
    if (refund.is_partial) return { duplicate: false, handled: true };
    const [row] = await db
      .select()
      .from(schema.billingPayments)
      .where(eq(schema.billingPayments.paymentId, refund.payment_id))
      .limit(1);
    if (!row || row.status !== 'succeeded') return { duplicate: false, handled: true };

    await db
      .update(schema.billingPayments)
      .set({ status: 'refunded', updatedAt: at })
      .where(eq(schema.billingPayments.id, row.id));
    await revokeGrantForPayment(row);
    return { duplicate: false, handled: true };
  }

  if (
    event.type === 'dispute.opened' ||
    event.type === 'dispute.accepted' ||
    event.type === 'dispute.lost' ||
    event.type === 'dispute.won' ||
    event.type === 'dispute.cancelled'
  ) {
    const { client, hasApiKey } = getDodoClient();
    const disputeId = event.data.dispute_id;
    let paymentId = (event.data as { payment_id?: string }).payment_id;
    if (!paymentId && hasApiKey) {
      const dispute = await client.disputes.retrieve(disputeId).catch(() => null);
      paymentId = dispute?.payment_id;
    }
    if (!paymentId) return { duplicate: false, handled: false };

    const [row] = await db
      .select()
      .from(schema.billingPayments)
      .where(eq(schema.billingPayments.paymentId, paymentId))
      .limit(1);
    if (!row) return { duplicate: false, handled: false };

    if (event.type === 'dispute.opened' || event.type === 'dispute.accepted' || event.type === 'dispute.lost') {
      if (row.status === 'succeeded') {
        await db
          .update(schema.billingPayments)
          .set({ status: 'disputed', updatedAt: at })
          .where(eq(schema.billingPayments.id, row.id));
        await revokeGrantForPayment(row);
      }
    } else if (event.type === 'dispute.won' || event.type === 'dispute.cancelled') {
      if (row.status === 'disputed') {
        await db
          .update(schema.billingPayments)
          .set({ status: 'succeeded', updatedAt: at })
          .where(eq(schema.billingPayments.id, row.id));
        await applyGrantForPayment(
          row.hackathonId,
          row.kind === 'topup' ? 'topup' : 'plan',
          row.planId ? normalisePlanId(row.planId) : null,
          row.quantity,
        );
      }
    }
    return { duplicate: false, handled: true };
  }

  return { duplicate: false, handled: false };
}
