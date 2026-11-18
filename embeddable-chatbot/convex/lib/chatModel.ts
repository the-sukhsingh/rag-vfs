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
 * Used only when CHAT_MODEL errors or hasn't answered after HEDGE_AFTER_MS, so one slow or
 * overloaded request doesn't stall the chat. Skipped if it is the same as CHAT_MODEL.
 */
const FALLBACK_MODEL: string = 'gemini:gemini-3.1-flash-lite';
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

async function geminiGenerate(model: string, prompt: string, signal: AbortSignal): Promise<string> {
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
      signal,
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

async function groqGenerate(model: string, prompt: string, signal: AbortSignal): Promise<string> {
  const apiKey = env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not set on the Convex deployment.');
  const reasoning = model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {};
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    signal,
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

async function generateWith(spec: string, prompt: string, signal: AbortSignal): Promise<string> {
  const { provider, model } = parseModel(spec);
  const text =
    provider === 'groq'
      ? await groqGenerate(model, prompt, signal)
      : await geminiGenerate(model, prompt, signal);
  if (!text) throw new Error(`${spec} returned an empty answer.`);
  return text;
}

/**
 * Generates an answer with CHAT_MODEL. If it fails, or is still running after HEDGE_AFTER_MS,
 * FALLBACK_MODEL is started too and whichever answers first wins.
 */
export async function generateChatAnswer(prompt: string): Promise<string> {
  const primary = CHAT_MODEL;
  const fallback = FALLBACK_MODEL !== primary ? FALLBACK_MODEL : null;
  const pending = new Set<AbortController>();
  const start = (spec: string) => {
    const controller = new AbortController();
    pending.add(controller);
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    return generateWith(spec, prompt, controller.signal).finally(() => {
      clearTimeout(timer);
      // Aborting a finished request throws in the Convex runtime, so forget it once settled.
      pending.delete(controller);
    });
  };

  try {
    return await new Promise<string>((resolve, reject) => {
      const errors: string[] = [];
      let pending = 0;
      let fallbackStarted = false;
      let hedgeTimer: ReturnType<typeof setTimeout> | undefined;

      const run = (spec: string) => {
        pending++;
        start(spec).then(resolve, (err) => {
          errors.push(err instanceof Error ? err.message : String(err));
          pending--;
          if (!fallbackStarted) startFallback();
          else if (pending === 0) reject(new Error(`Chat generation failed: ${errors.join(' | ')}`));
        });
      };
      const startFallback = () => {
        if (fallbackStarted) return;
        fallbackStarted = true;
        clearTimeout(hedgeTimer);
        if (fallback) run(fallback);
        else if (pending === 0) reject(new Error(`Chat generation failed: ${errors.join(' | ')}`));
      };

      run(primary);
      if (fallback) hedgeTimer = setTimeout(startFallback, HEDGE_AFTER_MS);
    });
  } finally {
    // Cancel whichever request lost the race.
    for (const c of pending) {
      try {
        c.abort();
      } catch {
        // Already closed.
      }
    }
  }
}
