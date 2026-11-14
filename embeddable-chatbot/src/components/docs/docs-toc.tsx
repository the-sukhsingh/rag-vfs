import React from 'react';
import { Link } from '@tanstack/react-router';
import {
  MessageSquare,
  Sparkles,
  ExternalLink,
  Github,
  HelpCircle,
  FileEdit,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';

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
  const handleCopyUrl = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Documentation URL copied to clipboard');
    }
  };

  return (
    <aside
      className={`w-60 shrink-0 hidden xl:flex flex-col justify-between py-5 pl-4 border-l border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-neutral-950 font-sans text-xs ${className}`}
    >
      <div className="space-y-6">
        {/* On this page heading list */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-mono">
            On this page
          </div>

          <nav className="space-y-1">
            {headings.map((h) => {
              const isActive = activeHeadingId === h.id;
              return (
                <button
                  key={h.id}
                  onClick={() => onSelectHeading(h.id)}
                  className={`w-full text-left py-1 text-xs transition-colors cursor-pointer block truncate ${
                    h.level === 3 ? 'pl-3 text-[11px]' : 'pl-0 font-medium'
                  } ${
                    isActive
                      ? 'text-[#d95a2b] dark:text-[#f48a60] font-semibold'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  {h.title}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick Utilities */}
        <div className="space-y-2 pt-4 border-t border-neutral-100 dark:border-neutral-900">
          <button
            onClick={handleCopyUrl}
            className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 text-xs transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
            <span>Copy documentation link</span>
          </button>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 text-xs transition-colors"
          >
            <FileEdit className="w-3.5 h-3.5 text-neutral-400" />
            <span>Edit this page on GitHub</span>
          </a>
        </div>

        {/* Community & Studio Cards */}
        <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800 space-y-2.5">
          <div className="flex items-center gap-2 text-neutral-800 dark:text-neutral-200 font-medium text-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#d95a2b]" />
            <span>Interactive Studio</span>
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Upload custom company docs, configure caliper thresholds, and generate live embed widgets.
          </p>
          <Link
            to="/knowledge"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d95a2b] hover:underline"
          >
            <span>Launch Studio</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Security badge at bottom */}
      <div className="pt-4 border-t border-neutral-100 dark:border-neutral-900 text-[11px] text-neutral-400 flex items-center gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-emerald-500" />
        <span>SHA-256 Memory Guard</span>
      </div>
    </aside>
  );
}
