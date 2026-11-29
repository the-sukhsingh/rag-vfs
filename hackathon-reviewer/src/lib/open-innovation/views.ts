/**
 * What the API sends to the browser for a submission. Judge scores are
 * removed while the project is in an open arena match (enforced here, on the
 * server, not just hidden in the UI).
 */

import { getHackathonById } from '@/lib/hackathons';
import { openMatchSubmissionIds } from './arena';
import { getEvents, getSteps, getSubmission } from './store';
import { normaliseConfig, type PipelineStep, type Submission } from './types';
import { summarizeSubmissionUsage } from './usage';

export const SCORES_HIDDEN = 'Scores are hidden until results are announced.';

export interface Viewer {
  canManage: boolean;
  isOwner: boolean;
}

/**
 * In shortlist mode there is no arena to wait for, so scores stay private to the
 * organizers and the project's own team until the hackathon is marked finished.
 * This is what stops results leaking before the organizers' own judges decide.
 */
export function shortlistHidesScores(
  hackathon: { status: string; config: { mode: string } } | null | undefined,
  viewer: Viewer,
): boolean {
  return hackathon?.config.mode === 'shortlist' && hackathon.status !== 'completed' && !viewer.canManage && !viewer.isOwner;
}

export function redactSubmission(s: Submission): Submission {
  return { ...s, score: null, judgeScores: null, shortlisted: false };
}

export function redactStep(step: PipelineStep): PipelineStep {
  // The fact file stays public; the marks and their explanation do not
  if (step.step === 'dossier' && step.status === 'done') {
    const o = step.output as { document?: string } | null;
    return { ...step, summary: 'The project document is ready. The marking explanation is hidden until results are announced.', output: { document: o?.document ?? '', scoring: null } };
  }
  if (!step.step.startsWith('judge:') || step.status !== 'done') return step;
  return { ...step, summary: SCORES_HIDDEN, output: { hidden: true } };
}

export async function submissionSnapshot(id: string, afterEventId = 0, viewer: Viewer = { canManage: false, isOwner: false }) {
  const sub = await getSubmission(id);
  if (!sub) return null;
  const [steps, events, hackathon, open] = await Promise.all([
    getSteps(id),
    getEvents(id, afterEventId),
    getHackathonById(sub.hackathonId),
    openMatchSubmissionIds(sub.hackathonId),
  ]);
  const hidden = open.has(id) || shortlistHidesScores(hackathon, viewer);
  const judges = normaliseConfig(hackathon?.config ?? null).judges;
  // Compute AI token & pricing rollup from raw steps before score redaction (usage has no scores)
  const aiUsage = sub.aiUsage ?? summarizeSubmissionUsage(steps);
  const submissionWithUsage: Submission = { ...sub, aiUsage };
  return {
    submission: hidden ? redactSubmission(submissionWithUsage) : submissionWithUsage,
    steps: hidden ? steps.map(redactStep) : steps,
    // Judge log lines include scores ("scored 72 / 100"); hide those too
    events: hidden ? events.map((e) => (e.step.startsWith('judge:') && /scored/i.test(e.message) ? { ...e, message: SCORES_HIDDEN } : e)) : events,
    judges: judges.map((j) => ({ id: j.id, name: j.name, weight: j.weight, criteria: j.criteria })),
    hackathon: hackathon ? { id: hackathon.id, name: hackathon.name } : null,
    scoresHidden: hidden,
  };
}

export type SubmissionSnapshot = NonNullable<Awaited<ReturnType<typeof submissionSnapshot>>>;
