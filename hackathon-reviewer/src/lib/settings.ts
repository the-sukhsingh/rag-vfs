/**
 * Engine and Application Settings Storage (Server-Side)
 * Backed by real SQLite database table 'settings' via Drizzle ORM
 */

import { eq } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { AppSettings, DEFAULT_SETTINGS } from './settings-types';

export * from './settings-types';

export async function getSettings(): Promise<AppSettings> {
  await ensureDatabaseInitialized();
  const db = getDb();

  try {
    const [row] = await db
      .select()
      .from(schema.settingsTable)
      .where(eq(schema.settingsTable.id, 'global'))
      .limit(1);

    if (row && row.settingsJson) {
      const parsed = JSON.parse(row.settingsJson);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (err) {
    console.warn('[Settings] Failed to read settings from database:', err);
  }

  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const current = await getSettings();

  const updated: AppSettings = {
    ...current,
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  await db
    .insert(schema.settingsTable)
    .values({
      id: 'global',
      settingsJson: JSON.stringify(updated),
      updatedAt: updated.updatedAt,
    })
    .onConflictDoUpdate({
      target: schema.settingsTable.id,
      set: {
        settingsJson: JSON.stringify(updated),
        updatedAt: updated.updatedAt,
      },
    });

  return updated;
}
