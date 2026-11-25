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
  privateRepos: boolean;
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
    privateRepos: false,
    priorityLane: false,
    features: [
      'Up to 3 AI-reviewed projects included',
      '1 re-review per project after edits or failures',
      'Five AI judges with editable criteria & weights',
      'Live code citations, video watch & fact-check dossier',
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
    privateRepos: false,
    priorityLane: false,
    features: [
      'Up to 50 AI-reviewed projects included',
      '1 re-review per project after edits or failures',
      'Up to 6 custom AI judges, criteria & weights',
      'Live code citations, video watch & fact-check dossier',
      'Top-up packs available ($29 / +25 reviews)',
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
    privateRepos: true,
    priorityLane: false,
    features: [
      'Up to 150 AI-reviewed projects included',
      'Up to 2 re-reviews per project (edits or organizer reruns)',
      'Up to 8 custom AI judges, rubrics, and weights',
      'Private GitHub repositories & unlimited co-organizers',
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
    privateRepos: true,
    priorityLane: true,
    features: [
      'Up to 500 AI-reviewed projects included',
      'Up to 3 re-reviews per project with full audit logs',
      'Priority Inngest concurrency lane near submission deadlines',
      'All Event features, custom rubrics & private repo support',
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
