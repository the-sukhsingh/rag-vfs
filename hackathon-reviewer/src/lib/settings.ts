/**
 * Engine and Application Settings Storage
 * Persisted in .data/settings.json
 */

import fs from 'fs';
import path from 'path';

export interface RubricWeightConfig {
  id: string;
  name: string;
  maxPoints: number;
  description: string;
}

export interface AppSettings {
  githubToken: string;
  concurrencyRateLimit: number; // repos per second
  maxFilesToMount: number;
  verificationStrictness: 'strict' | 'standard' | 'lenient';
  webhookUrl: string;
  notifyOnCompletion: boolean;
  rubricWeights: RubricWeightConfig[];
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

export const DEFAULT_RUBRIC_WEIGHTS: RubricWeightConfig[] = [
  { id: 'auth', name: 'Authentication Implementation', maxPoints: 10, description: 'Dual JWT, refresh rotation, secure cookies' },
  { id: 'routes', name: 'Protected Route Handling', maxPoints: 10, description: 'Route guards, Bearer validation, user context' },
  { id: 'logic', name: 'Booking / Domain Logic', maxPoints: 10, description: 'Atomic locks, duplicate seat prevention, transactions' },
  { id: 'structure', name: 'Code Structure & Readability', maxPoints: 10, description: 'TypeScript strict mode, multi-layer architecture' },
  { id: 'starter', name: 'Integration with Starter', maxPoints: 10, description: 'Preserving legacy endpoint contracts without breaking rewrite' },
  { id: 'frontend', name: 'Frontend Integration (Bonus)', maxPoints: 10, description: 'Cinema seat grid SPA, silent refresh, error toasts' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  githubToken: '',
  concurrencyRateLimit: 1,
  maxFilesToMount: 60,
  verificationStrictness: 'strict',
  webhookUrl: '',
  notifyOnCompletion: false,
  rubricWeights: DEFAULT_RUBRIC_WEIGHTS,
  updatedAt: new Date().toISOString(),
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getSettings(): AppSettings {
  try {
    ensureDataDir();
    if (fs.existsSync(SETTINGS_FILE)) {
      const raw = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (err) {
    console.warn('[Settings] Failed to read settings from disk:', err);
  }
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings: Partial<AppSettings>): AppSettings {
  ensureDataDir();
  const current = getSettings();
  const updated: AppSettings = {
    ...current,
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  try {
    const tempFile = `${SETTINGS_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(updated, null, 2), 'utf-8');
    fs.renameSync(tempFile, SETTINGS_FILE);
  } catch (err) {
    console.error('[Settings] Failed to write settings to disk:', err);
  }

  return updated;
}
