import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { MorphCopyButton } from '@/components/ui/morph-copy-button';
import { cn } from '@/lib/utils';

/**
 * A prompt the reader copies into their AI coding agent, which then sets Docket up in their
 * project. The whole prompt is always in the page (so it reads, selects and copies as a whole);
 * collapsed, it only shows its first lines.
 */
export function AgentPrompt({
  prompt,
  title = 'Set this up with your AI agent',
}: {
  prompt: string;
  title?: string;
}) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  return (
    <section
      aria-label={title}
      className="mt-6 overflow-hidden rounded-3xl border border-neutral-200 dark:border-neutral-800"
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <p className="text-[14px] font-medium text-neutral-900 dark:text-neutral-100">{title}</p>
          <p className="mt-0.5 text-[13px] leading-5 text-neutral-600 dark:text-neutral-400">
            Copy this prompt into Cursor, Claude Code, Kiro or any coding agent. <br /> It adds Docket to your project and
            checks that it works.
          </p>
        </div>
        <MorphCopyButton
          textToCopy={prompt}
          label="Copy prompt"
          copiedLabel="Copied"
          variant="outline"
          className="shrink-0 self-start"
        />
      </div>

      <div className="relative border-t border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900/50">
        <pre
          id={bodyId}
          className={cn(
            'whitespace-pre-wrap break-words px-5 py-4 font-mono text-[12.5px] leading-6 text-neutral-700 dark:text-neutral-300',
            !open && 'max-h-[9.75rem] overflow-hidden'
          )}
        >
          {prompt}
        </pre>
        {!open && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-10 h-14 bg-gradient-to-t from-neutral-50 to-transparent dark:from-neutral-900"
          />
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="flex h-10 w-full items-center justify-center gap-1.5 border-t border-neutral-200 text-[12px] font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-100"
        >
          {open ? 'Show less' : 'Show full prompt'}
          <ChevronDown
            className={cn('h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none', open && 'rotate-180')}
            strokeWidth={2}
            aria-hidden
          />
        </button>
      </div>
    </section>
  );
}
