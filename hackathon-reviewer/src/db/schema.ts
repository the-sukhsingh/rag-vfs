import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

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
  }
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
    thinkingTraceJson: text('thinking_trace_json'),
    filesManifestJson: text('files_manifest_json'),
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

