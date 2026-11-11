import { useState, useRef, useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Send, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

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

  const [botName, setBotName] = useState<string>('Support Assistant');
  const [quickPrompts, setQuickPrompts] = useState<string[]>([
    'What is your refund policy?',
    'What are your pricing plans?',
    'How is data encrypted?',
  ]);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hello! How can I help you today? I answer questions using verified documentation with exact line references.',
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
    <div className="flex flex-col h-screen max-h-screen bg-background text-foreground font-sans text-xs">
      {/* Minimal Header */}
      <div className="px-4 py-3 border-b border-border bg-background flex items-center justify-between">
        <div>
          <div className="font-medium text-foreground">{botName}</div>
          <div className="text-[10px] text-muted-foreground font-mono">
            {workspaceSlug}
          </div>
        </div>
        <div className="text-[11px] text-muted-foreground font-mono">
          VFS Grounded
        </div>
      </div>

      {/* Messages Viewport */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3 pr-2">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                m.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`p-3 rounded-lg max-w-[85%] leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-foreground text-background font-normal'
                    : 'bg-muted/50 border border-border text-foreground'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.content}</div>

                {m.role === 'assistant' && m.verified && m.citations && m.citations.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-border flex flex-wrap gap-1 font-mono text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1 text-foreground">
                      <Check className="w-3 h-3" />
                      Verified:
                    </span>
                    {m.citations.map((c, i) => (
                      <span key={i} className="bg-muted px-1.5 py-0.5 rounded text-foreground">
                        {c.file}#L{c.startLine}-{c.endLine}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-muted-foreground text-xs font-mono p-2 rounded bg-muted/30 w-fit">
              <Loader2 className="w-3 h-3 animate-spin" />
              Verifying line citations against VFS...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Quick Prompts */}
      {quickPrompts.length > 0 && (
        <div className="px-3 py-1.5 border-t border-border bg-muted/10 flex items-center gap-1.5 overflow-x-auto text-[11px]">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              className="px-2 py-1 rounded bg-muted/60 hover:bg-muted text-foreground shrink-0 transition"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <div className="p-3 border-t border-border bg-background">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <Input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            className="flex-1 text-xs h-9 bg-background"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isLoading}
            className="h-9 w-9 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
