import fs from 'fs';
import path from 'path';
import { Hackathon, DEFAULT_HACKATHONS } from './hackathon-types';

export type { Hackathon };
export { DEFAULT_HACKATHONS };

const DATA_DIR = path.join(process.cwd(), '.data');
const HACKATHONS_FILE = path.join(DATA_DIR, 'hackathons.json');

const globalForHackathons = globalThis as unknown as {
  __hackathonsStore?: Hackathon[];
  __isLoaded?: boolean;
};

function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadFromDisk(): Hackathon[] {
  try {
    ensureDataDirectory();
    if (fs.existsSync(HACKATHONS_FILE)) {
      const raw = fs.readFileSync(HACKATHONS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (err) {
    console.warn('[Hackathons] Failed to read from disk:', err);
  }
  return [...DEFAULT_HACKATHONS];
}

function writeToDisk(data: Hackathon[]): void {
  try {
    ensureDataDirectory();
    fs.writeFileSync(HACKATHONS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Hackathons] Failed to write to disk:', err);
  }
}

function getStore(): Hackathon[] {
  if (!globalForHackathons.__isLoaded || !globalForHackathons.__hackathonsStore) {
    globalForHackathons.__hackathonsStore = loadFromDisk();
    globalForHackathons.__isLoaded = true;
  }
  return globalForHackathons.__hackathonsStore;
}

export async function getAllHackathons(): Promise<Hackathon[]> {
  const store = getStore();
  return [...store];
}

export async function getHackathonById(id: string): Promise<Hackathon | undefined> {
  const store = getStore();
  return store.find(
    (h) => h.id.toLowerCase() === id.toLowerCase() || h.slug.toLowerCase() === id.toLowerCase()
  );
}

export async function createHackathon(params: {
  name: string;
  description?: string;
}): Promise<Hackathon> {
  const store = getStore();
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

  store.push(newHackathon);
  writeToDisk(store);
  return newHackathon;
}
