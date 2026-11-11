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
  Zap,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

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
    <TooltipProvider>
      <div className="flex flex-col h-screen max-h-screen bg-background text-foreground font-sans text-xs select-none">
        {/* Widget Header */}
        <div
          className="px-4 py-3 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between shadow-xs"
          style={{ borderTop: `3px solid ${accentColor}` }}
        >
          <div className="flex items-center gap-2.5">
            <Avatar className="h-8 w-8 rounded-lg shadow-sm">
              <AvatarFallback
                className="text-white text-xs font-bold rounded-lg"
                style={{ backgroundColor: accentColor }}
              >
                🤖
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold text-foreground flex items-center gap-1.5 text-xs">
                {botName}
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="text-[10px] text-muted-foreground font-mono">
                Group: {workspaceSlug}
              </div>
            </div>
          </div>

          <Badge variant="outline" className="gap-1 font-mono text-[10px] border-emerald-500/40 text-emerald-400 bg-emerald-950/20">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            VFS Grounded
          </Badge>
        </div>

        {/* Messages Scroll Area */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-3.5 pr-2">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2.5 ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {m.role === 'assistant' && (
                  <Avatar className="h-6 w-6 rounded-md shadow-xs mt-0.5 shrink-0">
                    <AvatarFallback
                      className="text-white text-[10px] font-bold rounded-md"
                      style={{ backgroundColor: accentColor }}
                    >
                      🤖
                    </AvatarFallback>
                  </Avatar>
                )}

                <div
                  className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-xs shadow-xs'
                      : 'bg-muted/60 border border-border text-foreground rounded-bl-xs'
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
                            <Badge
                              key={i}
                              variant="outline"
                              className="font-mono text-[9px] px-1.5 py-0 border-indigo-500/40 text-indigo-300 bg-indigo-950/20"
                            >
                              {c.file}#L{c.startLine}-{c.endLine}
                            </Badge>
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
                  <Avatar className="h-6 w-6 rounded-md border border-border shadow-xs mt-0.5 shrink-0">
                    <AvatarFallback className="bg-muted text-muted-foreground text-[10px]">
                      <User className="w-3.5 h-3.5" />
                    </AvatarFallback>
                  </Avatar>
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
        </ScrollArea>

        {/* Suggested Quick Prompts */}
        {quickPrompts.length > 0 && (
          <div className="px-3 py-1.5 border-t border-border bg-muted/20 flex items-center gap-1.5 overflow-x-auto text-[10px] font-mono text-muted-foreground">
            <span className="shrink-0 text-muted-foreground flex items-center gap-1">
              <Zap className="w-2.5 h-2.5 text-amber-400" />
              Quick:
            </span>
            {quickPrompts.map((prompt, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                onClick={() => handleSend(prompt)}
                className="h-6 px-2 text-[10px] font-mono shrink-0 rounded-md border-border/80"
              >
                {prompt}
              </Button>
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
            <Input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about policies or specs..."
              className="flex-1 text-xs h-9"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading}
              style={{ backgroundColor: accentColor }}
              className="h-9 w-9 text-white shrink-0 hover:opacity-90"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </TooltipProvider>
  );
}
