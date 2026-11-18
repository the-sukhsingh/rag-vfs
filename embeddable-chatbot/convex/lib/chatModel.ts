import { env } from '../_generated/server';

/**
 * The model that writes chat answers. Change this one value to switch provider/model.
 * Format: "<provider>:<model>", provider is "gemini" or "groq".
 *
 *   'gemini:gemini-3.1-flash-lite'   uses GEMINI_API_KEY (Convex env)
 *   'groq:openai/gpt-oss-20b'        uses GROQ_API_KEY (Convex env), fastest
 *   'groq:openai/gpt-oss-120b'       uses GROQ_API_KEY, higher quality
 *
 * Embeddings are not affected; they always use Gemini (see convex/embeddings.ts).
 */
export const CHAT_MODEL: string = 'groq:openai/gpt-oss-20b';

/**
 * Tried in order when the current model errors (rate limit, outage) or hasn't answered after
 * HEDGE_AFTER_MS, so one slow or throttled request doesn't stall the chat. Entries equal to
 * CHAT_MODEL are skipped. Groq rate-limits each model separately, so a second Groq model
 * adds real capacity on the free tier.
 */
const FALLBACK_MODELS: string[] = ['groq:openai/gpt-oss-120b', 'gemini:gemini-3.1-flash-lite'];
const HEDGE_AFTER_MS = 1_500;
const REQUEST_TIMEOUT_MS = 8_000;
const MAX_OUTPUT_TOKENS = 700;
const TEMPERATURE = 0.2;

type Provider = 'gemini' | 'groq';

function parseModel(spec: string): { provider: Provider; model: string } {
  const i = spec.indexOf(':');
  const provider = spec.slice(0, i);
  const model = spec.slice(i + 1);
  if (i < 1 || !model || (provider !== 'gemini' && provider !== 'groq')) {
    throw new Error(`Invalid chat model "${spec}". Use "gemini:<model>" or "groq:<model>".`);
  }
  return { provider, model };
}

async function geminiGenerate(model: string, prompt: string): Promise<string> {
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set on the Convex deployment.');
  // Thinking adds seconds of latency; keep it at the minimum each model family allows.
  const thinkingConfig = model.startsWith('gemini-2')
    ? { thinkingBudget: 0 }
    : { thinkingLevel: 'minimal' };
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: TEMPERATURE, maxOutputTokens: MAX_OUTPUT_TOKENS, thinkingConfig },
      }),
    }
  );
  if (!res.ok) throw new Error(`gemini:${model} ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const parts: Array<{ text?: string; thought?: boolean }> = data.candidates?.[0]?.content?.parts ?? [];
  return parts
    .filter((p) => !p.thought)
    .map((p) => p.text ?? '')
    .join('')
    .trim();
}

async function groqGenerate(model: string, prompt: string): Promise<string> {
  const apiKey = env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not set on the Convex deployment.');
  const reasoning = model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {};
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: TEMPERATURE,
      max_completion_tokens: MAX_OUTPUT_TOKENS,
      ...reasoning,
    }),
  });
  if (!res.ok) throw new Error(`groq:${model} ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return (data.choices?.[0]?.message?.content ?? '').trim();
}

async function generateWith(spec: string, prompt: string): Promise<string> {
  const { provider, model } = parseModel(spec);
  const text =
    provider === 'groq'
      ? await groqGenerate(model, prompt)
      : await geminiGenerate(model, prompt);
  if (!text) throw new Error(`${spec} returned an empty answer.`);
  return text;
}

/** Rejects after `ms` without touching the request: aborting fetches mid-body throws in the Convex runtime. */
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Generates an answer with CHAT_MODEL. When a model fails, the next one in FALLBACK_MODELS
 * starts at once; when one is slow, the next also starts after HEDGE_AFTER_MS. The first
 * answer wins; requests that lose the race are left unread and dropped when the action ends.
 */
export async function generateChatAnswer(prompt: string): Promise<string> {
  const queue = [CHAT_MODEL, ...FALLBACK_MODELS.filter((m) => m !== CHAT_MODEL)];

  return await new Promise<string>((resolve, reject) => {
    const errors: string[] = [];
    let running = 0;
    let settled = false;
    let hedgeTimer: ReturnType<typeof setTimeout> | undefined;

    const startNext = () => {
      clearTimeout(hedgeTimer);
      if (settled) return;
      const spec = queue.shift();
      if (!spec) {
        if (running === 0) {
          settled = true;
          reject(new Error(`Chat generation failed: ${errors.join(' | ')}`));
        }
        return;
      }
      running++;
      withTimeout(generateWith(spec, prompt), REQUEST_TIMEOUT_MS, spec).then(
        (text) => {
          running--;
          if (settled) return;
          settled = true;
          clearTimeout(hedgeTimer);
          resolve(text);
        },
        (err) => {
          running--;
          errors.push(err instanceof Error ? err.message : String(err));
          startNext();
        }
      );
      if (queue.length > 0) hedgeTimer = setTimeout(startNext, HEDGE_AFTER_MS);
    };

    startNext();
  });
}