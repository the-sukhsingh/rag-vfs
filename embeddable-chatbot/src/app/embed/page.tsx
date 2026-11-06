'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Send, Bot, User, CheckCircle2, ShieldCheck, Sparkles, Loader2 } from 'lucide-react';

function EmbedChatContent() {
  const searchParams = useSearchParams();
  const workspaceId = searchParams.get('workspaceId') || 'acme-saas';

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; verified?: boolean }>>([
    {
      role: 'assistant',
      content: 'Hello! I am your verified support bot powered by RAG-VFS Core. Every policy answer I give is cross-checked against our verified documents with zero hallucinations. How can I help you?',
      verified: true,
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg = { role: 'user' as const, content: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          message: query,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          verified: data.verified,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, an error occurred while inspecting knowledge documents: ${err.message}`,
          verified: false,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-[#090a0f] text-zinc-100 font-sans text-xs select-none">
      {/* Widget Header */}
      <div className="px-4 py-3 border-b border-zinc-800 bg-[#0e1017] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-zinc-100 flex items-center gap-1.5">
              Verified Assistant
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </div>
            <div className="text-[10px] text-zinc-400 font-mono">
              Workspace: {workspaceId}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 text-[10px] font-mono">
          <ShieldCheck className="w-3 h-3" />
          VFS Verified
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'assistant' && (
              <div className="w-6 h-6 rounded bg-emerald-950 border border-emerald-800/60 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}

            <div
              className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-xs'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-bl-xs'
              }`}
            >
              <div className="whitespace-pre-wrap">{m.content}</div>

              {m.role === 'assistant' && m.verified && (
                <div className="mt-2 pt-2 border-t border-zinc-800/60 flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                  <CheckCircle2 className="w-3 h-3" />
                  Citation line ranges 100% verified against VFS
                </div>
              )}
            </div>

            {m.role === 'user' && (
              <div className="w-6 h-6 rounded bg-indigo-950 border border-indigo-800/60 flex items-center justify-center shrink-0 text-indigo-400 mt-0.5">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-zinc-400 text-[11px] font-mono bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800/60 w-fit">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
            Macro RAG routing & micro VFS line verification...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-3 py-1.5 border-t border-zinc-800/40 bg-zinc-950/40 flex items-center gap-1.5 overflow-x-auto text-[10px] font-mono text-zinc-400">
        <span className="shrink-0 text-zinc-500">Quick:</span>
        <button
          onClick={() => handleSend('What is your refund policy?')}
          className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 shrink-0 transition"
        >
          Refund policy?
        </button>
        <button
          onClick={() => handleSend('What are the pricing tiers?')}
          className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 shrink-0 transition"
        >
          Pricing tiers?
        </button>
        <button
          onClick={() => handleSend('How is data encrypted?')}
          className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 shrink-0 transition"
        >
          Encryption specs?
        </button>
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-zinc-800 bg-[#0c0d14]">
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
            className="flex-1 bg-zinc-900/90 border border-zinc-700/80 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white transition shadow-md shadow-emerald-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default function EmbedChatPage() {
  return (
    <Suspense fallback={<div className="p-4 text-xs text-zinc-500 font-mono">Loading widget...</div>}>
      <EmbedChatContent />
    </Suspense>
  );
}

