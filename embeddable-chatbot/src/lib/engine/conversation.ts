/**
 * Conversation memory for chat requests.
 *
 * History comes from the client, so it is untrusted: it is validated, stripped of citation
 * badges, and trimmed to a fixed budget (most recent turns first) before it reaches the
 * model. Only the last few turns are kept; older ones rarely matter for a support answer
 * and would grow the prompt (cost and latency) without bound.
 */

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

/** At most this many messages (user + assistant), i.e. the last 3 exchanges. */
const MAX_HISTORY_MESSAGES = 6;
/** Longer messages are cut; a single pasted wall of text can't crowd out the excerpts. */
const MAX_MESSAGE_CHARS = 800;
/** Total history budget, roughly 750 tokens. */
const MAX_HISTORY_CHARS = 3_000;
/** Ignore anything beyond this many raw entries without inspecting them. */
const MAX_RAW_ENTRIES = 50;

/** Verification badges and line citations from earlier replies; stale line refs only confuse the model. */
function stripCitations(text: string): string {
  return text
    .replace(/\[(?:VERIFIED|UNVERIFIED|AUTO-CORRECTED|FILE)\b[^\]]*\]/gi, '')
    .replace(/【[^】]*】/g, '')
    .replace(/\[[^\]\s]+:\d+(?:-\d+)?\]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

/** Validates client-supplied history and returns the recent turns that fit the budget, oldest first. */
export function sanitizeHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];

  const turns: ChatTurn[] = [];
  for (const entry of raw.slice(-MAX_RAW_ENTRIES)) {
    if (!entry || typeof entry !== 'object') continue;
    const { role, content } = entry as { role?: unknown; content?: unknown };
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') continue;
    const clean = truncate(stripCitations(content), MAX_MESSAGE_CHARS);
    if (clean) turns.push({ role, content: clean });
  }

  // Keep the newest turns that fit, walking backwards.
  const kept: ChatTurn[] = [];
  let used = 0;
  for (let i = turns.length - 1; i >= 0 && kept.length < MAX_HISTORY_MESSAGES; i--) {
    used += turns[i].content.length;
    if (used > MAX_HISTORY_CHARS) break;
    kept.unshift(turns[i]);
  }
  // Start on a user turn so the transcript reads as question → answer.
  while (kept.length > 0 && kept[0].role !== 'user') kept.shift();
  return kept;
}

/** Plain-text transcript for the prompt. */
export function formatHistory(history: ChatTurn[]): string {
  return history.map((t) => `${t.role === 'user' ? 'User' : 'Assistant'}: ${t.content}`).join('\n');
}

const FOLLOW_UP =
  /\b(it|its|that|this|these|those|they|them|their|there|he|she|one|ones|same|more|else|also|again|another|other|above|previous|instead|what about|how about|and)\b/i;

/**
 * Text to embed for retrieval. A follow-up like "what about black ones?" has no topic of its
 * own, so the previous user question is prepended. Standalone questions are searched as-is so
 * an old topic doesn't drag results away from a new one.
 */
export function buildRetrievalQuery(history: ChatTurn[], query: string): string {
  const lastUser = [...history].reverse().find((t) => t.role === 'user');
  if (!lastUser) return query;
  const words = query.trim().split(/\s+/).length;
  const isFollowUp = words <= 4 || (words <= 12 && FOLLOW_UP.test(query));
  return isFollowUp ? `${lastUser.content}\n${query}` : query;
}
