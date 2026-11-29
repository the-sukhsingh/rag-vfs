import { and, eq, lt, or, sql } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import type { Hackathon, HackathonStatus } from './hackathon-types';
import { computeHackathonQuota, normalisePlanId, type HackathonQuota } from './open-innovation/plans';
import { DEFAULT_OPEN_INNOVATION_CONFIG, normaliseConfig } from './open-innovation/types';
import { pipelineGuardrails } from './config';

export type { Hackathon };

function mapRowToHackathon(row: typeof schema.hackathons.$inferSelect): Hackathon {
  let config = DEFAULT_OPEN_INNOVATION_CONFIG;
  try {
    config = normaliseConfig(row.configJson ? JSON.parse(row.configJson) : null);
  } catch {}
  const planId = normalisePlanId(row.planId);
  const extraSubmissions = row.extraSubmissions ?? 0;
  const aiRunsUsed = row.aiRunsUsed ?? 0;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    status: (['active', 'upcoming', 'completed'].includes(row.status) ? row.status : 'active') as HackathonStatus,
    startDate: row.startDate,
    config,
    planId,
    extraSubmissions,
    aiRunsUsed,
    quota: computeHackathonQuota(planId, extraSubmissions, aiRunsUsed),
    submissionDeadline: row.submissionDeadline ?? null,
  };
}

/** All hackathons with their submission counts. */
export async function getAllHackathons(): Promise<Hackathon[]> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const [rows, counts] = await Promise.all([
    db.select().from(schema.hackathons),
    db
      .select({ id: schema.submissions.hackathonId, n: sql<number>`count(*)` })
      .from(schema.submissions)
      .groupBy(schema.submissions.hackathonId),
  ]);
  const byId = new Map(counts.map((c) => [c.id, Number(c.n)]));
  return rows
    .map((r) => ({ ...mapRowToHackathon(r), submissionsCount: byId.get(r.id) ?? 0 }))
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
}

export async function getHackathonById(id: string): Promise<Hackathon | undefined> {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select()
    .from(schema.hackathons)
    .where(or(eq(schema.hackathons.id, id.toLowerCase()), eq(schema.hackathons.slug, id.toLowerCase())))
    .limit(1);
  return row ? mapRowToHackathon(row) : undefined;
}

/** Create a hackathon; its creator becomes its first organizer. */
export async function createHackathon(params: {
  name: string;
  description?: string;
  creatorEmail: string;
}): Promise<Hackathon> {
  await ensureDatabaseInitialized();
  const db = getDb();

  const base =
    params.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'hackathon';
  let slug = base;
  for (let i = 2; await getHackathonById(slug); i++) slug = `${base}-${i}`;

  const at = new Date().toISOString();
  await db.insert(schema.hackathons).values({
    id: slug,
    slug,
    name: params.name.trim().slice(0, 80),
    description: params.description?.trim().slice(0, 400) || 'Open innovation: build anything.',
    status: 'active',
    startDate: at.split('T')[0],
    totalPoints: 100,
    createdAt: at,
    configJson: JSON.stringify(DEFAULT_OPEN_INNOVATION_CONFIG),
  });
  await db.insert(schema.hackathonOrganizers).values({
    hackathonId: slug,
    email: params.creatorEmail.toLowerCase(),
    addedBy: null,
    createdAt: at,
  });

  return (await getHackathonById(slug))!;
}

export async function updateHackathon(
  id: string,
  patch: { name?: string; description?: string; status?: HackathonStatus; config?: unknown; submissionDeadline?: string | null },
): Promise<Hackathon | undefined> {
  const current = await getHackathonById(id);
  if (!current) return undefined;
  await getDb()
    .update(schema.hackathons)
    .set({
      ...(patch.name ? { name: patch.name.trim().slice(0, 80) } : {}),
      ...(patch.description !== undefined ? { description: patch.description.trim().slice(0, 400) } : {}),
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.submissionDeadline !== undefined ? { submissionDeadline: patch.submissionDeadline } : {}),
      ...(patch.config ? { configJson: JSON.stringify(normaliseConfig(patch.config)) } : {}),
    })
    .where(eq(schema.hackathons.id, current.id));
  return getHackathonById(current.id);
}

/**
 * Atomically reserve one AI review credit on the hackathon when quota is enabled.
 * Returns `{ ok: false }` if the hackathon has exhausted its plan + top-up credits.
 */
export async function consumeHackathonRun(
  hackathonId: string,
): Promise<{ ok: true; quota: HackathonQuota } | { ok: false; error: string; quota: HackathonQuota }> {
  const h = await getHackathonById(hackathonId);
  if (!h) {
    const empty = computeHackathonQuota('sandbox', 0, 0);
    return { ok: false, error: 'Hackathon not found.', quota: empty };
  }
  if (pipelineGuardrails().quotaDisabled) {
    await getDb()
      .update(schema.hackathons)
      .set({ aiRunsUsed: sql`${schema.hackathons.aiRunsUsed} + 1` })
      .where(eq(schema.hackathons.id, h.id));
    const updated = await getHackathonById(h.id);
    return { ok: true, quota: updated?.quota ?? h.quota };
  }

  const limit = h.quota.limit;
  const res = await getDb()
    .update(schema.hackathons)
    .set({ aiRunsUsed: sql`${schema.hackathons.aiRunsUsed} + 1` })
    .where(and(eq(schema.hackathons.id, h.id), lt(schema.hackathons.aiRunsUsed, limit)))
    .returning({ id: schema.hackathons.id });

  const updated = await getHackathonById(h.id);
  const quota = updated?.quota ?? h.quota;
  if (res.length === 0) {
    return {
      ok: false,
      quota,
      error: `This hackathon has used all ${limit} AI review${limit === 1 ? '' : 's'} included in its ${h.quota.planName} plan. Upgrade or add top-up credits on /pricing to run more reviews.`,
    };
  }
  return { ok: true, quota };
}

export async function refundHackathonRun(hackathonId: string): Promise<void> {
  await getDb()
    .update(schema.hackathons)
    .set({ aiRunsUsed: sql`GREATEST(0, ${schema.hackathons.aiRunsUsed} - 1)` })
    .where(eq(schema.hackathons.id, hackathonId));
}

/* ---------- Organizers ---------- */

export interface HackathonOrganizer {
  email: string;
  /** Null until someone signs up with this email */
  name: string | null;
  /** True when the account exists but is a participant account, so it cannot manage */
  participantAccount: boolean;
  addedBy: string | null;
  createdAt: string;
}

export async function listOrganizers(hackathonId: string): Promise<HackathonOrganizer[]> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select({
      email: schema.hackathonOrganizers.email,
      addedBy: schema.hackathonOrganizers.addedBy,
      createdAt: schema.hackathonOrganizers.createdAt,
      name: schema.users.name,
      role: schema.users.role,
    })
    .from(schema.hackathonOrganizers)
    .leftJoin(schema.users, eq(schema.users.email, schema.hackathonOrganizers.email))
    .where(eq(schema.hackathonOrganizers.hackathonId, hackathonId));
  return rows
    .map((r) => ({
      email: r.email,
      name: r.name ?? null,
      participantAccount: !!r.role && r.role !== 'organizer',
      addedBy: r.addedBy,
      createdAt: r.createdAt,
    }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function addOrganizer(hackathonId: string, email: string, addedBy: string) {
  await getDb()
    .insert(schema.hackathonOrganizers)
    .values({ hackathonId, email: email.trim().toLowerCase(), addedBy, createdAt: new Date().toISOString() })
    .onConflictDoNothing();
}

export async function removeOrganizer(hackathonId: string, email: string) {
  await getDb()
    .delete(schema.hackathonOrganizers)
    .where(
      and(
        eq(schema.hackathonOrganizers.hackathonId, hackathonId),
        eq(schema.hackathonOrganizers.email, email.trim().toLowerCase()),
      ),
    );
}
