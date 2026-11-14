import { MorphCopyButton } from '@/components/ui/morph-copy-button';

interface CodeBlockProps {
  code: string;
  language?: string;
  fileName?: string;
}

export function CodeBlock({ code, language = 'bash', fileName }: CodeBlockProps) {
  return (
    <div className="rounded-xl bg-zinc-950 text-zinc-200 dark:bg-black overflow-hidden font-mono text-xs my-3 border border-zinc-800 shadow-sm">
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
        <MorphCopyButton
          textToCopy={code}
          variant="terminal"
          size="xs"
          className="absolute top-2.5 right-2.5"
        />
      </div>
    </div>
  );
}

