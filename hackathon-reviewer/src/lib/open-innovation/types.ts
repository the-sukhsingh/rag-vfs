/**
 * Open-innovation mode: shared types and defaults.
 * Safe for client and server.
 *
 * Flow: a team submits once (repo + public YouTube demo + pitch). The pipeline
 * runs `code` and `demo` in parallel, then `factcheck` (needs both), then the
 * judge personas in parallel (each sees the same evidence, never another
 * judge's score). Judged projects are paired in the arena, where logged-in
 * users vote; the match result blends judge and vote shares.
 */

export interface JudgePersona {
  id: string;
  name: string;
  /** What this judge cares about, used in its system prompt */
  focus: string;
  criteria: string[];
  /** Relative weight, 0 to 100. Weights are normalised over judges that scored. */
  weight: number;
}

export interface ArenaConfig {
  /** Share of the match result from judge scores, 0 to 100. Votes get the rest. */
  judgeWeight: number;
}

/**
 * How the final ranking is reached.
 *  arena:     judged projects are paired in a public bracket and the crowd votes.
 *  shortlist: no arena. The AI scores rank the projects, the organizer picks a
 *             top N and hands it to their own judges. Scores stay private until
 *             the hackathon is marked finished.
 */
export type JudgingMode = 'arena' | 'shortlist';

export interface ShortlistConfig {
  /** How many projects "pick top" selects, 1 to 100 */
  size: number;
}

export interface OpenInnovationConfig {
  judges: JudgePersona[];
  arena: ArenaConfig;
  mode: JudgingMode;
  shortlist: ShortlistConfig;
  /**
   * When true a team must paste a code tied to them into the repository's README
   * before submitting, which proves the repository is theirs.
   */
  requireRepoProof: boolean;
}

/** Something an organizer should look at before trusting a submission. Never changes a score by itself. */
export interface SubmissionFlag {
  code: string;
  severity: 'info' | 'warn' | 'high';
  message: string;
  /** submit: raised when the entry was saved. pipeline: raised during the review run. */
  source: 'submit' | 'pipeline';
}

export const DEFAULT_JUDGES: JudgePersona[] = [
  {
    id: 'product',
    name: 'Product judge',
    focus: 'Whether the project solves a clear problem for a clear user, and how complete and usable it is.',
    criteria: ['Problem clarity', 'User experience', 'Completeness'],
    weight: 20,
  },
  {
    id: 'engineering',
    name: 'Engineering judge',
    focus: 'Code quality, technical depth, and whether the demo is backed by real code.',
    criteria: ['Code quality', 'Technical depth', 'Claims backed by code'],
    weight: 20,
  },
  {
    id: 'investor',
    name: 'Investor judge',
    focus: 'Whether this could become a product people pay for, and how big the opportunity is.',
    criteria: ['Market need', 'Business viability', 'Defensibility'],
    weight: 20,
  },
  {
    id: 'design',
    name: 'Design judge',
    focus: 'Interface quality, clarity of the flows shown in the demo, and attention to detail.',
    criteria: ['Visual quality', 'Flow clarity', 'Accessibility and polish'],
    weight: 20,
  },
  {
    id: 'innovation',
    name: 'Innovation judge',
    focus: 'Originality of the idea and of its execution compared to existing solutions.',
    criteria: ['Originality', 'Creative use of technology', 'Ambition'],
    weight: 20,
  },
];

export const DEFAULT_OPEN_INNOVATION_CONFIG: OpenInnovationConfig = {
  judges: DEFAULT_JUDGES,
  arena: { judgeWeight: 70 },
  mode: 'arena',
  shortlist: { size: 10 },
  requireRepoProof: false,
};

export function normaliseConfig(raw: unknown): OpenInnovationConfig {
  const c = (raw && typeof raw === 'object' ? raw : {}) as Partial<OpenInnovationConfig>;
  const judges = Array.isArray(c.judges) && c.judges.length > 0 ? c.judges : DEFAULT_JUDGES;
  const judgeWeight = clamp(Number(c.arena?.judgeWeight ?? 70), 0, 100);
  return {
    judges: judges.map((j) => ({
      id: String(j.id),
      name: String(j.name),
      focus: String(j.focus ?? ''),
      criteria: Array.isArray(j.criteria) ? j.criteria.map(String) : [],
      weight: clamp(Number(j.weight) || 0, 0, 100),
    })),
    arena: { judgeWeight },
    mode: c.mode === 'shortlist' ? 'shortlist' : 'arena',
    shortlist: { size: Math.round(clamp(Number(c.shortlist?.size ?? 10), 1, 100)) },
    requireRepoProof: c.requireRepoProof === true,
  };
}

export function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));
}

/* ---------- Pipeline ---------- */

export type StepId = 'code' | 'demo' | 'live' | 'factcheck' | `judge:${string}` | 'dossier';
export type StepStatus = 'waiting' | 'running' | 'done' | 'failed';

export interface StepEvent {
  id: number;
  step: string;
  at: string;
  level: 'info' | 'warn' | 'error';
  message: string;
}

export interface PipelineStep {
  step: string;
  status: StepStatus;
  progress: number;
  summary: string | null;
  error: string | null;
  output: unknown;
  startedAt: string | null;
  finishedAt: string | null;
}

/**
 * submitted: saved, waiting for an organizer to start judging (nothing runs on its own)
 * queued/running: the review is in progress
 * judged/failed: the review finished
 */
export type SubmissionStatus = 'submitted' | 'queued' | 'running' | 'judged' | 'failed';

export interface AiModalityTokens {
  modality: string;
  tokens: number;
}

export interface AiPricingBreakdown {
  inputPer1M: number;
  outputPer1M: number;
  cachedPer1M: number;
  inputCostUsd: number;
  outputCostUsd: number;
  cachedCostUsd: number;
}

export interface AiCallUsage {
  label: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  cachedTokens: number;
  allTokens: number;
  costUsd: number | null;
  pricing: AiPricingBreakdown | null;
  inputByModality?: AiModalityTokens[];
  outputByModality?: AiModalityTokens[];
  durationMs?: number;
}

export interface StepAiUsage {
  step?: string;
  model: string | null;
  calls: number;
  repairedCalls: number;
  inputTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  cachedTokens: number;
  allTokens: number;
  costUsd: number | null;
  pricing: { inputCostUsd: number; outputCostUsd: number; cachedCostUsd: number } | null;
  breakdown: AiCallUsage[];
}

export interface SubmissionAiUsage {
  inputTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  cachedTokens: number;
  allTokens: number;
  calls: number;
  repairedCalls: number;
  costUsd: number | null;
  pricing: { inputCostUsd: number; outputCostUsd: number; cachedCostUsd: number } | null;
  models: string[];
  steps: Record<string, StepAiUsage>;
}

export interface Submission {
  id: string;
  hackathonId: string;
  teamName: string;
  repoUrl: string;
  demoUrl: string;
  /** Optional link to the running product */
  liveUrl: string | null;
  pitch: string;
  submittedBy: string | null;
  status: SubmissionStatus;
  /** Weighted judge score, 0 to 100. Null until judged, or while redacted. */
  score: number | null;
  /** Per-judge scores, keyed by persona id. Null while redacted. */
  judgeScores: Record<string, number | null> | null;
  /** Aggregated AI token & pricing metadata across pipeline steps. */
  aiUsage?: SubmissionAiUsage | null;
  /** Number of judging runs started for this submission. 0 until an organizer runs it. */
  runCount?: number;
  /** Picked by the organizer for the hand-off to their own judges (shortlist mode) */
  shortlisted?: boolean;
  createdAt: string;
  updatedAt: string;
}

/* ---------- Agent outputs ---------- */

export interface Citation {
  file: string;
  startLine: number;
  endLine: number;
  /** Set by us after checking the clone, never by the model */
  verified: boolean;
}

export interface CodeAnalysis {
  summary: string;
  stack: string[];
  features: { name: string; detail: string; citations: Citation[] }[];
  stats: { files: number; lines: number; packedFiles: number };
  citationsChecked: number;
  citationsValid: number;
  aiUsage?: StepAiUsage;
}

export interface DemoClaim {
  claim: string;
  timestamp: string | null;
}

export interface DemoAnalysis {
  summary: string;
  screens: { timestamp: string | null; description: string }[];
  claims: DemoClaim[];
  presentationNotes: string;
  aiUsage?: StepAiUsage;
}

/**
 * What the live product showed when the agents visited it. A site that is down
 * is evidence, not a failure, so `reachable` is false rather than the step failing.
 */
export interface LiveAnalysis {
  url: string;
  /** Where the visit ended after redirects */
  finalUrl: string | null;
  reachable: boolean;
  httpStatus: number | null;
  /** Why the site could not be read, when it could not */
  problem: string | null;
  title: string | null;
  summary: string;
  /** Things a visitor can see or do on the page */
  features: string[];
  /** Concrete statements the site makes about what the product does */
  claims: string[];
  /** True when the page is a script-rendered shell with little readable content */
  thinContent: boolean;
  notes: string;
  aiUsage?: StepAiUsage;
}

export type ClaimVerdict = 'supported' | 'partial' | 'unsupported' | 'unverified';

export interface CheckedClaim {
  claim: string;
  source: 'demo' | 'readme' | 'pitch' | 'live';
  timestamp: string | null;
  verdict: ClaimVerdict;
  /** Set when a verdict was lowered because its cited lines don't exist */
  downgraded: boolean;
  reason: string;
  citations: Citation[];
}

export interface FactCheck {
  claims: CheckedClaim[];
  supported: number;
  total: number;
  aiUsage?: StepAiUsage;
}

export interface JudgeVerdict {
  persona: string;
  score: number | null;
  criteria: { name: string; score: number; note: string }[];
  summary: string;
  strengths: string[];
  concerns: string[];
  /** Why there is no score (bad JSON after one repair, model error) */
  error?: string;
  repaired?: boolean;
  aiUsage?: StepAiUsage;
}

/**
 * The project dossier. `document` is the fact file the battle AIs read: no
 * scores in it. `scoring` explains the marks and stays hidden while the
 * project is in an open arena match.
 */
export interface Dossier {
  /** Markdown */
  document: string;
  scoring: {
    overall: number | null;
    judges: { id: string; name: string; weight: number; score: number | null; error?: string }[];
    /** Every criterion that scored under 10, with the points lost */
    deductions: { judge: string; criterion: string; score: number; lost: number; reason: string }[];
    /** Markdown */
    explanation: string;
  };
  aiUsage?: StepAiUsage;
}

/* ---------- Arena ---------- */

/**
 * The head-to-head card shown above the vote: where each project leads and one
 * thing both share. Written from the fact files only, so it never carries a score.
 */
export interface ComparisonCard {
  /** Up to three short points on where project A is stronger */
  aLeads: string[];
  /** Up to three short points on where project B is stronger */
  bLeads: string[];
  /** One fact that is true of both projects */
  common: string;
  aiUsage?: StepAiUsage;
}

export type CardStatus = 'none' | 'pending' | 'done' | 'failed';

/**
 * pending: waiting for earlier matches to decide who plays
 * ready:   both projects known, waiting for an organizer to start the battle
 * open:    the battle is live (voting; a sudden-death re-vote is also "open")
 * closed:  decided
 * bye:     a lone project that moves straight to the next round
 */
export type MatchStatus = 'pending' | 'ready' | 'open' | 'closed' | 'bye';

export interface MatchSide {
  submissionId: string;
  teamName: string;
  pitch: string;
  repoUrl: string;
  demoUrl: string;
  liveUrl: string | null;
  /** Hidden (null) until the match closes */
  judgeScore: number | null;
  votes: number | null;
  combined: number | null;
  /** Each judge's score for this project. Null until the final has been decided. */
  judgeBreakdown: { judge: string; score: number | null }[] | null;
}

export interface ArenaMatch {
  id: string;
  hackathonId: string;
  status: MatchStatus;
  /** Bracket round, 1 at the leaves. 0 for matches from before brackets existed. */
  round: number;
  /** Position within the round, top to bottom */
  slot: number;
  /** Null until an earlier match decides who plays here */
  a: MatchSide | null;
  b: MatchSide | null;
  winnerId: string | null;
  judgeWeight: number;
  /** The signed-in user's vote in this match, if any */
  myVote: 'a' | 'b' | null;
  /** True when the signed-in user's own project is in this match (they cannot vote) */
  ownMatch: boolean;
  totalVotes: number | null;
  /**
   * Running vote counts while the match is open. Sent only to people who cannot be
   * swayed by them: organizers, anyone who has already voted, and the two teams.
   */
  liveVotes: { a: number; b: number } | null;
  /** The head-to-head card, and whether it is still being written */
  card: ComparisonCard | null;
  cardStatus: CardStatus;
  cardError: string | null;
  /** Set while a sudden-death re-vote is running: when it ends */
  tiebreakEndsAt: string | null;
  /** True once the result was settled by a sudden-death re-vote */
  decidedByTiebreak: boolean;
  createdAt: string;
  closedAt: string | null;
}

/**
 * Match result: each side's share of the judge scores and of the votes,
 * blended by the organizer's ratio. Shares sum to 1 across the two sides, so
 * both parts are on the same scale. No votes counts as an even split. A tie
 * goes to the higher judge score.
 */
export function scoreMatch(
  judgeA: number,
  judgeB: number,
  votesA: number,
  votesB: number,
  judgeWeight: number,
) {
  const jw = clamp(judgeWeight, 0, 100) / 100;
  const judgeTotal = judgeA + judgeB;
  const voteTotal = votesA + votesB;
  const jA = judgeTotal > 0 ? judgeA / judgeTotal : 0.5;
  const vA = voteTotal > 0 ? votesA / voteTotal : 0.5;
  const a = jw * jA + (1 - jw) * vA;
  const b = 1 - a;
  const winner: 'a' | 'b' = Math.abs(a - b) < 1e-9 ? (judgeA >= judgeB ? 'a' : 'b') : a > b ? 'a' : 'b';
  return { a: round(a * 100), b: round(b * 100), winner };
}

function round(n: number) {
  return Math.round(n * 10) / 10;
}

/**
 * A sudden-death re-vote decides on its votes alone: the judges already had their
 * say in the first result, which was too close. Equal votes (or none) fall back
 * to the higher judge score.
 */
export function scoreTiebreak(votesA: number, votesB: number, judgeA: number, judgeB: number) {
  const total = votesA + votesB;
  const a = total > 0 ? votesA / total : 0.5;
  const winner: 'a' | 'b' = votesA === votesB ? (judgeA >= judgeB ? 'a' : 'b') : votesA > votesB ? 'a' : 'b';
  return { a: round(a * 100), b: round((1 - a) * 100), winner };
}

export function isYouTubeUrl(url: string) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.length > 1;
    if (host === 'youtube.com') {
      return (u.pathname === '/watch' && !!u.searchParams.get('v')) || /^\/(shorts|live)\/[\w-]+/.test(u.pathname);
    }
    return false;
  } catch {
    return false;
  }
}
