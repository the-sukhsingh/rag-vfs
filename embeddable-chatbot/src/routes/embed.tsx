import { useState, useRef, useEffect, useCallback, type CSSProperties } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Send, Check, Copy, RotateCcw, Trash2, X, AlertTriangle } from 'lucide-react';

interface EmbedSearchParams {
  key?: string;
  workspaceId?: string;
  accent?: string;
  theme?: 'light' | 'dark' | 'auto';
  host?: string;
  title?: string;
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

export const Route = createFileRoute('/embed')({
  validateSearch: (search: Record<string, unknown>): EmbedSearchParams => ({
    key: str(search.key),
    workspaceId: str(search.workspaceId),
    accent: str(search.accent),
    theme: search.theme === 'light' || search.theme === 'dark' ? search.theme : 'auto',
    host: str(search.host),
    title: str(search.title),
  }),
  component: EmbedChatPage,
});

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  verified?: boolean;
  score?: number;
  citations?: Array<{ file: string; startLine: number; endLine: number; verified: boolean }>;
  error?: boolean;
  retryQuery?: string;
}

interface WidgetConfig {
  botName: string;
  welcomeMessage: string;
  accentColor: string;
  quickPrompts: string[];
}

const DEFAULT_ACCENT = '#10b981';
const MAX_STORED = 50;

function safeColor(value: string | undefined, fallback: string) {
  return value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? value : fallback;
}

/** Picks black or white text for readable contrast on the accent color. */
function contrastText(hex: string) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#111111' : '#ffffff';
}

function storageKeyFor(key: string) {
  return `docket-chat:${key}`;
}

/**
 * Origin of the page embedding this iframe. The browser-supplied referrer wins
 * over the `host` query param so a page cannot claim another site's origin.
 */
function embeddingOrigin(hostParam: string | undefined): string | undefined {
  try {
    if (document.referrer) {
      const ref = new URL(document.referrer).origin;
      if (ref !== window.location.origin) return ref;
    }
  } catch {}
  return hostParam;
}

function loadHistory(key: string): ChatMessage[] | null {
  try {
    const raw = localStorage.getItem(storageKeyFor(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function saveHistory(key: string, messages: ChatMessage[]) {
  try {
    const clean = messages.filter((m) => !m.error).slice(-MAX_STORED);
    localStorage.setItem(storageKeyFor(key), JSON.stringify(clean));
  } catch {}
}

/** Turns sent with each question; the server applies the real limits. */
const MAX_SENT_TURNS = 10;
const MAX_SENT_CHARS = 1_000;

/**
 * Earlier turns to send with a question: no error bubbles, no welcome message, and not the
 * question being retried (it's sent as `message`).
 */
function recentHistory(messages: ChatMessage[], retryQuery?: string) {
  const turns = messages.filter((m) => !m.error);
  if (retryQuery && turns.at(-1)?.role === 'user' && turns.at(-1)?.content === retryQuery) turns.pop();
  const firstUser = turns.findIndex((m) => m.role === 'user');
  if (firstUser === -1) return [];
  return turns
    .slice(firstUser)
    .slice(-MAX_SENT_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_SENT_CHARS) }));
}

function EmbedChatPage() {
  const search = Route.useSearch();
  const key = search.key || search.workspaceId;

  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [dark, setDark] = useState(search.theme === 'dark');
  const accent = safeColor(search.accent, safeColor(config?.accentColor, DEFAULT_ACCENT));

  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const configRef = useRef<WidgetConfig | null>(null);
  configRef.current = config;

  const welcome = useCallback(
    (cfg: WidgetConfig): ChatMessage[] => [
      { role: 'assistant', content: cfg.welcomeMessage, verified: true, score: 100 },
    ],
    []
  );

  // Theme: "auto" follows the visitor's system preference.
  useEffect(() => {
    if (search.theme !== 'auto') {
      setDark(search.theme === 'dark');
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [search.theme]);

  // Load branding and stored history.
  useEffect(() => {
    if (!key) {
      setFatal('This chat widget is missing its key. Add data-key="pk_live_..." to the script tag.');
      return;
    }
    let cancelled = false;
    const qs = new URLSearchParams({ key });
    const host = embeddingOrigin(search.host);
    if (host) qs.set('host', host);
    fetch(`/api/widget-config?${qs.toString()}`)
      .then(async (res) => ({ res, data: await res.json().catch(() => null) }))
      .then(({ res, data }) => {
        if (cancelled) return;
        if (!res.ok || !data?.success) {
          setFatal(data?.error || 'This chat widget is not available. Check the key and allowed domains.');
          return;
        }
        const c = data.config;
        const cfg: WidgetConfig = {
          botName: c.botName || 'Assistant',
          welcomeMessage: c.welcomeMessage || 'Hello! How can I help you?',
          accentColor: c.accentColor,
          quickPrompts: Array.isArray(c.quickPrompts) ? c.quickPrompts : [],
        };
        setConfig(cfg);
        setMessages(loadHistory(key) ?? welcome(cfg));
      })
      .catch(() => {
        if (!cancelled) setFatal('Could not reach the chat service. Please try again later.');
      });
    return () => {
      cancelled = true;
    };
  }, [key, search.host, welcome]);

  // Persist the conversation.
  useEffect(() => {
    if (key && config && messages.length > 0) saveHistory(key, messages);
  }, [key, config, messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading]);

  const clearChat = useCallback(() => {
    if (!key) return;
    try {
      localStorage.removeItem(storageKeyFor(key));
    } catch {}
    setInput('');
    setIsLoading(false);
    if (configRef.current) setMessages(welcome(configRef.current));
  }, [key, welcome]);

  const postToParent = useCallback(
    (type: string) => {
      if (window.parent === window) return;
      window.parent.postMessage({ source: 'docket-embed', type }, embeddingOrigin(search.host) || '*');
    },
    [search.host]
  );

  // Commands from the host page (loader script).
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== window.parent) return;
      const d = e.data;
      if (!d || d.source !== 'docket-widget') return;
      if (d.type === 'clear') clearChat();
      if (d.type === 'opened') textareaRef.current?.focus();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [clearChat]);

  const resizeTextarea = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  const send = async (text: string, opts?: { retry?: boolean }) => {
    const query = text.trim();
    if (!query || isLoading || !key) return;

    setMessages((prev) => {
      const base = opts?.retry ? prev.filter((m) => !m.error) : prev;
      return [...base, ...(opts?.retry ? [] : [{ role: 'user', content: query } as ChatMessage])];
    });
    if (!opts?.retry) {
      setInput('');
      requestAnimationFrame(resizeTextarea);
    }
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: key,
          message: query,
          hostOrigin: embeddingOrigin(search.host),
          history: recentHistory(messages, opts?.retry ? query : undefined),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          verified: data.verified,
          score: data.score,
          citations: data.citations,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Something went wrong: ${err?.message || 'network error'}`,
          error: true,
          retryQuery: query,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const copy = async (idx: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((c) => (c === idx ? null : c)), 1500);
    } catch {}
  };

  const themeClass = dark ? 'dark' : 'light';
  const accentFg = contrastText(accent);
  const hasUserMessages = messages.some((m) => m.role === 'user');

  if (fatal) {
    return (
      <div className={`${themeClass} h-screen`}>
        <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-background text-foreground text-sm">
          <AlertTriangle className="w-8 h-8 text-muted-foreground" aria-hidden />
          <div className="font-medium">Chat unavailable</div>
          <p className="text-muted-foreground max-w-[280px]">{fatal}</p>
          <button
            type="button"
            onClick={() => postToParent('close')}
            className="mt-1 px-3 py-1.5 rounded-md border border-border text-xs hover:bg-muted"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${themeClass} h-screen`}>
      <div className="flex flex-col h-full bg-background text-foreground font-sans text-[13px]">
        {/* Header */}
        <div
          className="px-4 py-3 flex items-center justify-between gap-2 shrink-0"
          style={{ backgroundColor: accent, color: accentFg }}
        >
          <div className="min-w-0">
            <div className="font-semibold truncate">{config?.botName || search.title || 'Assistant'}</div>
            <div className="text-[11px] opacity-80">Answers cite verified documentation</div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={clearChat}
              disabled={!config || (!hasUserMessages && messages.length <= 1)}
              title="Clear chat"
              aria-label="Clear chat"
              className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-black/15 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => postToParent('close')}
              title="Close"
              aria-label="Close chat"
              className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-black/15"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3" role="log" aria-live="polite">
          {!config && (
            <div className="space-y-2" aria-label="Loading">
              <div className="h-10 w-2/3 rounded-lg bg-muted animate-pulse" />
              <div className="h-10 w-1/2 rounded-lg bg-muted animate-pulse" />
            </div>
          )}

          {messages.map((m, idx) => (
            <div key={idx} className={`group flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`px-3 py-2 rounded-2xl max-w-[88%] leading-relaxed ${
                  m.role === 'user'
                    ? 'rounded-br-sm'
                    : m.error
                      ? 'rounded-bl-sm border border-destructive/40 bg-destructive/10 text-foreground'
                      : 'rounded-bl-sm bg-muted text-foreground'
                }`}
                style={m.role === 'user' ? { backgroundColor: accent, color: accentFg } : undefined}
              >
                <div className="whitespace-pre-wrap break-words">{m.content}</div>

                {m.role === 'assistant' && m.verified && m.citations && m.citations.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-border/60 flex flex-wrap gap-1 font-mono text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1 text-foreground">
                      <Check className="w-3 h-3" />
                      Verified:
                    </span>
                    {m.citations.map((c, i) => (
                      <span key={i} className="bg-background/70 px-1.5 py-0.5 rounded text-foreground">
                        {c.file}#L{c.startLine}-{c.endLine}
                      </span>
                    ))}
                  </div>
                )}

                {m.error && m.retryQuery && (
                  <button
                    type="button"
                    onClick={() => send(m.retryQuery!, { retry: true })}
                    disabled={isLoading}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium underline underline-offset-2 disabled:opacity-50"
                  >
                    <RotateCcw className="w-3 h-3" /> Retry
                  </button>
                )}
              </div>

              {m.role === 'assistant' && !m.error && idx > 0 && (
                <button
                  type="button"
                  onClick={() => copy(idx, m.content)}
                  aria-label="Copy reply"
                  className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground opacity-60 group-hover:opacity-100 focus:opacity-100"
                >
                  {copiedIdx === idx ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedIdx === idx ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-1 px-3 py-3 rounded-2xl rounded-bl-sm bg-muted w-fit" aria-label="Assistant is typing">
              {[0, 150, 300].map((d) => (
                <span
                  key={d}
                  className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce"
                  style={{ animationDelay: `${d}ms` }}
                />
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick prompts */}
        {config && !hasUserMessages && config.quickPrompts.length > 0 && (
          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {config.quickPrompts.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => send(p)}
                disabled={isLoading}
                className="px-2.5 py-1 rounded-full border border-border bg-background hover:bg-muted text-xs text-left"
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="p-3 border-t border-border flex items-end gap-2 shrink-0"
        >
          <textarea
            ref={textareaRef}
            value={input}
            rows={1}
            disabled={!config}
            onChange={(e) => {
              setInput(e.target.value);
              resizeTextarea();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder="Ask a question..."
            aria-label="Message"
            className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-[13px] leading-snug outline-none focus-visible:ring-2 focus-visible:ring-offset-0 max-h-[120px]"
            style={{ '--tw-ring-color': accent } as CSSProperties}
          />
          <button
            type="submit"
            disabled={!config || !input.trim() || isLoading}
            aria-label="Send message"
            className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-lg disabled:opacity-40 transition-transform active:scale-95"
            style={{ backgroundColor: accent, color: accentFg }}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
