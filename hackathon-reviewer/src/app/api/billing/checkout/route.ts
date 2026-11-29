import { NextResponse } from 'next/server';
import { getHackathonById } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser, isOrganizer } from '@/lib/session';
import { rateLimit, tooMany } from '@/lib/rate-limit';
import { appBaseUrl, getDodoClient, resolveDodoProductId, type PaidPlanId } from '@/lib/dodo';
import { canUpgradePlan, recordPendingCheckout } from '@/lib/open-innovation/billing';
import { PLANS, TOP_UP_PACK } from '@/lib/open-innovation/plans';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ success: false, error: 'Sign in to continue.' }, { status: 401 });
  if (!isOrganizer(user)) {
    return NextResponse.json({ success: false, error: 'Only organizer accounts can purchase hackathon passes.' }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    hackathonId?: unknown;
    kind?: unknown;
    planId?: unknown;
    quantity?: unknown;
  };

  const hackathonId = typeof body.hackathonId === 'string' ? body.hackathonId.trim() : '';
  const hackathon = hackathonId ? await getHackathonById(hackathonId) : undefined;
  if (!hackathon) {
    return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  }
  if (!(await canManageHackathon(user, hackathon.id))) {
    return NextResponse.json({ success: false, error: 'You do not manage this hackathon.' }, { status: 403 });
  }
  const limit = await rateLimit('checkout', user.id, 15, 3600);
  if (!limit.ok) return tooMany(limit.retryAfter, 'checkout attempts');

  const kind = body.kind === 'topup' ? 'topup' : body.kind === 'plan' ? 'plan' : null;
  if (!kind) {
    return NextResponse.json({ success: false, error: 'Specify kind: "plan" or "topup".' }, { status: 400 });
  }

  let paidPlanId: PaidPlanId | undefined;
  let quantity = 1;
  let amountCents = 0;

  if (kind === 'plan') {
    if (body.planId !== 'starter' && body.planId !== 'event' && body.planId !== 'scale') {
      return NextResponse.json({ success: false, error: 'Choose Starter, Event, or Scale.' }, { status: 400 });
    }
    paidPlanId = body.planId;
    if (!canUpgradePlan(hackathon.planId, paidPlanId)) {
      return NextResponse.json(
        { success: false, error: `This hackathon is already on ${hackathon.quota.planName} or higher.` },
        { status: 409 },
      );
    }
    amountCents = PLANS[paidPlanId].priceUsd * 100;
  } else {
    if (hackathon.planId === 'sandbox') {
      return NextResponse.json(
        { success: false, error: 'Upgrade this hackathon to Starter, Event, or Scale before adding top-up packs.' },
        { status: 400 },
      );
    }
    const q = Math.floor(Number(body.quantity ?? 1));
    if (!Number.isFinite(q) || q < 1 || q > 20) {
      return NextResponse.json({ success: false, error: 'Top-up quantity must be between 1 and 20 packs.' }, { status: 400 });
    }
    quantity = q;
    amountCents = TOP_UP_PACK.priceUsd * 100 * quantity;
  }

  const { client, hasApiKey } = getDodoClient();
  if (!hasApiKey) {
    return NextResponse.json(
      { success: false, error: 'Dodo Payments is not configured on this server (DODO_PAYMENTS_API_KEY).' },
      { status: 503 },
    );
  }
  const prod = resolveDodoProductId(kind, paidPlanId);
  if (!prod.ok) {
    return NextResponse.json({ success: false, error: prod.error }, { status: 503 });
  }

  const checkoutRef = `chk_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const returnUrl = `${appBaseUrl(req)}/checkout/success?hackathonId=${encodeURIComponent(hackathon.id)}&ref=${encodeURIComponent(checkoutRef)}`;

  try {
    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: prod.productId, quantity }],
      customer: { email: user.email, name: user.name },
      metadata: {
        checkout_ref: checkoutRef,
        hackathon_id: hackathon.id,
        user_id: user.id,
        kind,
        ...(paidPlanId ? { plan_id: paidPlanId } : {}),
        quantity: String(quantity),
      },
      return_url: returnUrl,
    });

    await recordPendingCheckout({
      id: checkoutRef,
      hackathonId: hackathon.id,
      userId: user.id,
      checkoutSessionId: session.session_id,
      kind,
      planId: paidPlanId ?? null,
      quantity,
      amountCents,
    });

    return NextResponse.json({
      success: true,
      checkoutUrl: session.checkout_url,
      sessionId: session.session_id,
    });
  } catch (err) {
    const msg = (err as Error)?.message || 'Could not create Dodo checkout session.';
    return NextResponse.json({ success: false, error: msg }, { status: 502 });
  }
}
