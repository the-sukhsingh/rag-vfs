import { eq, or } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { Hackathon, DEFAULT_HACKATHONS } from './hackathon-types';

export type { Hackathon };
export { DEFAULT_HACKATHONS };

function mapRowToHackathon(row: typeof schema.hackathons.$inferSelect): Hackathon {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    status: row.status as 'active' | 'upcoming' | 'completed',
    startDate: row.startDate,
    totalPoints: row.totalPoints,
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
}): Promise<Hackathon> {
  await ensureDatabaseInitialized();
  const db = getDb();

  const slug =
    params.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `hackathon-${Date.now()}`;

  const newHackathon: Hackathon = {
    id: slug,
    slug,
    name: params.name.trim(),
    description: params.description?.trim() || 'Custom hackathon created by organizer',
    status: 'active',
    startDate: new Date().toISOString().split('T')[0],
    totalPoints: 60,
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
  });

  return newHackathon;
}
