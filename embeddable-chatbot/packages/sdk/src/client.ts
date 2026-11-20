import type { BotConfig, ChatResult, ChatTurn, StreamEvent, TokenSource } from './types';

export interface ClientOptions {
  /**
   * A publishable key (pk_...) in the browser, or a secret key (sk_...) on your own server.
   * Secret keys are refused when the SDK runs in a browser.
   */
  apiKey: string;
  /** Origin of your Docket deployment, e.g. "https://docket.example.com". */
  apiBase: string;
  /** Host-signed end-user identity token (see the docs). Enables per-user limits. */
  identityToken?: TokenSource;
  /** Groups messages from one conversation for rate limiting. Generated when omitted. */
  sessionId?: string;
  /** Custom fetch, e.g. for tests or older runtimes. */
  fetch?: typeof fetch;
}

export interface ChatOptions {
  /** Earlier turns, oldest first. The server keeps only the most recent ones. */
  history?: ChatTurn[];
  signal?: AbortSignal;
  /** Called with each chunk of reply text as it arrives. */
  onDelta?: (text: string) => void;
}

/** Sent with each message. The server trims history further; this only bounds the payload. */
export const MAX_HISTORY_SENT = 20;
export const MAX_MESSAGE_CHARS = 2_000;

export class DocketError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status?: number,
    /** Seconds until a rate-limited request may be retried. */
    readonly retryAfterSeconds?: number
  ) {
    super(message);
    this.name = 'DocketError';
  }
}

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

export function randomId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function normalizeBase(apiBase: string): string {
  let url: URL;
  try {
    url = new URL(apiBase);
  } catch {
    throw new DocketError(`apiBase "${apiBase}" is not a valid URL.`, 'CONFIG');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new DocketError('apiBase must be an http(s) URL.', 'CONFIG');
  }
  return url.origin;
}

async function resolveToken(source: TokenSource): Promise<string | undefined> {
  const value = typeof source === 'function' ? await source() : source;
  return value || undefined;
}

async function errorFrom(res: Response): Promise<DocketError> {
  const data = (await res.json().catch(() => null)) as
    | { error?: string; code?: string; retryAfterSeconds?: number }
    | null;
  const retryHeader = Number(res.headers.get('retry-after'));
  const retryAfter = data?.retryAfterSeconds ?? (Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : undefined);
  return new DocketError(
    data?.error || `Request failed (${res.status}).`,
    data?.code || (res.status === 429 ? 'RATE_LIMITED' : 'HTTP_ERROR'),
    res.status,
    retryAfter
  );
}

/** Parses an SSE body into events. Tolerates frames split across network chunks. */
async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<{ event: string; data: string }> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      let sep: number;
      while ((sep = buffer.indexOf('\n\n')) !== -1) {
        const raw = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        let event = 'message';
        const data: string[] = [];
        for (const line of raw.split('\n')) {
          if (line.startsWith('event:')) event = line.slice(6).trim();
          else if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''));
        }
        if (data.length) yield { event, data: data.join('\n') };
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Headless Docket client: no DOM, works in browsers, Node 18+, Deno and edge runtimes.
 * Build your own UI on `stream()` or `chat()`.
 */
export class DocketClient {
  readonly apiBase: string;
  readonly sessionId: string;
  private readonly apiKey: string;
  private identityToken: TokenSource;
  private readonly fetchImpl: typeof fetch;

  constructor(options: ClientOptions) {
    if (!options?.apiKey) throw new DocketError('apiKey is required.', 'CONFIG');
    if (options.apiKey.startsWith('sk_') && isBrowser()) {
      throw new DocketError(
        'Secret keys (sk_) must never be used in the browser. Use a publishable (pk_) key, or call Docket from your server.',
        'SECRET_KEY_IN_BROWSER'
      );
    }
    this.apiKey = options.apiKey;
    this.apiBase = normalizeBase(options.apiBase);
    this.sessionId = options.sessionId || randomId();
    this.identityToken = options.identityToken;
    const f = options.fetch ?? globalThis.fetch;
    if (!f) throw new DocketError('No fetch implementation available. Pass `fetch` in the options.', 'CONFIG');
    this.fetchImpl = f.bind(globalThis);
  }

  setIdentityToken(token: TokenSource): void {
    this.identityToken = token;
  }

  /** Branding for the bot behind a publishable key. */
  async getConfig(signal?: AbortSignal): Promise<BotConfig> {
    const qs = new URLSearchParams({ key: this.apiKey });
    const res = await this.fetchImpl(`${this.apiBase}/api/widget-config?${qs}`, { signal });
    if (!res.ok) throw await errorFrom(res);
    const data = (await res.json()) as { success?: boolean; error?: string; config?: Partial<BotConfig> };
    if (!data?.success || !data.config) throw new DocketError(data?.error || 'Invalid config response.', 'BAD_RESPONSE');
    const c = data.config;
    return {
      botName: c.botName || 'Assistant',
      welcomeMessage: c.welcomeMessage || 'Hi! How can I help?',
      accentColor: c.accentColor || '#10b981',
      position: c.position === 'bottom-left' ? 'bottom-left' : 'bottom-right',
      quickPrompts: Array.isArray(c.quickPrompts) ? c.quickPrompts.filter((p) => typeof p === 'string') : [],
    };
  }

  /** Sends a message and yields `meta`, then `delta` chunks, then `done` with citations. */
  async *stream(message: string, options: ChatOptions = {}): AsyncGenerator<StreamEvent> {
    const text = message.trim();
    if (!text) throw new DocketError('Message is empty.', 'BAD_REQUEST');
    if (text.length > MAX_MESSAGE_CHARS) {
      throw new DocketError(`Messages are limited to ${MAX_MESSAGE_CHARS} characters.`, 'MESSAGE_TOO_LONG');
    }

    const history = (options.history ?? [])
      .filter((t) => (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string' && t.content)
      .slice(-MAX_HISTORY_SENT)
      .map((t) => ({ role: t.role, content: t.content }));

    const res = await this.fetchImpl(`${this.apiBase}/api/v1/chat`, {
      method: 'POST',
      signal: options.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        message: text,
        history,
        sessionId: this.sessionId,
        identityToken: await resolveToken(this.identityToken),
      }),
    });
    if (!res.ok) throw await errorFrom(res);
    if (!res.body) throw new DocketError('The response has no body.', 'BAD_RESPONSE');

    let finished = false;
    for await (const { event, data } of readEvents(res.body)) {
      let payload: Record<string, unknown>;
      try {
        payload = JSON.parse(data);
      } catch {
        continue;
      }
      if (event === 'meta') {
        yield {
          type: 'meta',
          verified: !!payload.verified,
          score: Number(payload.score) || 0,
          blockedByGuardrail: !!payload.blockedByGuardrail,
        };
      } else if (event === 'delta' && typeof payload.text === 'string') {
        options.onDelta?.(payload.text);
        yield { type: 'delta', text: payload.text };
      } else if (event === 'done') {
        finished = true;
        yield {
          type: 'done',
          reply: String(payload.reply ?? ''),
          verified: !!payload.verified,
          score: Number(payload.score) || 0,
          citations: Array.isArray(payload.citations) ? (payload.citations as ChatResult['citations']) : [],
          latencyMs: Number(payload.latencyMs) || 0,
          blockedByGuardrail: !!payload.blockedByGuardrail,
          remainingBalanceUSD:
            typeof payload.remainingBalanceUSD === 'number' ? payload.remainingBalanceUSD : undefined,
        };
      } else if (event === 'error') {
        throw new DocketError(String(payload.error || 'Stream failed.'), String(payload.code || 'STREAM_FAILED'));
      }
    }
    if (!finished && !options.signal?.aborted) {
      throw new DocketError('The connection closed before the reply finished.', 'STREAM_INTERRUPTED');
    }
  }

  /** Sends a message and resolves with the full reply. `onDelta` still receives chunks. */
  async chat(message: string, options: ChatOptions = {}): Promise<ChatResult> {
    for await (const ev of this.stream(message, options)) {
      if (ev.type === 'done') {
        const { type: _type, ...result } = ev;
        return result;
      }
    }
    throw new DocketError('Request was aborted.', 'ABORTED');
  }
}

export function createClient(options: ClientOptions): DocketClient {
  return new DocketClient(options);
}
