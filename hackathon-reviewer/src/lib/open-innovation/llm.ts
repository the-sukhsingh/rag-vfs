/**
 * Model calls for the pipeline. Gemini does all of it: code analysis,
 * fact-check, the judges, and the demo video (given the public YouTube URL
 * directly).
 *
 * Every JSON answer is parsed strictly. A bad answer gets exactly one repair
 * attempt; if that fails too the caller gets an error, never a guessed value.
 */

import { GoogleGenAI } from '@google/genai';
import { geminiConfig } from '@/lib/config';

export class ModelError extends Error {}

type Input = Array<{ type: 'text'; text: string } | { type: 'video'; uri: string }>;

/**
 * The Interactions API accepts `text` and `video` input parts on v1beta only.
 * On v1 it rejects them ("The value 'text' is not supported for 'input[0].type'").
 */
const API_VERSION = 'v1beta';

function client() {
  const { apiKey, model } = geminiConfig();
  if (!apiKey) throw new ModelError('The Gemini API key is not configured on this server (GEMINI_API_KEY).');
  return { ai: new GoogleGenAI({ apiKey }), model };
}

/** One Gemini call, retried on rate limits and overload with the wait Gemini asks for. */
async function generate(system: string, input: Input): Promise<{ text: string; model: string }> {
  const { ai, model } = client();
  for (let attempt = 0; ; attempt++) {
    try {
      const interaction = await ai.interactions.create(
        {
          model,
          store: false,
          system_instruction: system,
          input,
          api_version: API_VERSION,
        } as Parameters<typeof ai.interactions.create>[0],
        // The SDK's own 5XX retry re-sends a consumed body and fails with "TypeError: unusable",
        // hiding the real status. Retry here instead, where the status is visible.
        { retries: { strategy: 'none' } } as Parameters<typeof ai.interactions.create>[1],
      );
      return { text: String((interaction as { output_text?: string }).output_text ?? ''), model };
    } catch (err) {
      const msg = (err as Error)?.message || String(err);
      const status = Number((err as { status?: number }).status);
      const retryable =
        status === 429 || status === 500 || status === 502 || status === 503 || status === 504 ||
        /RESOURCE_EXHAUSTED|UNAVAILABLE|high demand|overloaded|rate limit/i.test(msg);
      if (retryable && attempt < 6) {
        const asked = Number(/retry(?:Delay)?\D{0,12}([\d.]+)\s*s/i.exec(msg)?.[1]);
        const wait = Number.isFinite(asked) && asked > 0 ? Math.min(asked + 0.5, 60) * 1000 : Math.min(5000 * (attempt + 1), 30000);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      if (input.some((i) => i.type === 'video') && /private|unlisted|not.*public|permission|not found/i.test(msg)) {
        throw new ModelError('Gemini could not open the video. Only public YouTube videos are supported.');
      }
      throw new ModelError(`Gemini request failed: ${msg}`);
    }
  }
}

function parseJson(text: string): unknown {
  const clean = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  return JSON.parse(clean);
}

export interface JsonResult<T> {
  value: T;
  /** True when the first answer was bad and the repair attempt fixed it */
  repaired: boolean;
  model: string;
}

function withSchema(system: string, schemaHint: string) {
  return `${system}\n\nRespond with one JSON object only, no prose and no code fences, matching this schema:\n${schemaHint}`;
}

async function parseOrRepair<T>(
  raw: string,
  model: string,
  schemaHint: string,
  validate: (v: unknown) => T,
): Promise<JsonResult<T>> {
  try {
    return { value: validate(parseJson(raw)), repaired: false, model };
  } catch (first) {
    const fixed = await generate(
      withSchema(
        'You repair malformed JSON. Keep every value from the input that fits the schema; do not invent new content.',
        schemaHint,
      ),
      [{ type: 'text', text: `Problem: ${(first as Error).message}\n\nInput:\n${raw.slice(0, 20000)}` }],
    );
    try {
      return { value: validate(parseJson(fixed.text)), repaired: true, model };
    } catch (second) {
      throw new ModelError(`Invalid JSON after one repair attempt: ${(second as Error).message}`);
    }
  }
}

export async function geminiJson<T>(opts: {
  system: string;
  user: string;
  schemaHint: string;
  validate: (v: unknown) => T;
}): Promise<JsonResult<T>> {
  const { text, model } = await generate(withSchema(opts.system, opts.schemaHint), [{ type: 'text', text: opts.user }]);
  if (!text.trim()) throw new ModelError('Gemini returned an empty answer.');
  return parseOrRepair(text, model, opts.schemaHint, opts.validate);
}

/** Free-text answer (the debate turns). Empty answers are an error, never a blank turn. */
export async function geminiText(opts: { system: string; user: string }): Promise<{ text: string; model: string }> {
  const { text, model } = await generate(opts.system, [{ type: 'text', text: opts.user }]);
  const clean = text.trim();
  if (!clean) throw new ModelError('Gemini returned an empty answer.');
  return { text: clean, model };
}

/** Gemini watches a public YouTube video and answers in JSON. */
export async function geminiVideoJson<T>(opts: {
  videoUrl: string;
  system: string;
  prompt: string;
  schemaHint: string;
  validate: (v: unknown) => T;
}): Promise<JsonResult<T>> {
  const { text, model } = await generate(withSchema(opts.system, opts.schemaHint), [
    { type: 'video', uri: opts.videoUrl },
    { type: 'text', text: opts.prompt },
  ]);
  if (!text.trim()) throw new ModelError('Gemini returned an empty answer for the video.');
  return parseOrRepair(text, model, opts.schemaHint, opts.validate);
}

/* ---------- Small validators ---------- */

export function obj(v: unknown, what = 'value'): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error(`${what} must be an object`);
  return v as Record<string, unknown>;
}

export function arr(v: unknown, what = 'value'): unknown[] {
  if (!Array.isArray(v)) throw new Error(`${what} must be an array`);
  return v;
}

export function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : v == null ? fallback : String(v);
}

export function num(v: unknown, what = 'value'): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) throw new Error(`${what} must be a number`);
  return n;
}
