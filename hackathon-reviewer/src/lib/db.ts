/**
 * In-Memory & State Database for Hackathon Reviewer
 */

import { ProjectEvaluation } from './types';
import { evaluateRepository } from './reviewer-engine';

// Singleton in-memory store
let evaluationsStore: ProjectEvaluation[] = [];
let initialized = false;

export async function initDatabase(): Promise<ProjectEvaluation[]> {
  if (initialized && evaluationsStore.length > 0) {
    return evaluationsStore;
  }

  // Pre-seed with realistic evaluations from the sample repositories
  const p1 = await evaluateRepository('defi-safe-vault');
  const p2 = await evaluateRepository('health-ai-companion');
  const p3 = await evaluateRepository('ghost-hallucinator');

  evaluationsStore = [p1, p2, p3];
  recalculateRanks();
  initialized = true;

  return evaluationsStore;
}

function recalculateRanks() {
  evaluationsStore.sort((a, b) => b.totalScore - a.totalScore);
  evaluationsStore.forEach((p, idx) => {
    p.rank = idx + 1;
  });
}

export async function getAllEvaluations(): Promise<ProjectEvaluation[]> {
  if (!initialized) {
    await initDatabase();
  }
  return evaluationsStore;
}

export async function getEvaluationById(id: string): Promise<ProjectEvaluation | undefined> {
  if (!initialized) {
    await initDatabase();
  }
  return evaluationsStore.find((e) => e.id === id);
}

export async function saveEvaluation(evaluation: ProjectEvaluation): Promise<ProjectEvaluation> {
  if (!initialized) {
    await initDatabase();
  }
  const existingIndex = evaluationsStore.findIndex((e) => e.id === evaluation.id);
  if (existingIndex >= 0) {
    evaluationsStore[existingIndex] = evaluation;
  } else {
    evaluationsStore.push(evaluation);
  }
  recalculateRanks();
  return evaluation;
}

