/**
 * Production Persistent Database for Hackathon Reviewer
 * Stores verified evaluations persistently on disk in .data/evaluations.json
 */

import fs from 'fs';
import path from 'path';
import { ProjectEvaluation } from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'evaluations.json');

// Global in-memory cache to guarantee fast access and singleton consistency across Next.js API routes
const globalForEvaluations = globalThis as unknown as {
  __evaluationsStore?: ProjectEvaluation[];
  __isLoaded?: boolean;
};

function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadFromDisk(): ProjectEvaluation[] {
  try {
    ensureDataDirectory();
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        return data;
      }
    }
  } catch (err) {
    console.warn('[DB] Failed to load evaluations from disk:', err);
  }
  return [];
}

function writeToDisk(data: ProjectEvaluation[]): void {
  try {
    ensureDataDirectory();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB] Failed to write evaluations to disk:', err);
  }
}

function getStore(): ProjectEvaluation[] {
  if (process.env.NODE_ENV !== 'production' || !globalForEvaluations.__isLoaded || !globalForEvaluations.__evaluationsStore) {
    globalForEvaluations.__evaluationsStore = loadFromDisk();
    globalForEvaluations.__isLoaded = true;
  }
  return globalForEvaluations.__evaluationsStore;
}

export async function getAllEvaluations(hackathonId?: string): Promise<ProjectEvaluation[]> {
  const store = getStore();
  let list = [...store];
  if (hackathonId) {
    list = list.filter((e) => (e.hackathonId || 'kiroween-grand-final') === hackathonId);
  }
  return list.sort((a, b) => b.totalScore - a.totalScore);
}

export async function getEvaluationById(id: string): Promise<ProjectEvaluation | undefined> {
  const store = getStore();
  return store.find((e) => e.id.toLowerCase() === id.toLowerCase());
}

export async function saveEvaluation(evaluation: ProjectEvaluation): Promise<ProjectEvaluation> {
  const store = getStore();
  if (!evaluation.hackathonId) {
    evaluation.hackathonId = 'kiroween-grand-final';
  }

  const existingIdx = store.findIndex(
    (e) => e.id.toLowerCase() === evaluation.id.toLowerCase()
  );

  if (existingIdx >= 0) {
    store[existingIdx] = evaluation;
  } else {
    store.push(evaluation);
  }

  // Recalculate ranks per hackathon
  const hackathonIds = Array.from(new Set(store.map((e) => e.hackathonId || 'kiroween-grand-final')));
  for (const hId of hackathonIds) {
    const subset = store.filter((e) => (e.hackathonId || 'kiroween-grand-final') === hId);
    subset.sort((a, b) => b.totalScore - a.totalScore);
    subset.forEach((p, idx) => {
      p.rank = idx + 1;
    });
  }

  writeToDisk(store);
  return evaluation;
}

export async function deleteEvaluation(id: string): Promise<boolean> {
  const store = getStore();
  const idx = store.findIndex((e) => e.id.toLowerCase() === id.toLowerCase());
  if (idx === -1) return false;

  store.splice(idx, 1);
  store.sort((a, b) => b.totalScore - a.totalScore);
  store.forEach((p, i) => {
    p.rank = i + 1;
  });

  writeToDisk(store);
  return true;
}

export async function clearAllEvaluations(): Promise<void> {
  globalForEvaluations.__evaluationsStore = [];
  writeToDisk([]);
}
