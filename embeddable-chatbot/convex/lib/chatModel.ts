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
 * CHAT_MODEL are skipped. Groq rate-limits each model separately (the free tier allows 8,000
 * tokens per minute per model, about 5 chat turns), so more Groq models add real capacity.
 * Gemini goes last: it is the slowest and least predictable (1.3-8s measured, vs 0.3-1s on Groq),
 * so falling back to it is what pushes a reply past 3s.
 */
const FALLBACK_MODELS: string[] = [
  'groq:openai/gpt-oss-120b',
  'groq:qwen/qwen3.8-27b',
  'gemini:gemini-3.1-flash-lite',
];
// Typical answers take 250-450ms from Convex (measured), so a request still running after
// 500ms is a slow outlier (queued or throttled upstream). Starting the next model then keeps
// the tail near 0.9s instead of waiting for the slow one. Each hedge spends one more request
// of provider quota.
const HEDGE_AFTER_MS = 500;
const REQUEST_TIMEOUT_MS = 5_000;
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
      signal,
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

async function groqGenerate(model: string, prompt: string, signal: AbortSignal): Promise<string> {
  const apiKey = env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not set on the Convex deployment.');
  const reasoning = model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {};
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal,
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
  const content: string = data.choices?.[0]?.message?.content ?? '';
  // Some models inline their reasoning as <think>...</think>; it is not part of the answer.
  return content.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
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

/** How long to wait for aborted requests to wind down before returning anyway. */
const SETTLE_GRACE_MS = 500;

interface Request {
  /** Resolves with the answer, or rejects (including on timeout). */
  result: Promise<string>;
  /** Cancels the underlying fetch. */
  controller: AbortController;
  /** Settles, never rejects, once the underlying fetch has actually finished or been cancelled. */
  done: Promise<void>;
}

/**
 * One model request. It is aborted, not abandoned, when it times out or loses the race: a fetch
 * still running when an action returns is reported by Convex as an unawaited operation.
 */
function startRequest(spec: string, prompt: string): Request {
  const controller = new AbortController();
  const work = generateWith(spec, prompt, controller.signal);

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timedOut = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`${spec} timed out after ${REQUEST_TIMEOUT_MS}ms`));
      controller.abort();
    }, REQUEST_TIMEOUT_MS);
  });

  return {
    result: Promise.race([work, timedOut]).finally(() => clearTimeout(timer)),
    controller,
    done: work.then(
      () => undefined,
      () => undefined
    ),
  };
}
/**
 * Generates an answer with CHAT_MODEL. When a model fails, the next one in FALLBACK_MODELS
 * starts at once; when one is slow, the next also starts after HEDGE_AFTER_MS. The first
 * answer wins; requests that lose the race are aborted and given a moment to wind down, so none is
 * left running when the action returns.
 */
export async function generateChatAnswer(prompt: string): Promise<string> {
  const queue = [CHAT_MODEL, ...FALLBACK_MODELS.filter((m) => m !== CHAT_MODEL)];
  const requests: Request[] = [];

  try {
    return await race(queue, prompt, requests);
  } finally {
    for (const r of requests) r.controller.abort();
    await Promise.race([
      Promise.allSettled(requests.map((r) => r.done)),
      new Promise((resolve) => setTimeout(resolve, SETTLE_GRACE_MS)),
    ]);
  }
}

/** Starts models from queue one by one (on failure, or when one is slow) and resolves with the first answer. */
function race(queue: string[], prompt: string, requests: Request[]): Promise<string> {
  return new Promise<string>((resolve, reject) => {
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
      const request = startRequest(spec, prompt);
      requests.push(request);
      request.result.then(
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

// ---------------------------------------------------------------------------
// Tool calling, for deep search (convex/lib/deepAgent.ts)
// ---------------------------------------------------------------------------

/**
 * Models that run deep search, tried in order. Groq's OpenAI-compatible API supports tool
 * calls on these. No hedging here: a tool round is part of a conversation, so a second
 * request in parallel would only spend quota.
 */
export const DEEP_SEARCH_MODELS: string[] = ['groq:openai/gpt-oss-20b', 'groq:openai/gpt-oss-120b'];

export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

export type ToolChatMessage =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string; tool_calls?: ToolCall[] }
  | { role: 'tool'; tool_call_id: string; content: string };

export interface ToolSpec {
  type: 'function';
  function: { name: string; description: string; parameters: Record<string, unknown> };
}

export interface ToolChatResult {
  content: string;
  toolCalls: ToolCall[];
  usage: { inputTokens: number; outputTokens: number };
  model: string;
}

async function groqToolChat(
  model: string,
  messages: ToolChatMessage[],
  tools: ToolSpec[],
  allowTools: boolean,
  signal: AbortSignal
): Promise<Omit<ToolChatResult, 'model'>> {
  const apiKey = env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not set on the Convex deployment.');
  const reasoning = model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {};
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages,
      tools,
      tool_choice: allowTools ? 'auto' : 'none',
      temperature: TEMPERATURE,
      max_completion_tokens: MAX_OUTPUT_TOKENS,
      ...reasoning,
    }),
  });
  if (!res.ok) throw new Error(`groq:${model} ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const message = data.choices?.[0]?.message ?? {};
  const content: string = (message.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  const toolCalls: ToolCall[] = Array.isArray(message.tool_calls) ? message.tool_calls : [];
  return {
    content,
    toolCalls,
    usage: {
      inputTokens: Number(data.usage?.prompt_tokens) || 0,
      outputTokens: Number(data.usage?.completion_tokens) || 0,
    },
  };
}

/**
 * One round of a tool conversation. Tries DEEP_SEARCH_MODELS in order until one answers,
 * never past `deadline` (epoch ms). With allowTools false the model must reply in text.
 */
export async function chatWithTools(
  messages: ToolChatMessage[],
  tools: ToolSpec[],
  options: { allowTools: boolean; deadline: number }
): Promise<ToolChatResult> {
  const errors: string[] = [];
  for (const spec of DEEP_SEARCH_MODELS) {
    const left = options.deadline - Date.now();
    if (left < 300) break;
    const { model } = parseModel(spec);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(REQUEST_TIMEOUT_MS, left));
    try {
      const out = await groqToolChat(model, messages, tools, options.allowTools, controller.signal);
      if (!out.content && out.toolCalls.length === 0) throw new Error(`${spec} returned an empty reply.`);
      return { ...out, model: spec };
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`Deep search generation failed: ${errors.join(' | ') || 'out of time'}`);
}
