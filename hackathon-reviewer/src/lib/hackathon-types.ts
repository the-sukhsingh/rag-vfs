import type { HackathonQuota, PlanId } from './open-innovation/plans';
import type { OpenInnovationConfig } from './open-innovation/types';

export type HackathonStatus = 'active' | 'upcoming' | 'completed';

/**
 * A hackathon. Every hackathon is open innovation: teams build anything,
 * agents review code and demo, judge personas score, the arena decides.
 * Only 'active' hackathons take submissions.
 */
export interface Hackathon {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: HackathonStatus;
  startDate: string;
  config: OpenInnovationConfig;
  planId: PlanId;
  extraSubmissions: number;
  aiRunsUsed: number;
  quota: HackathonQuota;
  /** ISO time after which nobody can submit or edit a project. Null means no deadline. */
  submissionDeadline: string | null;
  /** Filled by list endpoints */
  submissionsCount?: number;
}

/** Seeded into an empty database */
export const DEFAULT_HACKATHONS: Omit<Hackathon, 'config' | 'planId' | 'extraSubmissions' | 'aiRunsUsed' | 'quota' | 'submissionDeadline'>[] = [
  {
    id: 'kiroween-grand-final',
    name: 'Kiroween Grand Final 2026',
    slug: 'kiroween-grand-final',
    description: 'Build anything with an AI agent at its core. Judged on product, engineering, business, design and originality.',
    status: 'active',
    startDate: '2026-10-15',
  },
];

/** Whether projects can be submitted or edited right now: the hackathon is active and its deadline, if any, has not passed. */
export function submissionsOpen(h: Pick<Hackathon, 'status' | 'submissionDeadline'>, at = Date.now()): boolean {
  if (h.status !== 'active') return false;
  if (!h.submissionDeadline) return true;
  const end = Date.parse(h.submissionDeadline);
  return !Number.isFinite(end) || at < end;
}
