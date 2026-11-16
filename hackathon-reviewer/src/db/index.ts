import fs from 'fs';
import path from 'path';
import { createClient, type Client } from '@libsql/client';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { DEFAULT_HACKATHONS } from '@/lib/hackathon-types';
import { DEMO_USERS } from '@/lib/auth-types';
import { DEFAULT_SETTINGS } from '@/lib/settings-types';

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
  __isDbInitialized?: boolean;
};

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

export async function ensureDatabaseInitialized(): Promise<void> {
  if (globalForDb.__isDbInitialized) return;

  const client = getRawClient();
  const db = getDb();

  // Create tables & indexes if not present
  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS hackathons (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      start_date TEXT NOT NULL,
      total_points INTEGER NOT NULL DEFAULT 60,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS evaluations (
      id TEXT PRIMARY KEY,
      hackathon_id TEXT NOT NULL DEFAULT 'kiroween-grand-final',
      name TEXT NOT NULL,
      repo_url TEXT NOT NULL,
      author TEXT NOT NULL,
      description TEXT NOT NULL,
      total_score INTEGER NOT NULL DEFAULT 0,
      verification_rate INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'verified',
      rank INTEGER,
      evaluated_at TEXT NOT NULL,
      executive_summary TEXT,
      rubrics_json TEXT NOT NULL,
      tool_calls_json TEXT
    );

    CREATE TABLE IF NOT EXISTS queue_items (
      id TEXT PRIMARY KEY,
      repo_url TEXT NOT NULL,
      owner TEXT NOT NULL,
      repo TEXT NOT NULL,
      hackathon_id TEXT NOT NULL DEFAULT 'kiroween-grand-final',
      status TEXT NOT NULL DEFAULT 'pending',
      progress INTEGER NOT NULL DEFAULT 0,
      current_step TEXT NOT NULL DEFAULT 'Queued',
      evaluation_id TEXT,
      error TEXT,
      queued_at TEXT NOT NULL,
      started_at TEXT,
      completed_at TEXT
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

    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY DEFAULT 'global',
      settings_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS evaluations_hackathon_idx ON evaluations (hackathon_id);
    CREATE INDEX IF NOT EXISTS evaluations_score_idx ON evaluations (total_score);
    CREATE INDEX IF NOT EXISTS queue_hackathon_idx ON queue_items (hackathon_id);
    CREATE INDEX IF NOT EXISTS queue_status_idx ON queue_items (status);

    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      hackathon_id TEXT NOT NULL,
      team_name TEXT NOT NULL,
      repo_url TEXT NOT NULL,
      demo_url TEXT NOT NULL,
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

    CREATE TABLE IF NOT EXISTS votes (
      match_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      side TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (match_id, user_id)
    );
  `);

  // Columns added after the first release: add them to existing databases
  const hackathonCols = await client.execute('PRAGMA table_info(hackathons)');
  const have = new Set(hackathonCols.rows.map((r) => String(r.name)));
  if (!have.has('mode')) {
    await client.execute("ALTER TABLE hackathons ADD COLUMN mode TEXT NOT NULL DEFAULT 'single-problem'");
  }
  if (!have.has('config_json')) {
    await client.execute('ALTER TABLE hackathons ADD COLUMN config_json TEXT');
  }

  // Initial Seed for Hackathons if table is empty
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
        totalPoints: h.totalPoints,
        createdAt: new Date().toISOString(),
      });
    }
  }

  // Initial Seed for Users if table is empty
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
  }

  // Initial Seed for Settings if table is empty
  const existingSettings = await db.select().from(schema.settingsTable).limit(1);
  if (existingSettings.length === 0) {
    await db.insert(schema.settingsTable).values({
      id: 'global',
      settingsJson: JSON.stringify(DEFAULT_SETTINGS),
      updatedAt: new Date().toISOString(),
    });
  }

  globalForDb.__isDbInitialized = true;
}

export { schema };

