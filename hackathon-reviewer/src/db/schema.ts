import { sqliteTable, text, integer, real, index, primaryKey } from 'drizzle-orm/sqlite-core';

export const hackathons = sqliteTable(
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
    /** 'single-problem' (fixed rubric) or 'open-innovation' (judge personas + arena) */
    mode: text('mode').notNull().default('single-problem'),
    /** OpenInnovationConfig as JSON: judge personas, weights, arena ratio */
    configJson: text('config_json'),
  }
);

/* ---------- Open innovation ---------- */

export const submissions = sqliteTable(
  'submissions',
  {
    id: text('id').primaryKey(),
    hackathonId: text('hackathon_id').notNull(),
    teamName: text('team_name').notNull(),
    repoUrl: text('repo_url').notNull(),
    demoUrl: text('demo_url').notNull(),
    pitch: text('pitch').notNull(),
    submittedBy: text('submitted_by'),
    status: text('status').notNull().default('queued'),
    score: real('score'),
    judgeScoresJson: text('judge_scores_json'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => ({
    hackathonIdx: index('submissions_hackathon_idx').on(table.hackathonId),
  })
);

export const pipelineSteps = sqliteTable(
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

export const stepEvents = sqliteTable(
  'step_events',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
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

export const matches = sqliteTable(
  'matches',
  {
    id: text('id').primaryKey(),
    hackathonId: text('hackathon_id').notNull(),
    aId: text('a_id').notNull(),
    bId: text('b_id').notNull(),
    status: text('status').notNull().default('open'),
    /** Judge share of the result at the time the match was created, 0 to 100 */
    judgeWeight: integer('judge_weight').notNull(),
    winnerId: text('winner_id'),
    resultJson: text('result_json'),
    createdAt: text('created_at').notNull(),
    closedAt: text('closed_at'),
  },
  (table) => ({
    hackathonIdx: index('matches_hackathon_idx').on(table.hackathonId),
  })
);

export const votes = sqliteTable(
  'votes',
  {
    matchId: text('match_id').notNull(),
    userId: text('user_id').notNull(),
    side: text('side').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.matchId, table.userId] }),
  })
);

export const evaluations = sqliteTable(
  'evaluations',
  {
    id: text('id').primaryKey(),
    hackathonId: text('hackathon_id').notNull().default('kiroween-grand-final'),
    name: text('name').notNull(),
    repoUrl: text('repo_url').notNull(),
    author: text('author').notNull(),
    description: text('description').notNull(),
    totalScore: integer('total_score').notNull().default(0),
    verificationRate: integer('verification_rate').notNull().default(0),
    status: text('status').notNull().default('verified'),
    rank: integer('rank'),
    evaluatedAt: text('evaluated_at').notNull(),
    executiveSummary: text('executive_summary'),
    rubricsJson: text('rubrics_json').notNull(),
    toolCallsJson: text('tool_calls_json'),
  },
  (table) => ({
    hackathonIdx: index('evaluations_hackathon_idx').on(table.hackathonId),
    scoreIdx: index('evaluations_score_idx').on(table.totalScore),
  })
);

export const queueItems = sqliteTable(
  'queue_items',
  {
    id: text('id').primaryKey(),
    repoUrl: text('repo_url').notNull(),
    owner: text('owner').notNull(),
    repo: text('repo').notNull(),
    hackathonId: text('hackathon_id').notNull().default('kiroween-grand-final'),
    status: text('status').notNull().default('pending'),
    progress: integer('progress').notNull().default(0),
    currentStep: text('current_step').notNull().default('Queued'),
    evaluationId: text('evaluation_id'),
    error: text('error'),
    queuedAt: text('queued_at').notNull(),
    startedAt: text('started_at'),
    completedAt: text('completed_at'),
  },
  (table) => ({
    hackathonIdx: index('queue_hackathon_idx').on(table.hackathonId),
    statusIdx: index('queue_status_idx').on(table.status),
  })
);

export const users = sqliteTable(
  'users',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    role: text('role').notNull(),
    title: text('title').notNull(),
    organization: text('organization').notNull(),
    avatarUrl: text('avatar_url'),
    createdAt: text('created_at').notNull(),
  }
);

export const settingsTable = sqliteTable(
  'settings',
  {
    id: text('id').primaryKey().default('global'),
    settingsJson: text('settings_json').notNull(),
    updatedAt: text('updated_at').notNull(),
  }
);

