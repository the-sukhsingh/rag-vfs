import React from 'react';
import { Link } from '@tanstack/react-router';
import { motion, useReducedMotion } from 'motion/react';
import { Search, Menu, X, ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

interface DocsHeaderProps {
  onOpenSearch: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onSelectCategory?: (categoryId: string) => void;
  /** Category of the page currently open, used to mark the active section. */
  activeCategoryId?: string;
}

const SECTIONS = [
  { id: 'getting-started', label: 'Guides' },
  { id: 'vfs-engine', label: 'VFS engine' },
  { id: 'api-reference', label: 'API reference' },
  { id: 'security', label: 'Security' },
] as const;

export function DocsHeader({
  onOpenSearch,
  mobileMenuOpen,
  onToggleMobileMenu,
  onSelectCategory,
  activeCategoryId,
}: DocsHeaderProps) {
  const reduceMotion = useReducedMotion();

  return (
    <header className="sticky top-0 z-30 w-full bg-white/85 dark:bg-neutral-950/85 backdrop-blur-md border-b border-neutral-100 dark:border-neutral-900">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="md:hidden h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <Link
            to="/"
            className="flex items-center gap-2 text-neutral-900 dark:text-neutral-50 hover:opacity-80 transition-opacity"
          >
            <svg className="h-[18px] w-[18px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
            </svg>
            <span className="font-serif font-medium text-lg tracking-tight">Docket</span>
          </Link>

          <span className="hidden sm:block text-sm text-neutral-400 dark:text-neutral-500">Docs</span>
        </div>

        {/* Section nav with a sliding indicator */}
        <nav className="hidden lg:flex items-center gap-0.5 ml-4" aria-label="Documentation sections">
          {SECTIONS.map((s) => {
            const isActive = activeCategoryId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectCategory?.(s.id)}
                className={`relative h-8 px-3 rounded-full text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                  isActive
                    ? 'text-neutral-900 dark:text-neutral-50 font-medium'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="docs-header-pill"
                    className="absolute inset-0 rounded-full bg-neutral-100 dark:bg-neutral-900"
                    transition={
                      reduceMotion ? { duration: 0 } : { type: 'spring', mass: 1, stiffness: 420, damping: 32 }
                    }
                  />
                )}
                <span className="relative">{s.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex-1" />

        {/* Search */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="group h-8 w-full max-w-[16rem] inline-flex items-center justify-between gap-3 rounded-full bg-neutral-100/80 dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 pl-3 pr-1.5 text-[13px] text-neutral-400 dark:text-neutral-500 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Search className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span className="truncate">Search</span>
          </span>
          <kbd className="hidden sm:inline-flex h-5 items-center rounded-full bg-white dark:bg-neutral-800 px-2 font-sans text-[11px] text-neutral-500 shadow-[0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-none">
            ⌘K
          </kbd>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            title="GitHub repository"
            aria-label="GitHub repository"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>

          <ThemeToggle />

          <Link
            to="/knowledge"
            className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-full bg-neutral-900 dark:bg-white px-3.5 text-xs font-medium text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors active:scale-[0.97]"
          >
            <span>Open studio</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </header>
  );
}
