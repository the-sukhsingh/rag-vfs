import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CodeBlockProps {
  code: string;
  language?: string;
  fileName?: string;
}

export function CodeBlock({ code, language = 'bash', fileName }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg bg-zinc-950 text-zinc-200 dark:bg-black overflow-hidden font-mono text-xs my-3 border border-zinc-800">
      {fileName && (
        <div className="px-3.5 py-1.5 border-b border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400 bg-zinc-900/50">
          <span>{fileName}</span>
          <span>{language}</span>
        </div>
      )}
      <div className="relative">
        <pre className="p-4 overflow-x-auto leading-relaxed">
          <code>{code}</code>
        </pre>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="absolute top-2.5 right-2.5 h-6 px-2 text-[11px] text-zinc-400 hover:text-white hover:bg-zinc-800"
        >
          {copied ? (
            <span className="flex items-center gap-1 text-emerald-400">
              <Check className="w-3 h-3" />
              Copied
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Copy className="w-3 h-3" />
              Copy
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}

