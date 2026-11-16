/**
 * Model calls for the open-innovation pipeline.
 *
 * - Groq for text work (code analysis, fact-check, judges), JSON mode.
 * - Gemini for the demo video, given the public YouTube URL directly.
 *
 * Every JSON answer is parsed strictly. A bad answer gets exactly one repair
 * attempt; if that fails too the caller gets an error, never a guessed value.
 */

import { GoogleGenAI } from '@google/genai';
import { getSettings } from '@/lib/settings';

export class ModelError extends Error {}

async function groqConfig() {
  const s = await getSettings();
  const apiKey = (s.groqApiKey || process.env.GROQ_API_KEY || '').trim();
  const model = s.groqModel || process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
  if (!apiKey) throw new ModelError('Groq API key is not set (Settings or GROQ_API_KEY).');
  return { apiKey, model };
}

async function geminiConfig() {
  const s = await getSettings();
  const apiKey = (s.geminiApiKey || process.env.GEMINI_API_KEY || '').trim();
  const model = s.geminiModel || process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
  if (!apiKey) throw new ModelError('Gemini API key is not set (GEMINI_API_KEY).');
  return { apiKey, model };
}

async function groqText(system: string, user: string, json: boolean): Promise<string> {
  const { apiKey, model } = await groqConfig();
  // Rate limits get up to five retries and 5xx two, honouring retry-after.
  for (let attempt = 0; ; attempt++) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      return String(data.choices?.[0]?.message?.content ?? '');
    }
    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < (res.status === 429 ? 5 : 2)) {
      const body = await res.clone().json().catch(() => ({}));
      // Groq puts the wait in retry-after and in the message ("try again in 33.8s")
      const fromHeader = Number(res.headers.get('retry-after'));
      const fromText = Number(/try again in ([\d.]+)s/i.exec(String(body?.error?.message ?? ''))?.[1]);
      const after = Number.isFinite(fromText) && fromText > 0 ? fromText : fromHeader;
      const wait = Number.isFinite(after) && after > 0 ? Math.min(after + 0.5, 60) * 1000 : 2000 * (attempt + 1);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    const err = await res.json().catch(() => ({}));
    // Groq returns 400 json_validate_failed when JSON mode output is invalid:
    // hand the failed text back so the caller's single repair can handle it.
    const failed = err?.error?.failed_generation;
    if (json && typeof failed === 'string' && failed.trim()) return failed;
    const message = String(err?.error?.message || `Groq responded with HTTP ${res.status}`);
    if (/request too large|tokens per minute/i.test(message) && res.status !== 429) {
      throw new ModelError(`The request is larger than the Groq tier allows. Lower OI_PACK_CHARS or use a higher Groq tier. (${message.split('.')[0]})`);
    }
    throw new ModelError(message);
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
}

/**
 * Parse `raw` with `validate`; on failure ask Groq once to repair it to the
 * schema. Throws ModelError when the repair fails as well.
 */
async function parseOrRepair<T>(
  raw: string,
  schemaHint: string,
  validate: (v: unknown) => T,
): Promise<JsonResult<T>> {
  try {
    return { value: validate(parseJson(raw)), repaired: false };
  } catch (first) {
    const fixed = await groqText(
      'You repair malformed JSON. Return only one JSON object that matches the schema. Keep every value from the input that fits; do not invent new content.',
      `Schema:\n${schemaHint}\n\nProblem: ${(first as Error).message}\n\nInput:\n${raw.slice(0, 12000)}`,
      true,
    );
    try {
      return { value: validate(parseJson(fixed)), repaired: true };
    } catch (second) {
      throw new ModelError(`Invalid JSON after one repair attempt: ${(second as Error).message}`);
    }
  }
}

export async function groqJson<T>(opts: {
  system: string;
  user: string;
  schemaHint: string;
  validate: (v: unknown) => T;
}): Promise<JsonResult<T>> {
  const raw = await groqText(
    `${opts.system}\n\nRespond with one JSON object only, matching this schema:\n${opts.schemaHint}`,
    opts.user,
    true,
  );
  return parseOrRepair(raw, opts.schemaHint, opts.validate);
}

/** Gemini watches a public YouTube video and answers in JSON. */
export async function geminiVideoJson<T>(opts: {
  videoUrl: string;
  system: string;
  prompt: string;
  schemaHint: string;
  validate: (v: unknown) => T;
}): Promise<JsonResult<T> & { model: string }> {
  const { apiKey, model } = await geminiConfig();
  const client = new GoogleGenAI({ apiKey });
  let raw = '';
  try {
    const interaction = await client.interactions.create({
      model,
      store: false,
      system_instruction: `${opts.system}\n\nRespond with one JSON object only, matching this schema:\n${opts.schemaHint}`,
      input: [
        { type: 'video', uri: opts.videoUrl },
        { type: 'text', text: opts.prompt },
      ],
    } as Parameters<typeof client.interactions.create>[0]);
    raw = String((interaction as { output_text?: string }).output_text ?? '');
  } catch (err) {
    const msg = (err as Error).message || String(err);
    if (/private|unlisted|not.*public|permission/i.test(msg)) {
      throw new ModelError('Gemini could not open the video. Only public YouTube videos are supported.');
    }
    throw new ModelError(`Gemini request failed: ${msg}`);
  }
  if (!raw.trim()) throw new ModelError('Gemini returned an empty answer for the video.');
  const result = await parseOrRepair(raw, opts.schemaHint, opts.validate);
  return { ...result, model };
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
