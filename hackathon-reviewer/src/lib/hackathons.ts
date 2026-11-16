import { eq, or } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { Hackathon, DEFAULT_HACKATHONS } from './hackathon-types';
import {
  DEFAULT_OPEN_INNOVATION_CONFIG,
  normaliseConfig,
  type HackathonMode,
  type OpenInnovationConfig,
} from './open-innovation/types';

export type { Hackathon };
export { DEFAULT_HACKATHONS };

function mapRowToHackathon(row: typeof schema.hackathons.$inferSelect): Hackathon {
  const mode = (row.mode === 'open-innovation' ? 'open-innovation' : 'single-problem') as HackathonMode;
  let config: OpenInnovationConfig | undefined;
  if (mode === 'open-innovation') {
    try {
      config = normaliseConfig(row.configJson ? JSON.parse(row.configJson) : null);
    } catch {
      config = normaliseConfig(null);
    }
  }
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    status: row.status as 'active' | 'upcoming' | 'completed',
    startDate: row.startDate,
    totalPoints: row.totalPoints,
    mode,
    config,
  };
}

export async function getAllHackathons(): Promise<Hackathon[]> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const rows = await db.select().from(schema.hackathons);
  return rows.map(mapRowToHackathon);
}

export async function getHackathonById(id: string): Promise<Hackathon | undefined> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.hackathons)
    .where(or(eq(schema.hackathons.id, id.toLowerCase()), eq(schema.hackathons.slug, id.toLowerCase())))
    .limit(1);

  return row ? mapRowToHackathon(row) : undefined;
}

export async function createHackathon(params: {
  name: string;
  description?: string;
  mode?: HackathonMode;
}): Promise<Hackathon> {
  await ensureDatabaseInitialized();
  const db = getDb();

  const slug =
    params.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `hackathon-${Date.now()}`;

  const mode: HackathonMode = params.mode === 'open-innovation' ? 'open-innovation' : 'single-problem';
  const config = mode === 'open-innovation' ? DEFAULT_OPEN_INNOVATION_CONFIG : undefined;

  const newHackathon: Hackathon = {
    id: slug,
    slug,
    name: params.name.trim(),
    description: params.description?.trim() || 'Custom hackathon created by organizer',
    status: 'active',
    startDate: new Date().toISOString().split('T')[0],
    totalPoints: mode === 'open-innovation' ? 100 : 60,
    mode,
    config,
  };

  await db.insert(schema.hackathons).values({
    id: newHackathon.id,
    slug: newHackathon.slug,
    name: newHackathon.name,
    description: newHackathon.description,
    status: newHackathon.status,
    startDate: newHackathon.startDate,
    totalPoints: newHackathon.totalPoints,
    createdAt: new Date().toISOString(),
    mode,
    configJson: config ? JSON.stringify(config) : null,
  });

  return newHackathon;
}

/** Switch a hackathon's mode and/or update its open-innovation config. */
export async function updateHackathonMode(
  id: string,
  patch: { mode?: HackathonMode; config?: unknown },
): Promise<Hackathon | undefined> {
  const current = await getHackathonById(id);
  if (!current) return undefined;
  const mode: HackathonMode = patch.mode ?? current.mode ?? 'single-problem';
  const config =
    mode === 'open-innovation' ? normaliseConfig(patch.config ?? current.config ?? null) : current.config;

  const db = getDb();
  await db
    .update(schema.hackathons)
    .set({
      mode,
      configJson: config ? JSON.stringify(config) : null,
      totalPoints: mode === 'open-innovation' ? 100 : current.totalPoints === 100 ? 60 : current.totalPoints,
    })
    .where(eq(schema.hackathons.id, current.id));

  return getHackathonById(current.id);
}
