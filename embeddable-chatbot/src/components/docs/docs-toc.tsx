import React from 'react';
import { Link } from '@tanstack/react-router';
import { motion, useReducedMotion } from 'motion/react';
import { FileEdit, ArrowUpRight } from 'lucide-react';
import { MorphCopyButton } from '@/components/ui/morph-copy-button';

export interface TocHeading {
  id: string;
  title: string;
  level?: number;
}

interface DocsTocProps {
  headings: TocHeading[];
  activeHeadingId?: string;
  onSelectHeading: (id: string) => void;
  className?: string;
}

export function DocsToc({
  headings,
  activeHeadingId,
  onSelectHeading,
  className = '',
}: DocsTocProps) {
  const reduceMotion = useReducedMotion();
  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://docket.ai/docs';

  return (
    <aside
      className={`w-56 shrink-0 hidden xl:flex flex-col py-6 pl-2 font-sans text-[13px] ${className}`}
    >
      <p className="mb-3 text-[13px] font-medium text-neutral-900 dark:text-neutral-100">On this page</p>

      {/* Rail with a sliding marker for the heading in view */}
      <nav className="relative border-l border-neutral-100 dark:border-neutral-900" aria-label="On this page">
        {headings.map((h) => {
          const isActive = activeHeadingId === h.id;
          return (
            <button
              key={h.id}
              onClick={() => onSelectHeading(h.id)}
              aria-current={isActive ? 'location' : undefined}
              className={`relative block w-full py-1.5 text-left truncate transition-colors cursor-pointer focus-visible:outline-none focus-visible:text-neutral-900 dark:focus-visible:text-neutral-50 ${
                h.level === 3 ? 'pl-7 text-[12px]' : 'pl-4'
              } ${
                isActive
                  ? 'text-neutral-900 dark:text-neutral-50 font-medium'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="docs-toc-marker"
                  className="absolute -left-px top-1 bottom-1 w-0.5 rounded-full bg-[#d95a2b]"
                  transition={
                    reduceMotion ? { duration: 0 } : { type: 'spring', mass: 1, stiffness: 420, damping: 32 }
                  }
                />
              )}
              {h.title}
            </button>
          );
        })}
      </nav>

      <div className="mt-6 space-y-2.5">
        <MorphCopyButton
          textToCopy={currentUrl}
          label="Copy link to page"
          copiedLabel="Link copied"
          variant="ghost"
          size="xs"
          className="w-full justify-start px-0 border-0 h-auto hover:bg-transparent text-neutral-500 dark:text-neutral-400"
        />
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
        >
          <FileEdit className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Edit this page</span>
        </a>
        <Link
          to="/knowledge"
          className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
        >
          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Try it in the studio</span>
        </Link>
      </div>
    </aside>
  );
}
