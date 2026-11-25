/**
 * Token usage extraction, USD cost calculation, and step/submission rollup
 * for Gemini Interactions API calls.
 */

import type {
  AiCallUsage,
  AiModalityTokens,
  AiPricingBreakdown,
  PipelineStep,
  StepAiUsage,
  SubmissionAiUsage,
} from './types';

export interface ModelRates {
  inputPer1M: number;
  outputPer1M: number;
  cachedPer1M: number;
}

/** Standard USD prices per 1M tokens. Can be overridden with env vars. */
const MODEL_RATES: Record<string, ModelRates> = {
  'gemini-4-hydrogen': { inputPer1M: 1.5, outputPer1M: 7.5, cachedPer1M: 0.075 },
  'gemini-4-neon': { inputPer1M: 3.0, outputPer1M: 15.0, cachedPer1M: 0.15 },
  // Promo rates through Nov 30, 2026 ($2/$10); standard thereafter ($4/$20)
  'gemini-4-carbon': { inputPer1M: 2.0, outputPer1M: 10.0, cachedPer1M: 0.2 },
  'gemini-4-argon': { inputPer1M: 2.0, outputPer1M: 10.0, cachedPer1M: 0.2 },
  // Promo rates through Dec 31, 2026 ($0.75/$3.75); standard thereafter ($1.50/$7.50)
  'gemini-3.8-flash': { inputPer1M: 0.75, outputPer1M: 3.75, cachedPer1M: 0.075 },
  'gemini-3.5-flash-lite': { inputPer1M: 0.3, outputPer1M: 2.5, cachedPer1M: 0.03 },
};

function roundUsd(n: number): number {
  return Math.round(n * 1e8) / 1e8;
}

function envRate(name: string): number | null {
  const raw = process.env[name];
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function ratesForModel(model: string): ModelRates | null {
  const norm = model.trim().toLowerCase().replace(/^models\//, '');
  const matchedKey = Object.keys(MODEL_RATES).find((k) => norm === k || norm.startsWith(`${k}-`));
  const base = matchedKey ? MODEL_RATES[matchedKey] : null;

  const inputOverride = envRate('GEMINI_INPUT_PRICE_PER_1M');
  const outputOverride = envRate('GEMINI_OUTPUT_PRICE_PER_1M');
  const cachedOverride = envRate('GEMINI_CACHED_PRICE_PER_1M');

  if (inputOverride !== null && outputOverride !== null) {
    return {
      inputPer1M: inputOverride,
      outputPer1M: outputOverride,
      cachedPer1M: cachedOverride ?? base?.cachedPer1M ?? inputOverride * 0.1,
    };
  }
  return base;
}

interface RawInteractionUsage {
  total_input_tokens?: number;
  total_output_tokens?: number;
  total_thought_tokens?: number;
  total_cached_tokens?: number;
  total_tokens?: number;
  input_tokens_by_modality?: Array<{ modality?: string; tokens?: number }>;
  output_tokens_by_modality?: Array<{ modality?: string; tokens?: number }>;
}

function mapModalities(list?: Array<{ modality?: string; tokens?: number }>): AiModalityTokens[] | undefined {
  if (!Array.isArray(list) || list.length === 0) return undefined;
  const out = list
    .map((m) => ({
      modality: String(m.modality ?? 'unknown').toLowerCase(),
      tokens: Number(m.tokens ?? 0),
    }))
    .filter((m) => Number.isFinite(m.tokens) && m.tokens > 0);
  return out.length > 0 ? out : undefined;
}

export function computePricing(
  model: string,
  inputTokens: number,
  outputTokens: number,
  thoughtTokens: number,
  cachedTokens: number,
  allTokens: number,
): { costUsd: number | null; pricing: AiPricingBreakdown | null } {
  const rates = ratesForModel(model);
  if (!rates) return { costUsd: null, pricing: null };

  const billableInputTokens = Math.max(0, inputTokens - cachedTokens);
  // Thinking tokens are billed at output rate; avoid double-counting if total_output_tokens already includes them.
  const thoughtsIncludedInOutput = allTokens > 0 && allTokens < inputTokens + outputTokens + thoughtTokens;
  const billableOutputTokens = thoughtsIncludedInOutput ? outputTokens : outputTokens + thoughtTokens;

  const inputCostUsd = roundUsd((billableInputTokens / 1_000_000) * rates.inputPer1M);
  const cachedCostUsd = roundUsd((cachedTokens / 1_000_000) * rates.cachedPer1M);
  const outputCostUsd = roundUsd((billableOutputTokens / 1_000_000) * rates.outputPer1M);
  const costUsd = roundUsd(inputCostUsd + cachedCostUsd + outputCostUsd);

  return {
    costUsd,
    pricing: {
      inputPer1M: rates.inputPer1M,
      outputPer1M: rates.outputPer1M,
      cachedPer1M: rates.cachedPer1M,
      inputCostUsd,
      outputCostUsd,
      cachedCostUsd,
    },
  };
}

export function extractInteractionUsage(
  raw: RawInteractionUsage | undefined,
  model: string,
  label: string,
  durationMs?: number,
): AiCallUsage {
  const inputTokens = Number(raw?.total_input_tokens ?? 0) || 0;
  const outputTokens = Number(raw?.total_output_tokens ?? 0) || 0;
  const thoughtTokens = Number(raw?.total_thought_tokens ?? 0) || 0;
  const cachedTokens = Number(raw?.total_cached_tokens ?? 0) || 0;
  const allTokens = Number(raw?.total_tokens ?? inputTokens + outputTokens + thoughtTokens) || 0;

  const { costUsd, pricing } = computePricing(model, inputTokens, outputTokens, thoughtTokens, cachedTokens, allTokens);

  return {
    label,
    model,
    inputTokens,
    outputTokens,
    thoughtTokens,
    cachedTokens,
    allTokens,
    costUsd,
    pricing,
    inputByModality: mapModalities(raw?.input_tokens_by_modality),
    outputByModality: mapModalities(raw?.output_tokens_by_modality),
    ...(durationMs !== undefined ? { durationMs } : {}),
  };
}

function sumNullablePricing(items: Array<{ costUsd: number | null; pricing: { inputCostUsd: number; outputCostUsd: number; cachedCostUsd: number } | null }>) {
  if (items.length === 0) return { costUsd: 0, pricing: { inputCostUsd: 0, outputCostUsd: 0, cachedCostUsd: 0 } };
  if (items.some((x) => x.costUsd == null || !x.pricing)) return { costUsd: null, pricing: null };
  let inputCostUsd = 0;
  let outputCostUsd = 0;
  let cachedCostUsd = 0;
  for (const item of items) {
    inputCostUsd += item.pricing!.inputCostUsd;
    outputCostUsd += item.pricing!.outputCostUsd;
    cachedCostUsd += item.pricing!.cachedCostUsd;
  }
  inputCostUsd = roundUsd(inputCostUsd);
  outputCostUsd = roundUsd(outputCostUsd);
  cachedCostUsd = roundUsd(cachedCostUsd);
  return {
    costUsd: roundUsd(inputCostUsd + outputCostUsd + cachedCostUsd),
    pricing: { inputCostUsd, outputCostUsd, cachedCostUsd },
  };
}

export function summarizeStepUsage(calls: AiCallUsage[], repairedCalls = 0, step?: string): StepAiUsage {
  const models = Array.from(new Set(calls.map((c) => c.model).filter(Boolean)));
  const { costUsd, pricing } = sumNullablePricing(calls);
  return {
    ...(step ? { step } : {}),
    model: models.length === 1 ? models[0] : models.length > 1 ? models.join(', ') : null,
    calls: calls.length,
    repairedCalls,
    inputTokens: calls.reduce((n, c) => n + c.inputTokens, 0),
    outputTokens: calls.reduce((n, c) => n + c.outputTokens, 0),
    thoughtTokens: calls.reduce((n, c) => n + c.thoughtTokens, 0),
    cachedTokens: calls.reduce((n, c) => n + c.cachedTokens, 0),
    allTokens: calls.reduce((n, c) => n + c.allTokens, 0),
    costUsd,
    pricing,
    breakdown: calls,
  };
}

export function summarizeSubmissionUsage(steps: PipelineStep[]): SubmissionAiUsage | null {
  const stepMap: Record<string, StepAiUsage> = {};
  const stepValues: StepAiUsage[] = [];
  const modelSet = new Set<string>();

  for (const s of steps) {
    const out = s.output as { aiUsage?: StepAiUsage } | null;
    const u = out?.aiUsage;
    if (!u || typeof u !== 'object') continue;
    const normalized: StepAiUsage = { ...u, step: s.step };
    stepMap[s.step] = normalized;
    stepValues.push(normalized);
    for (const c of u.breakdown ?? []) {
      if (c.model) modelSet.add(c.model);
    }
    if (u.model && (!u.breakdown || u.breakdown.length === 0)) {
      modelSet.add(u.model);
    }
  }

  if (stepValues.length === 0) return null;
  const { costUsd, pricing } = sumNullablePricing(stepValues);
  return {
    inputTokens: stepValues.reduce((n, s) => n + s.inputTokens, 0),
    outputTokens: stepValues.reduce((n, s) => n + s.outputTokens, 0),
    thoughtTokens: stepValues.reduce((n, s) => n + s.thoughtTokens, 0),
    cachedTokens: stepValues.reduce((n, s) => n + s.cachedTokens, 0),
    allTokens: stepValues.reduce((n, s) => n + s.allTokens, 0),
    calls: stepValues.reduce((n, s) => n + s.calls, 0),
    repairedCalls: stepValues.reduce((n, s) => n + s.repairedCalls, 0),
    costUsd,
    pricing,
    models: Array.from(modelSet),
    steps: stepMap,
  };
}

export function formatUsd(costUsd: number | null | undefined): string {
  if (costUsd == null) return 'n/a';
  if (costUsd === 0) return '$0.00';
  if (costUsd < 0.01) return `$${costUsd.toFixed(5)}`;
  return `$${costUsd.toFixed(4)}`;
}

export function formatUsageLine(u: {
  model?: string | null;
  inputTokens: number;
  outputTokens: number;
  thoughtTokens?: number;
  allTokens: number;
  costUsd: number | null;
  calls?: number;
}): string {
  const parts = [
    `${u.inputTokens.toLocaleString('en-US')} in`,
    `${u.outputTokens.toLocaleString('en-US')} out`,
    ...(u.thoughtTokens ? [`${u.thoughtTokens.toLocaleString('en-US')} thought`] : []),
    `${u.allTokens.toLocaleString('en-US')} total`,
    formatUsd(u.costUsd),
    ...(u.calls ? [`${u.calls} ${u.calls === 1 ? 'call' : 'calls'}`] : []),
  ];
  return `AI usage${u.model ? ` (${u.model})` : ''}: ${parts.join(' · ')}`;
}
