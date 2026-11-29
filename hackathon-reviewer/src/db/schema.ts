import { pgTable, text, integer, doublePrecision, serial, index, primaryKey } from 'drizzle-orm/pg-core';

export const hackathons = pgTable(
  'hackathons',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    status: text('status').notNull().default('active'),
    startDate: text('start_date').notNull(),
    totalPoints: integer('total_points').notNull().default(60),
    createdAt: text('created_at').notNull(),
    /** Judge personas, weights and arena ratio, as JSON (OpenInnovationConfig) */
    configJson: text('config_json'),
    planId: text('plan_id').notNull().default('sandbox'),
    extraSubmissions: integer('extra_submissions').notNull().default(0),
    aiRunsUsed: integer('ai_runs_used').notNull().default(0),
    /** ISO time after which nobody can submit or edit. Null means no deadline. */
    submissionDeadline: text('submission_deadline'),
  }
);

/** Who manages a hackathon. Keyed by email so an organizer can be added before they sign up. */
export const hackathonOrganizers = pgTable(
  'hackathon_organizers',
  {
    hackathonId: text('hackathon_id').notNull(),
    email: text('email').notNull(),
    addedBy: text('added_by'),
    createdAt: text('created_at').notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.hackathonId, table.email] }),
  })
);

/** Participants who joined a hackathon. Only they may submit a project to it. */
export const hackathonParticipants = pgTable(
  'hackathon_participants',
  {
    hackathonId: text('hackathon_id').notNull(),
    userId: text('user_id').notNull(),
    /** pending | approved | rejected. Only approved participants may submit. */
    status: text('status').notNull().default('pending'),
    createdAt: text('created_at').notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.hackathonId, table.userId] }),
  })
);

/* ---------- Submissions and the pipeline ---------- */

export const submissions = pgTable(
  'submissions',
  {
    id: text('id').primaryKey(),
    hackathonId: text('hackathon_id').notNull(),
    teamName: text('team_name').notNull(),
    repoUrl: text('repo_url').notNull(),
    demoUrl: text('demo_url').notNull(),
    /** Optional link to the running product */
    liveUrl: text('live_url'),
    pitch: text('pitch').notNull(),
    submittedBy: text('submitted_by'),
    status: text('status').notNull().default('queued'),
    score: doublePrecision('score'),
    judgeScoresJson: text('judge_scores_json'),
    aiUsageJson: text('ai_usage_json'),
    runCount: integer('run_count').notNull().default(1),
    /** 1 when an organizer picked it for the shortlist (shortlist judging mode) */
    shortlisted: integer('shortlisted').notNull().default(0),
    /** Integrity flags raised for organizers, as JSON (SubmissionFlag[]) */
    flagsJson: text('flags_json'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => ({
    hackathonIdx: index('submissions_hackathon_idx').on(table.hackathonId),
  })
);

/** What a submission looked like before each edit, with the result it had then. Append-only audit trail. */
export const submissionRevisions = pgTable(
  'submission_revisions',
  {
    id: serial('id').primaryKey(),
    submissionId: text('submission_id').notNull(),
    /** The run these fields and scores belong to (1 = first review) */
    runNumber: integer('run_number').notNull(),
    teamName: text('team_name').notNull(),
    repoUrl: text('repo_url').notNull(),
    demoUrl: text('demo_url').notNull(),
    liveUrl: text('live_url'),
    pitch: text('pitch').notNull(),
    score: doublePrecision('score'),
    judgeScoresJson: text('judge_scores_json'),
    createdAt: text('created_at').notNull(),
  },
  (table) => ({
    submissionIdx: index('submission_revisions_submission_idx').on(table.submissionId, table.id),
  })
);

/** Every AI review a hackathon started (first submit, owner edit, organizer re-run). Used to pace reviews. */
export const reviewRuns = pgTable(
  'review_runs',
  {
    id: serial('id').primaryKey(),
    hackathonId: text('hackathon_id').notNull(),
    submissionId: text('submission_id').notNull(),
    kind: text('kind').notNull(),
    userId: text('user_id'),
    at: text('at').notNull(),
  },
  (table) => ({
    hackathonIdx: index('review_runs_hackathon_idx').on(table.hackathonId, table.kind, table.at),
    submissionIdx: index('review_runs_submission_idx').on(table.submissionId, table.at),
  })
);

export const pipelineSteps = pgTable(
  'pipeline_steps',
  {
    submissionId: text('submission_id').notNull(),
    step: text('step').notNull(),
    status: text('status').notNull().default('waiting'),
    progress: integer('progress').notNull().default(0),
    summary: text('summary'),
    error: text('error'),
    outputJson: text('output_json'),
    startedAt: text('started_at'),
    finishedAt: text('finished_at'),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.submissionId, table.step] }),
  })
);

export const stepEvents = pgTable(
  'step_events',
  {
    id: serial('id').primaryKey(),
    submissionId: text('submission_id').notNull(),
    step: text('step').notNull(),
    at: text('at').notNull(),
    level: text('level').notNull().default('info'),
    message: text('message').notNull(),
  },
  (table) => ({
    submissionIdx: index('step_events_submission_idx').on(table.submissionId, table.id),
  })
);

export const matches = pgTable(
  'matches',
  {
    id: text('id').primaryKey(),
    hackathonId: text('hackathon_id').notNull(),
    aId: text('a_id').notNull(),
    bId: text('b_id').notNull(),
    /** pending | ready | open | closed | bye */
    status: text('status').notNull().default('open'),
    /** Bracket round (1 = leaves) and position in it. Round 0 is a match from before brackets. */
    round: integer('round').notNull().default(0),
    slot: integer('slot').notNull().default(0),
    /** Judge share of the result at the time the match was created, 0 to 100 */
    judgeWeight: integer('judge_weight').notNull(),
    winnerId: text('winner_id'),
    resultJson: text('result_json'),
    /** none | pending | running | done | failed: the AI debate that ran alongside voting (no longer used) */
    battleStatus: text('battle_status').notNull().default('none'),
    battleError: text('battle_error'),
    /** none | pending | done | failed: the head-to-head comparison card */
    cardStatus: text('card_status').notNull().default('none'),
    cardError: text('card_error'),
    cardJson: text('card_json'),
    /** Set while a sudden-death re-vote runs: when it ends */
    tiebreakEndsAt: text('tiebreak_ends_at'),
    createdAt: text('created_at').notNull(),
    closedAt: text('closed_at'),
  },
  (table) => ({
    hackathonIdx: index('matches_hackathon_idx').on(table.hackathonId),
  })
);

/** One spoken turn of a match's debate: the moderator's questions and each project's answers. */
export const matchTurns = pgTable(
  'match_turns',
  {
    matchId: text('match_id').notNull(),
    seq: integer('seq').notNull(),
    round: integer('round').notNull(),
    /** moderator | a | b */
    role: text('role').notNull(),
    /** intro | question | answer | closing */
    kind: text('kind').notNull(),
    content: text('content').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.matchId, table.seq] }),
  })
);

export const votes = pgTable(
  'votes',
  {
    matchId: text('match_id').notNull(),
    userId: text('user_id').notNull(),
    side: text('side').notNull(),
    /** Keyed hash of the voter's network address, to cap votes from one place */
    ipHash: text('ip_hash'),
    createdAt: text('created_at').notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.matchId, table.userId] }),
  })
);

export const billingPayments = pgTable(
  'billing_payments',
  {
    id: text('id').primaryKey(),
    hackathonId: text('hackathon_id').notNull(),
    userId: text('user_id'),
    checkoutSessionId: text('checkout_session_id'),
    paymentId: text('payment_id'),
    kind: text('kind').notNull(),
    planId: text('plan_id'),
    quantity: integer('quantity').notNull().default(1),
    amountCents: integer('amount_cents'),
    currency: text('currency'),
    status: text('status').notNull().default('pending'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => ({
    hackathonIdx: index('billing_payments_hackathon_idx').on(table.hackathonId),
  })
);

export const billingWebhookEvents = pgTable('billing_webhook_events', {
  webhookId: text('webhook_id').primaryKey(),
  eventType: text('event_type').notNull(),
  receivedAt: text('received_at').notNull(),
});

export const users = pgTable(
  'users',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    role: text('role').notNull(),
    title: text('title').notNull(),
    organization: text('organization').notNull(),
    avatarUrl: text('avatar_url'),
    passwordHash: text('password_hash'),
    googleSub: text('google_sub'),
    /** Set once the person proves they own the email (Google sign-in counts) */
    emailVerifiedAt: text('email_verified_at'),
    createdAt: text('created_at').notNull(),
  }
);
