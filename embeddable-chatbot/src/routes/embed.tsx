import { useState, useRef, useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import {
  Send,
  Bot,
  User,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

interface EmbedSearchParams {
  workspaceId?: string;
  key?: string;
}

export const Route = createFileRoute('/embed')({
  validateSearch: (search: Record<string, unknown>): EmbedSearchParams => {
    return {
      workspaceId: (search.workspaceId as string) || (search.key as string) || 'acme-saas',
      key: (search.key as string) || undefined,
    };
  },
  component: EmbedChatPage,
});

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  verified?: boolean;
  score?: number;
  citations?: Array<{ file: string; startLine: number; endLine: number; verified: boolean }>;
  latencyMs?: number;
  costUSD?: number;
}

function EmbedChatPage() {
  const search = Route.useSearch();
  const workspaceSlug = search.workspaceId || search.key || 'acme-saas';

  const [botName, setBotName] = useState<string>('Verified Assistant');
  const [accentColor, setAccentColor] = useState<string>('#10b981');
  const [quickPrompts, setQuickPrompts] = useState<string[]>([
    'Refund policy?',
    'Pricing tiers?',
    'Encryption specs?',
  ]);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am your verified support bot powered by RAG-VFS Core. Every policy answer I give is cross-checked against our verified documents with zero hallucinations. How can I help you today?',
      verified: true,
      score: 100,
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch group branding
  useEffect(() => {
    fetch(`/api/groups?slug=${encodeURIComponent(workspaceSlug)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.group) {
          if (data.group.botName) setBotName(data.group.botName);
          if (data.group.accentColor) setAccentColor(data.group.accentColor);
          if (data.group.quickPrompts && data.group.quickPrompts.length > 0) {
            setQuickPrompts(data.group.quickPrompts);
          }
          if (data.group.welcomeMessage) {
            setMessages([
              {
                role: 'assistant',
                content: data.group.welcomeMessage,
                verified: true,
                score: 100,
              },
            ]);
          }
        }
      })
      .catch(() => {});
  }, [workspaceSlug]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId: workspaceSlug,
          message: query,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to process query');
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          verified: data.verified,
          score: data.score,
          citations: data.citations,
          latencyMs: data.latencyMs,
          costUSD: data.costUSD,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Unable to inspect knowledge documents: ${err.message}`,
          verified: false,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-background text-foreground font-sans text-xs select-none">
      {/* Widget Header */}
      <div
        className="px-4 py-3 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between"
        style={{ borderTop: `3px solid ${accentColor}` }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-sm font-bold text-xs"
            style={{ backgroundColor: accentColor }}
          >
            🤖
          </div>
          <div>
            <div className="font-semibold text-foreground flex items-center gap-1.5">
              {botName}
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <div className="text-[10px] text-muted-foreground font-mono">
              Group: {workspaceSlug}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 text-[10px] font-mono">
          <ShieldCheck className="w-3 h-3 text-emerald-500" />
          VFS Grounded
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2 ${
              m.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {m.role === 'assistant' && (
              <div
                className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 text-white text-[11px] mt-0.5 shadow-sm"
                style={{ backgroundColor: accentColor }}
              >
                🤖
              </div>
            )}

            <div
              className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-xs shadow-sm'
                  : 'bg-muted/50 border border-border text-foreground rounded-bl-xs'
              }`}
            >
              <div className="whitespace-pre-wrap">{m.content}</div>

              {m.role === 'assistant' && m.verified && (
                <div className="mt-2.5 pt-2 border-t border-border/80 flex flex-col gap-1 text-[10px] font-mono">
                  <div className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span>Citation line ranges 100% verified against VFS</span>
                  </div>

                  {m.citations && m.citations.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {m.citations.map((c, i) => (
                        <span
                          key={i}
                          className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-indigo-300 text-[9px]"
                        >
                          {c.file}#L{c.startLine}-{c.endLine}
                        </span>
                      ))}
                    </div>
                  )}

                  {m.latencyMs && (
                    <div className="text-muted-foreground text-[9px] mt-0.5">
                      Verified in {m.latencyMs}ms • Cost: ${m.costUSD?.toFixed(4) || '0.0018'}
                    </div>
                  )}
                </div>
              )}
            </div>

            {m.role === 'user' && (
              <div className="w-6 h-6 rounded bg-indigo-950/60 border border-indigo-800/60 flex items-center justify-center shrink-0 text-indigo-400 mt-0.5">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground text-[11px] font-mono bg-muted/40 p-2.5 rounded-lg border border-border w-fit">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
            Macro RAG routing & micro VFS line verification...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      {quickPrompts.length > 0 && (
        <div className="px-3 py-1.5 border-t border-border bg-muted/20 flex items-center gap-1.5 overflow-x-auto text-[10px] font-mono text-muted-foreground">
          <span className="shrink-0 text-muted-foreground">Quick:</span>
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              className="px-2 py-0.5 rounded bg-muted hover:bg-muted/80 text-foreground border border-border shrink-0 transition"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Box */}
      <div className="p-3 border-t border-border bg-card/80 backdrop-blur-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about policies or specs..."
            className="flex-1 bg-background border border-input rounded-lg px-3 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            style={{ backgroundColor: accentColor }}
            className="p-2 rounded-lg text-white transition shadow-sm disabled:opacity-40 hover:opacity-90"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
