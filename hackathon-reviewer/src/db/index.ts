import fs from 'fs';
import path from 'path';
import { createClient, type Client } from '@libsql/client';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { DEFAULT_HACKATHONS } from '@/lib/hackathon-types';
import { DEMO_USERS } from '@/lib/auth-types';
import { DEFAULT_OPEN_INNOVATION_CONFIG } from '@/lib/open-innovation/types';

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'reviewer.db');

function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Global cache for Next.js hot-reloading singleton
const globalForDb = globalThis as unknown as {
  __libsqlClient?: Client;
  __drizzleDb?: LibSQLDatabase<typeof schema>;
  __dbSchemaVersion?: number;
};

/**
 * Bump whenever the tables or migrations below change. The dev server keeps
 * `globalThis` across hot reloads, so a plain "initialised" flag would skip new
 * migrations until a restart; a version mismatch re-runs them instead (every
 * step here is safe to run twice).
 */
const SCHEMA_VERSION = 12;

export function getRawClient(): Client {
  if (!globalForDb.__libsqlClient) {
    ensureDataDirectory();
    // Allow custom cloud Turso/LibSQL or fallback to local SQLite file
    const dbUrl = process.env.DATABASE_URL || `file:${DB_FILE.replace(/\\/g, '/')}`;
    globalForDb.__libsqlClient = createClient({
      url: dbUrl,
      authToken: process.env.DATABASE_AUTH_TOKEN,
    });
  }
  return globalForDb.__libsqlClient;
}

export function getDb(): LibSQLDatabase<typeof schema> {
  if (!globalForDb.__drizzleDb) {
    const client = getRawClient();
    globalForDb.__drizzleDb = drizzle(client, { schema });
  }
  return globalForDb.__drizzleDb;
}

/**
 * Creates missing tables and applies additive migrations. Tables from the
 * retired single-problem mode (evaluations, queue_items, settings) are left
 * untouched in existing databases; nothing reads them any more.
 */
export async function ensureDatabaseInitialized(): Promise<void> {
  if (globalForDb.__dbSchemaVersion === SCHEMA_VERSION) return;

  const client = getRawClient();
  const db = getDb();

  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS hackathons (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      start_date TEXT NOT NULL,
      total_points INTEGER NOT NULL DEFAULT 100,
      created_at TEXT NOT NULL,
      config_json TEXT
    );

    CREATE TABLE IF NOT EXISTS hackathon_organizers (
      hackathon_id TEXT NOT NULL,
      email TEXT NOT NULL,
      added_by TEXT,
      created_at TEXT NOT NULL,
      PRIMARY KEY (hackathon_id, email)
    );

    CREATE TABLE IF NOT EXISTS hackathon_participants (
      hackathon_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      PRIMARY KEY (hackathon_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL,
      title TEXT NOT NULL,
      organization TEXT NOT NULL,
      avatar_url TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      hackathon_id TEXT NOT NULL,
      team_name TEXT NOT NULL,
      repo_url TEXT NOT NULL,
      demo_url TEXT NOT NULL,
      live_url TEXT,
      pitch TEXT NOT NULL,
      submitted_by TEXT,
      status TEXT NOT NULL DEFAULT 'queued',
      score REAL,
      judge_scores_json TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS submissions_hackathon_idx ON submissions (hackathon_id);

    CREATE TABLE IF NOT EXISTS pipeline_steps (
      submission_id TEXT NOT NULL,
      step TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'waiting',
      progress INTEGER NOT NULL DEFAULT 0,
      summary TEXT,
      error TEXT,
      output_json TEXT,
      started_at TEXT,
      finished_at TEXT,
      PRIMARY KEY (submission_id, step)
    );

    CREATE TABLE IF NOT EXISTS step_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id TEXT NOT NULL,
      step TEXT NOT NULL,
      at TEXT NOT NULL,
      level TEXT NOT NULL DEFAULT 'info',
      message TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS step_events_submission_idx ON step_events (submission_id, id);

    CREATE TABLE IF NOT EXISTS matches (
      id TEXT PRIMARY KEY,
      hackathon_id TEXT NOT NULL,
      a_id TEXT NOT NULL,
      b_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      judge_weight INTEGER NOT NULL,
      winner_id TEXT,
      result_json TEXT,
      created_at TEXT NOT NULL,
      closed_at TEXT
    );
    CREATE INDEX IF NOT EXISTS matches_hackathon_idx ON matches (hackathon_id);

    CREATE TABLE IF NOT EXISTS match_turns (
      match_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      round INTEGER NOT NULL,
      role TEXT NOT NULL,
      kind TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (match_id, seq)
    );

    CREATE TABLE IF NOT EXISTS votes (
      match_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      side TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (match_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS billing_payments (
      id TEXT PRIMARY KEY,
      hackathon_id TEXT NOT NULL,
      user_id TEXT,
      checkout_session_id TEXT,
      payment_id TEXT,
      kind TEXT NOT NULL,
      plan_id TEXT,
      quantity INTEGER NOT NULL DEFAULT 1,
      amount_cents INTEGER,
      currency TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS billing_payments_hackathon_idx ON billing_payments (hackathon_id);
    CREATE UNIQUE INDEX IF NOT EXISTS billing_payments_payment_idx ON billing_payments (payment_id);

    CREATE TABLE IF NOT EXISTS billing_webhook_events (
      webhook_id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      received_at TEXT NOT NULL
    );
  `);

  // Hackathons created before judge configs or plans existed
  const hackathonCols = await client.execute('PRAGMA table_info(hackathons)');
  if (!hackathonCols.rows.some((r) => String(r.name) === 'config_json')) {
    await client.execute('ALTER TABLE hackathons ADD COLUMN config_json TEXT');
  }
  const addedPlan = !hackathonCols.rows.some((r) => String(r.name) === 'plan_id');
  if (addedPlan) {
    await client.execute("ALTER TABLE hackathons ADD COLUMN plan_id TEXT NOT NULL DEFAULT 'sandbox'");
  }
  if (!hackathonCols.rows.some((r) => String(r.name) === 'extra_submissions')) {
    await client.execute('ALTER TABLE hackathons ADD COLUMN extra_submissions INTEGER NOT NULL DEFAULT 0');
  }
  if (!hackathonCols.rows.some((r) => String(r.name) === 'ai_runs_used')) {
    await client.execute('ALTER TABLE hackathons ADD COLUMN ai_runs_used INTEGER NOT NULL DEFAULT 0');
  }

  // Submissions created before the live link, AI usage tracking, or runCount existed
  const subCols = await client.execute('PRAGMA table_info(submissions)');
  if (!subCols.rows.some((r) => String(r.name) === 'live_url')) {
    await client.execute('ALTER TABLE submissions ADD COLUMN live_url TEXT');
  }
  if (!subCols.rows.some((r) => String(r.name) === 'ai_usage_json')) {
    await client.execute('ALTER TABLE submissions ADD COLUMN ai_usage_json TEXT');
  }
  if (!subCols.rows.some((r) => String(r.name) === 'run_count')) {
    await client.execute('ALTER TABLE submissions ADD COLUMN run_count INTEGER NOT NULL DEFAULT 1');
  }

  if (addedPlan) {
    await client.execute("UPDATE hackathons SET plan_id = 'event' WHERE id = 'kiroween-grand-final'");
    await client.execute(
      'UPDATE hackathons SET ai_runs_used = (SELECT COALESCE(SUM(run_count), 0) FROM submissions WHERE submissions.hackathon_id = hackathons.id)',
    );
  }

  // Matches created before the AI debate existed
  const matchCols = await client.execute('PRAGMA table_info(matches)');
  if (!matchCols.rows.some((r) => String(r.name) === 'battle_status')) {
    await client.execute("ALTER TABLE matches ADD COLUMN battle_status TEXT NOT NULL DEFAULT 'none'");
  }
  if (!matchCols.rows.some((r) => String(r.name) === 'round')) {
    await client.execute('ALTER TABLE matches ADD COLUMN round INTEGER NOT NULL DEFAULT 0');
    await client.execute('ALTER TABLE matches ADD COLUMN slot INTEGER NOT NULL DEFAULT 0');
  }
  if (!matchCols.rows.some((r) => String(r.name) === 'battle_error')) {
    await client.execute('ALTER TABLE matches ADD COLUMN battle_error TEXT');
  }
  // Comparison card and sudden-death re-vote
  if (!matchCols.rows.some((r) => String(r.name) === 'card_status')) {
    await client.execute("ALTER TABLE matches ADD COLUMN card_status TEXT NOT NULL DEFAULT 'none'");
    await client.execute('ALTER TABLE matches ADD COLUMN card_error TEXT');
    await client.execute('ALTER TABLE matches ADD COLUMN card_json TEXT');
  }
  if (!matchCols.rows.some((r) => String(r.name) === 'tiebreak_ends_at')) {
    await client.execute('ALTER TABLE matches ADD COLUMN tiebreak_ends_at TEXT');
  }

  // Two roles only: the old judge and organizer roles become organizer,
  // contenders become participants
  await client.execute("UPDATE users SET role = 'organizer' WHERE role IN ('lead_judge', 'judge')");
  await client.execute("UPDATE users SET role = 'participant' WHERE role = 'contender'");

  const existingHackathons = await db.select().from(schema.hackathons).limit(1);
  if (existingHackathons.length === 0) {
    for (const h of DEFAULT_HACKATHONS) {
      await db.insert(schema.hackathons).values({
        id: h.id,
        slug: h.slug,
        name: h.name,
        description: h.description,
        status: h.status,
        startDate: h.startDate,
        totalPoints: 100,
        createdAt: new Date().toISOString(),
        configJson: JSON.stringify(DEFAULT_OPEN_INNOVATION_CONFIG),
        planId: 'event',
      });
    }
  }

  const existingUsers = await db.select().from(schema.users).limit(1);
  if (existingUsers.length === 0) {
    for (const u of DEMO_USERS) {
      await db.insert(schema.users).values({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        title: u.title,
        organization: u.organization,
        avatarUrl: u.avatarUrl,
        createdAt: u.createdAt,
      });
    }
  } else {
    // Make sure both demo accounts exist (older databases had different ones)
    for (const u of DEMO_USERS) {
      await client.execute({
        sql: 'INSERT OR IGNORE INTO users (id, name, email, role, title, organization, avatar_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        args: [u.id, u.name, u.email, u.role, u.title, u.organization, u.avatarUrl ?? null, u.createdAt],
      });
    }
  }

  // Every hackathon needs at least one organizer: give orphans to the demo organizer
  const organizer = DEMO_USERS.find((u) => u.role === 'organizer')!;
  await client.execute({
    sql: `INSERT OR IGNORE INTO hackathon_organizers (hackathon_id, email, added_by, created_at)
          SELECT h.id, ?, NULL, ? FROM hackathons h
          WHERE NOT EXISTS (SELECT 1 FROM hackathon_organizers o WHERE o.hackathon_id = h.id)`,
    args: [organizer.email, new Date().toISOString()],
  });

  // Joins recorded before approval existed were open joins: keep them approved
  const partCols = await client.execute('PRAGMA table_info(hackathon_participants)');
  if (!partCols.rows.some((r) => String(r.name) === 'status')) {
    await client.execute("ALTER TABLE hackathon_participants ADD COLUMN status TEXT NOT NULL DEFAULT 'approved'");
  }

  // Anyone who already submitted counts as approved (before joining existed)
  await client.execute({
    sql: `INSERT OR IGNORE INTO hackathon_participants (hackathon_id, user_id, status, created_at)
          SELECT DISTINCT hackathon_id, submitted_by, 'approved', ? FROM submissions WHERE submitted_by IS NOT NULL`,
    args: [new Date().toISOString()],
  });

  globalForDb.__dbSchemaVersion = SCHEMA_VERSION;
}

export { schema };
