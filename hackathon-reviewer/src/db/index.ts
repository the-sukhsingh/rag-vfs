import postgres, { type Sql } from 'postgres';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import { DEFAULT_HACKATHONS } from '@/lib/hackathon-types';
import { DEMO_USERS } from '@/lib/auth-types';
import { DEFAULT_OPEN_INNOVATION_CONFIG } from '@/lib/open-innovation/types';

// Global cache for Next.js hot-reloading & serverless container reuse
const globalForDb = globalThis as unknown as {
  __pgClient?: Sql;
  __drizzleDb?: PostgresJsDatabase<typeof schema>;
  __dbSchemaVersion?: number;
  __dbInitPromise?: Promise<void>;
};

const SCHEMA_VERSION = 16;

export function getRawClient(): Sql {
  if (!globalForDb.__pgClient) {
    const dbUrl = (process.env.DATABASE_URL || '').trim();
    if (!dbUrl) {
      throw new Error('DATABASE_URL is not set. Add your Supabase Postgres connection string.');
    }
    if (!/^postgres(ql)?:\/\//i.test(dbUrl)) {
      throw new Error(
        'DATABASE_URL must be a Postgres connection string (postgresql://user:password@host:port/db). ' +
          'This app no longer uses SQLite, so file: paths such as file:.data/reviewer.db do not work.',
      );
    }
    // `prepare: false` is required for Supabase Transaction Pooler (PgBouncer on port 6543)
    globalForDb.__pgClient = postgres(dbUrl, {
      prepare: false,
      max: 10,
      idle_timeout: 20,
      connect_timeout: 15,
    });
  }
  return globalForDb.__pgClient;
}

export function getDb(): PostgresJsDatabase<typeof schema> {
  if (!globalForDb.__drizzleDb) {
    const client = getRawClient();
    globalForDb.__drizzleDb = drizzle(client, { schema });
  }
  return globalForDb.__drizzleDb;
}

/**
 * Creates missing tables, applies additive Postgres migrations, and seeds defaults.
 * Concurrent cold-start callers share a single initialization promise.
 */
export async function ensureDatabaseInitialized(): Promise<void> {
  if (globalForDb.__dbSchemaVersion === SCHEMA_VERSION) return;
  if (globalForDb.__dbInitPromise) return globalForDb.__dbInitPromise;

  globalForDb.__dbInitPromise = (async () => {
    const sqlClient = getRawClient();
    const db = getDb();

    // Accounts that existed before email verification was added are trusted as they are
    const [{ had }] = await sqlClient<{ had: boolean }[]>`SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'email_verified_at') AS had`;
    const [{ usersExist }] = await sqlClient<{ usersExist: boolean }[]>`SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') AS "usersExist"`;

    await sqlClient.unsafe(`
      CREATE TABLE IF NOT EXISTS hackathons (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        start_date TEXT NOT NULL,
        total_points INTEGER NOT NULL DEFAULT 100,
        created_at TEXT NOT NULL,
        config_json TEXT,
        plan_id TEXT NOT NULL DEFAULT 'sandbox',
        extra_submissions INTEGER NOT NULL DEFAULT 0,
        ai_runs_used INTEGER NOT NULL DEFAULT 0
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
        password_hash TEXT,
        google_sub TEXT,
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
        score DOUBLE PRECISION,
        judge_scores_json TEXT,
        ai_usage_json TEXT,
        run_count INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS submissions_hackathon_idx ON submissions (hackathon_id);

      CREATE TABLE IF NOT EXISTS submission_revisions (
        id SERIAL PRIMARY KEY,
        submission_id TEXT NOT NULL,
        run_number INTEGER NOT NULL,
        team_name TEXT NOT NULL,
        repo_url TEXT NOT NULL,
        demo_url TEXT NOT NULL,
        live_url TEXT,
        pitch TEXT NOT NULL,
        score DOUBLE PRECISION,
        judge_scores_json TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS submission_revisions_submission_idx ON submission_revisions (submission_id, id);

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
        id SERIAL PRIMARY KEY,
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
        round INTEGER NOT NULL DEFAULT 0,
        slot INTEGER NOT NULL DEFAULT 0,
        judge_weight INTEGER NOT NULL,
        winner_id TEXT,
        result_json TEXT,
        battle_status TEXT NOT NULL DEFAULT 'none',
        battle_error TEXT,
        card_status TEXT NOT NULL DEFAULT 'none',
        card_error TEXT,
        card_json TEXT,
        tiebreak_ends_at TEXT,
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

      ALTER TABLE hackathons ADD COLUMN IF NOT EXISTS config_json TEXT;
      ALTER TABLE hackathons ADD COLUMN IF NOT EXISTS plan_id TEXT NOT NULL DEFAULT 'sandbox';
      ALTER TABLE hackathons ADD COLUMN IF NOT EXISTS extra_submissions INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE hackathons ADD COLUMN IF NOT EXISTS ai_runs_used INTEGER NOT NULL DEFAULT 0;

      ALTER TABLE submissions ADD COLUMN IF NOT EXISTS live_url TEXT;
      ALTER TABLE submissions ADD COLUMN IF NOT EXISTS ai_usage_json TEXT;
      ALTER TABLE submissions ADD COLUMN IF NOT EXISTS run_count INTEGER NOT NULL DEFAULT 1;
      ALTER TABLE submissions ADD COLUMN IF NOT EXISTS shortlisted INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE submissions ADD COLUMN IF NOT EXISTS flags_json TEXT;
      ALTER TABLE hackathons ADD COLUMN IF NOT EXISTS submission_deadline TEXT;
      ALTER TABLE votes ADD COLUMN IF NOT EXISTS ip_hash TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TEXT;

      -- Fixed-window counters behind the rate limits
      CREATE TABLE IF NOT EXISTS rate_limits (
        key TEXT PRIMARY KEY,
        count INTEGER NOT NULL DEFAULT 0,
        expires_at BIGINT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS rate_limits_expires_idx ON rate_limits (expires_at);

      -- Every AI review a hackathon paid for: first submit, owner edit, organizer re-run
      CREATE TABLE IF NOT EXISTS review_runs (
        id SERIAL PRIMARY KEY,
        hackathon_id TEXT NOT NULL,
        submission_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        user_id TEXT,
        at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS review_runs_hackathon_idx ON review_runs (hackathon_id, kind, at);
      CREATE INDEX IF NOT EXISTS review_runs_submission_idx ON review_runs (submission_id, at);

      ALTER TABLE matches ADD COLUMN IF NOT EXISTS battle_status TEXT NOT NULL DEFAULT 'none';
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS round INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS slot INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS battle_error TEXT;
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS card_status TEXT NOT NULL DEFAULT 'none';
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS card_error TEXT;
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS card_json TEXT;
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS tiebreak_ends_at TEXT;

      ALTER TABLE hackathon_participants ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'approved';

      ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub TEXT;
      CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub_idx ON users (google_sub);
    `);

    if (usersExist && !had) {
      await sqlClient`UPDATE users SET email_verified_at = created_at WHERE email_verified_at IS NULL`;
    }

    // One submission per person and one per repository, per hackathon. Enforced by the database so two requests
    // sent at the same moment cannot both get in. Skipped (not fatal) if old data already holds duplicates.
    for (const stmt of [
      'CREATE UNIQUE INDEX IF NOT EXISTS submissions_one_per_user_idx ON submissions (hackathon_id, submitted_by) WHERE submitted_by IS NOT NULL',
      'CREATE UNIQUE INDEX IF NOT EXISTS submissions_one_per_repo_idx ON submissions (hackathon_id, lower(repo_url))',
    ]) {
      try {
        await sqlClient.unsafe(stmt);
      } catch (err) {
        console.warn('[db] Could not add a uniqueness index (duplicates already exist?):', (err as Error).message);
      }
    }

    const existingHackathons = await db.select().from(schema.hackathons).limit(1);
    if (existingHackathons.length === 0) {
      for (const h of DEFAULT_HACKATHONS) {
        await db
          .insert(schema.hackathons)
          .values({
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
          })
          .onConflictDoNothing();
      }
    }

    for (const u of DEMO_USERS) {
      await db
        .insert(schema.users)
        .values({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          title: u.title,
          organization: u.organization,
          avatarUrl: u.avatarUrl,
          emailVerifiedAt: u.createdAt,
          createdAt: u.createdAt,
        })
        .onConflictDoNothing();
    }

    const organizer = DEMO_USERS.find((u) => u.role === 'organizer')!;
    const nowIso = new Date().toISOString();
    if (process.env.NODE_ENV === 'production') {
      // Demo sign-in is open to anyone, so the demo organizer must not run any real hackathon
      await sqlClient`DELETE FROM hackathon_organizers WHERE email = ${organizer.email} AND hackathon_id NOT LIKE 'demo-%'`;
    } else {
      await sqlClient`
        INSERT INTO hackathon_organizers (hackathon_id, email, added_by, created_at)
        SELECT h.id, ${organizer.email}, NULL, ${nowIso}
        FROM hackathons h
        WHERE NOT EXISTS (
          SELECT 1 FROM hackathon_organizers o WHERE o.hackathon_id = h.id
        )
        ON CONFLICT DO NOTHING
      `;
    }

    await sqlClient`
      INSERT INTO hackathon_participants (hackathon_id, user_id, status, created_at)
      SELECT DISTINCT hackathon_id, submitted_by, 'approved', ${nowIso}
      FROM submissions
      WHERE submitted_by IS NOT NULL
      ON CONFLICT DO NOTHING
    `;

    globalForDb.__dbSchemaVersion = SCHEMA_VERSION;
  })().finally(() => {
    globalForDb.__dbInitPromise = undefined;
  });

  return globalForDb.__dbInitPromise;
}

export { schema };
