/**
 * Managed pricing tiers and submission/re-review guardrails for Quorum.
 * Single source of truth for the pricing page, homepage pricing section,
 * organizer console, and API quota enforcement.
 */

export type PlanId = 'sandbox' | 'starter' | 'event' | 'scale';

export interface PlanSpec {
  id: PlanId;
  name: string;
  priceUsd: number;
  billingLabel: string;
  tagline: string;
  description: string;
  recommended?: boolean;
  ctaLabel: string;
  includedSubmissions: number;
  maxRerunsPerSubmission: number;
  maxJudges: number;
  maxFactCheckClaims: number;
  maxFactCheckPass2: number;
  priorityLane: boolean;
  features: string[];
}

export const TOP_UP_PACK = {
  submissions: 25,
  priceUsd: 29,
} as const;

export const PLANS: Record<PlanId, PlanSpec> = {
  sandbox: {
    id: 'sandbox',
    name: 'Sandbox',
    priceUsd: 0,
    billingLabel: 'free trial per workspace',
    tagline: 'Test on real repositories before your event',
    description: 'For organizers verifying the pipeline on 2–3 sample projects before opening registration.',
    ctaLabel: 'Start sandbox',
    includedSubmissions: 3,
    maxRerunsPerSubmission: 1,
    maxJudges: 5,
    maxFactCheckClaims: 8,
    maxFactCheckPass2: 3,
    priorityLane: false,
    features: [
      'Up to 3 reviewed projects included',
      '1 re-review per project after edits or failures',
      'Up to 8 verified claims checked per project',
      'Five AI judges with editable criteria & weights',
      'Public leaderboard and community arena voting',
    ],
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    priceUsd: 49,
    billingLabel: 'per hackathon, one-time pass',
    tagline: 'Built for club, local, and weekend sprints',
    description: 'For student clubs, meetups, and focused hackathons reviewing up to 50 projects.',
    ctaLabel: 'Get Starter pass',
    includedSubmissions: 50,
    maxRerunsPerSubmission: 1,
    maxJudges: 6,
    maxFactCheckClaims: 14,
    maxFactCheckPass2: 6,
    priorityLane: false,
    features: [
      'Up to 50 reviewed projects included',
      '1 re-review per project after edits or failures',
      'Up to 14 verified claims checked per project',
      'Up to 6 custom AI judges, criteria & weights',
      'Top-up packs available ($29 / +25 projects)',
    ],
  },
  event: {
    id: 'event',
    name: 'Event',
    priceUsd: 149,
    billingLabel: 'per hackathon, one-time pass',
    tagline: 'Everything needed for a live hackathon weekend',
    description: 'For university, community, and sponsor hackathons running a full judging & arena cycle.',
    recommended: true,
    ctaLabel: 'Run an event',
    includedSubmissions: 150,
    maxRerunsPerSubmission: 2,
    maxJudges: 8,
    maxFactCheckClaims: 20,
    maxFactCheckPass2: 10,
    priorityLane: false,
    features: [
      'Up to 150 reviewed projects included',
      'Up to 2 re-reviews per project (edits or organizer reruns)',
      'Up to 20 verified claims checked per project',
      'Up to 8 custom AI judges & unlimited co-organizers',
      'Custom arena judge/vote split & top-up packs ($29 / +25)',
    ],
  },
  scale: {
    id: 'scale',
    name: 'Scale',
    priceUsd: 349,
    billingLabel: 'per flagship or multi-track event',
    tagline: 'High-volume judging with deadline burst priority',
    description: 'For national hackathons, accelerators, and global challenges expecting heavy deadline surges.',
    ctaLabel: 'Get Scale pass',
    includedSubmissions: 500,
    maxRerunsPerSubmission: 3,
    maxJudges: 8,
    maxFactCheckClaims: 30,
    maxFactCheckPass2: 15,
    priorityLane: true,
    features: [
      'Up to 500 reviewed projects included',
      'Up to 3 re-reviews per project with full audit logs',
      'Up to 30 verified claims checked per project',
      'Priority review queue near submission deadlines',
      'Dedicated event-weekend support & volume top-ups',
    ],
  },
};

export const PLAN_LIST: PlanSpec[] = [PLANS.sandbox, PLANS.starter, PLANS.event, PLANS.scale];
export const PAID_PLANS: PlanSpec[] = [PLANS.starter, PLANS.event, PLANS.scale];

export function normalisePlanId(raw: unknown): PlanId {
  if (raw === 'starter' || raw === 'event' || raw === 'scale' || raw === 'sandbox') return raw;
  return 'sandbox';
}

export function getPlan(id: PlanId | string | null | undefined): PlanSpec {
  return PLANS[normalisePlanId(id)];
}

export interface HackathonQuota {
  planId: PlanId;
  planName: string;
  includedSubmissions: number;
  extraSubmissions: number;
  limit: number;
  used: number;
  remaining: number;
  maxRerunsPerSubmission: number;
  maxJudges: number;
  maxFactCheckClaims: number;
  maxFactCheckPass2: number;
}

export function computeHackathonQuota(
  planId: PlanId | string | null | undefined,
  extraSubmissions: number,
  aiRunsUsed: number,
): HackathonQuota {
  const plan = getPlan(planId);
  const extra = Math.max(0, Math.floor(Number(extraSubmissions) || 0));
  const used = Math.max(0, Math.floor(Number(aiRunsUsed) || 0));
  const limit = plan.includedSubmissions + extra;
  return {
    planId: plan.id,
    planName: plan.name,
    includedSubmissions: plan.includedSubmissions,
    extraSubmissions: extra,
    limit,
    used,
    remaining: Math.max(0, limit - used),
    maxRerunsPerSubmission: plan.maxRerunsPerSubmission,
    maxJudges: plan.maxJudges,
    maxFactCheckClaims: plan.maxFactCheckClaims,
    maxFactCheckPass2: plan.maxFactCheckPass2,
  };
}

/** Pick the lowest-cost plan + top-up combination for an expected submission count. */
export function recommendPlanForCount(submissions: number): {
  plan: PlanSpec;
  topUpPacks: number;
  totalUsd: number;
  coveredSubmissions: number;
} {
  const count = Math.max(1, Math.round(submissions));
  if (count <= PLANS.sandbox.includedSubmissions) {
    return { plan: PLANS.sandbox, topUpPacks: 0, totalUsd: 0, coveredSubmissions: PLANS.sandbox.includedSubmissions };
  }

  const options = PAID_PLANS.map((plan) => {
    const topUpPacks = Math.max(0, Math.ceil((count - plan.includedSubmissions) / TOP_UP_PACK.submissions));
    return {
      plan,
      topUpPacks,
      totalUsd: plan.priceUsd + topUpPacks * TOP_UP_PACK.priceUsd,
      coveredSubmissions: plan.includedSubmissions + topUpPacks * TOP_UP_PACK.submissions,
    };
  });

  return options.reduce((best, cur) =>
    cur.totalUsd < best.totalUsd || (cur.totalUsd === best.totalUsd && cur.plan.includedSubmissions > best.plan.includedSubmissions)
      ? cur
      : best,
  );
}
