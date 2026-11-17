/**
 * Shared rules for creating and editing a submission.
 */

import { inngest } from '@/inngest/client';
import { parseGitHubUrl } from '@/lib/github';
import { isYouTubeUrl } from './types';
import { logEvent, setSubmission } from './store';
import { checkLiveUrl } from './live';

export interface SubmissionFields {
  teamName: string;
  repoUrl: string;
  demoUrl: string;
  /** Optional: many projects (libraries, CLIs) have nothing to visit */
  liveUrl: string | null;
  pitch: string;
}

function text(v: unknown, max: number) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

/** Validate the form. Returns the cleaned fields, or field errors. */
export function validateSubmission(body: Record<string, unknown>):
  | { ok: true; fields: SubmissionFields }
  | { ok: false; errors: Partial<Record<keyof SubmissionFields, string>> } {
  const teamName = text(body.teamName, 80);
  const repoUrl = text(body.repoUrl, 300);
  const demoUrl = text(body.demoUrl, 300);
  const liveRaw = text(body.liveUrl, 500);
  const pitch = text(body.pitch, 1200);

  const errors: Partial<Record<keyof SubmissionFields, string>> = {};
  if (!teamName) errors.teamName = 'Enter a team or project name.';
  const parsed = parseGitHubUrl(repoUrl);
  if (!parsed || !/^https?:\/\/(www\.)?github\.com\//i.test(repoUrl)) errors.repoUrl = 'Enter a GitHub repository URL.';
  if (!isYouTubeUrl(demoUrl)) errors.demoUrl = 'Enter a public YouTube video link.';
  let liveUrl: string | null = null;
  if (liveRaw) {
    const live = checkLiveUrl(liveRaw);
    if (live.ok) liveUrl = live.url;
    else errors.liveUrl = live.error;
  }
  if (pitch.length < 20) errors.pitch = 'Describe the project in at least 20 characters.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, fields: { teamName, repoUrl: parsed!.fullUrl, demoUrl, liveUrl, pitch } };
}

/** Start the pipeline; on failure mark the submission failed and say why. */
export async function startPipeline(submissionId: string): Promise<string | null> {
  try {
    await inngest.send({ name: 'open-innovation/submission.created', data: { submissionId } });
    return null;
  } catch (err) {
    await setSubmission(submissionId, { status: 'failed' });
    await logEvent(submissionId, 'code', `Could not start the pipeline: ${(err as Error).message}`, 'error');
    return 'The review pipeline could not start. Try again in a minute.';
  }
}
