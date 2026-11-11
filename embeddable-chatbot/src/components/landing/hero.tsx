import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Terminal, Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const snippet = `<script src="https://rag-vfs-bot.kiroween.dev/widget.js" data-workspace-id="acme-saas"></script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="space-y-6 py-6 sm:py-10">
      <div className="space-y-3 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
          Zero-hallucination customer support bot, embedded in seconds.
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          Documents are mounted into an in-memory virtual file system on the spot. Every response verifies line numbers with sandbox tools before answering your users.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Link to="/knowledge">
          <Button className="h-9 px-4 text-xs font-medium gap-1.5">
            Open Knowledge Studio
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
        <Link to="/docs">
          <Button variant="outline" className="h-9 px-4 text-xs font-medium">
            Read Integration Docs
          </Button>
        </Link>
      </div>

      {/* Minimalist 1-Line Embed Strip */}
      <div className="pt-4">
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/40 text-xs font-mono">
          <div className="flex items-center gap-2 overflow-x-auto pr-2">
            <span className="text-muted-foreground select-none">$</span>
            <span className="text-foreground truncate">{snippet}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 px-2 text-xs shrink-0 gap-1.5"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-foreground" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Minimalist Live Interactive Demo Frame */}
      <div className="pt-2">
        <div className="text-xs font-medium text-foreground mb-2 flex items-center justify-between">
          <span>Interactive Preview</span>
          <span className="text-muted-foreground font-mono text-[11px]">acme-saas workspace</span>
        </div>
        <Card className="border-0 shadow-none bg-muted/20 overflow-hidden rounded-lg">
          <CardContent className="p-0">
            <div className="w-full h-[460px] bg-background rounded-lg overflow-hidden border border-border">
              <iframe
                src="/embed?workspaceId=acme-saas"
                className="w-full h-full border-0"
                title="Interactive Chatbot Preview"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

