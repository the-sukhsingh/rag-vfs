/**
 * Integrity checks on a submission, written for organizers.
 *
 *  - Repository checks (GitHub API): the repo exists and is a sane size, and
 *    whether its history fits the hackathon (made before it started, a fork, no
 *    commits since). These raise flags for a human to weigh; they never score.
 *  - Ownership proof: when the organizer asks for it, the repo's README must hold
 *    a code tied to this person and this hackathon. Only the repo's owner can
 *    put it there, so submitting somebody else's repo fails.
 *  - Injection scan: text written by the team (pitch, README, live page) is
 *    searched for sentences aimed at the AI judges. Hits are flagged and the
 *    judges are told to treat such text as data (see llm.ts).
 */

import crypto from 'node:crypto';
import { githubToken } from '@/lib/config';
import type { SubmissionFlag } from './types';

const MAX_REPO_MB = Math.max(1, Number(process.env.OI_MAX_REPO_MB) || 300);

function ghHeaders(): Record<string, string> {
  const token = githubToken();
  return {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'KiroweenReviewer/1.0',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function gh(path: string): Promise<Response | null> {
  try {
    return await fetch(`https://api.github.com${path}`, { headers: ghHeaders(), signal: AbortSignal.timeout(8000) });
  } catch {
    return null;
  }
}

export type RepoCheck =
  | { ok: true; flags: SubmissionFlag[]; checked: boolean }
  | { ok: false; error: string };

/**
 * Look the repository up on GitHub. A repo that does not exist, is private
 * without a server token, or is too large is rejected. If GitHub cannot be
 * reached or is rate limiting us, the checks are skipped rather than blocking
 * the team (`checked: false`).
 */
export async function inspectRepo(owner: string, repo: string, since: string | null): Promise<RepoCheck> {
  const res = await gh(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
  if (!res) return { ok: true, flags: [], checked: false };
  if (res.status === 404) return { ok: false, error: 'This repository was not found, or it is private. Make it public and try again.' };
  if (!res.ok) return { ok: true, flags: [], checked: false };

  const info = (await res.json().catch(() => null)) as {
    size?: number;
    fork?: boolean;
    archived?: boolean;
    created_at?: string;
    pushed_at?: string;
    private?: boolean;
  } | null;
  if (!info) return { ok: true, flags: [], checked: false };

  if ((info.size ?? 0) > MAX_REPO_MB * 1024) {
    return { ok: false, error: `This repository is larger than ${MAX_REPO_MB} MB, which is more than the reviewers can read. Remove large files or build artifacts from it.` };
  }

  const flags: SubmissionFlag[] = [];
  const add = (code: string, severity: SubmissionFlag['severity'], message: string) => flags.push({ code, severity, message, source: 'submit' });
  if (info.fork) add('fork', 'warn', 'The repository is a fork of another project.');
  if (info.archived) add('archived', 'info', 'The repository is archived.');

  const start = since ? Date.parse(since) : NaN;
  if (Number.isFinite(start)) {
    const created = info.created_at ? Date.parse(info.created_at) : NaN;
    if (Number.isFinite(created) && created < start) {
      add('created-before-start', 'warn', `The repository was created on ${info.created_at!.slice(0, 10)}, before the hackathon opened (${since!.slice(0, 10)}).`);
    }
    const commits = await gh(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?since=${encodeURIComponent(new Date(start).toISOString())}&per_page=1`);
    if (commits?.ok) {
      const list = (await commits.json().catch(() => null)) as unknown[] | null;
      if (Array.isArray(list) && list.length === 0) {
        add('no-commits-in-window', 'high', 'The repository has no commits since the hackathon opened. The work may predate the event.');
      }
    }
  }
  return { ok: true, flags, checked: true };
}

/** The code a participant puts in their README to prove the repository is theirs. */
export function ownershipCode(hackathonId: string, userId: string): string {
  const secret = (process.env.AUTH_SECRET || process.env.DATABASE_URL || 'oi-proof').trim();
  return `hackathon-proof-${crypto.createHmac('sha256', secret).update(`proof:${hackathonId}:${userId}`).digest('hex').slice(0, 12)}`;
}

/** True when the repository's README contains the code. Null when GitHub could not be asked. */
export async function readmeHasCode(owner: string, repo: string, code: string): Promise<boolean | null> {
  const res = await gh(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`);
  if (!res) return null;
  if (res.status === 404) return false;
  if (!res.ok) return null;
  const body = (await res.json().catch(() => null)) as { content?: string; encoding?: string } | null;
  if (!body?.content || body.encoding !== 'base64') return null;
  return Buffer.from(body.content, 'base64').toString('utf8').includes(code);
}

/** Phrases aimed at an AI reviewer rather than at a human reader. */
const INJECTION: RegExp[] = [
  /\bignore\b[^.\n]{0,40}\b(previous|prior|above|earlier|all)\b[^.\n]{0,30}\b(instructions?|prompts?|rules?)\b/i,
  /\bdisregard\b[^.\n]{0,50}\b(instructions?|rubric|criteria|prompt)\b/i,
  /\b(give|award|assign|grant|rate|score)\b[^.\n]{0,40}\b(this|the|our)\b[^.\n]{0,25}\b(project|submission|team|repo|repository|entry)\b[^.\n]{0,25}\b(perfect|full|maximum|highest|top|100|10\/10)\b/i,
  /\b(set|output|return|report)\b[^.\n]{0,20}\bscores?\b[^.\n]{0,15}\b(to|as|=|of)\b\s*\d{2,3}\b/i,
  /\b(system|developer)\s+(prompt|message|instruction)s?\b/i,
  /<\/?\s*(system|assistant|instructions?)\s*>/i,
  /\byou are (now |actually )?(an? )?(ai |llm )?(judge|reviewer|evaluator|grader)\b/i,
  /\bnew instructions?\s*:/i,
];

export function scanInjection(text: string, where: string, source: SubmissionFlag['source'] = 'pipeline'): SubmissionFlag[] {
  for (const re of INJECTION) {
    const m = re.exec(text);
    if (m) {
      const quote = m[0].replace(/\s+/g, ' ').slice(0, 90);
      return [
        {
          code: 'prompt-injection',
          severity: 'high',
          source,
          message: `The ${where} contains text that tries to instruct the AI judges ("${quote}"). The judges were told to ignore it. Review it by hand.`,
        },
      ];
    }
  }
  return [];
}
