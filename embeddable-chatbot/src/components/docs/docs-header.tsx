import React from 'react';
import { Link } from '@tanstack/react-router';
import { Search, ExternalLink, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuth } from '@/lib/auth/auth-context';

interface DocsHeaderProps {
  onOpenSearch: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onSelectCategory?: (categoryId: string) => void;
}

export function DocsHeader({
  onOpenSearch,
  mobileMenuOpen,
  onToggleMobileMenu,
  onSelectCategory,
}: DocsHeaderProps) {
  const { user, isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-neutral-200/80 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Left: Brand + Badge */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="md:hidden p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5 text-neutral-900 dark:text-neutral-50 hover:opacity-85 transition-opacity">
            <svg
              className="h-5 w-5 text-neutral-900 dark:text-neutral-50 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
            </svg>
            <span className="font-serif font-medium text-lg tracking-tight">Docket</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2">
            <span className="h-4 w-[1px] bg-neutral-200 dark:bg-neutral-800" />
            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border border-neutral-200/60 dark:border-neutral-800">
              Docs
            </span>
            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono text-[#d95a2b] bg-[#d95a2b]/10 dark:bg-[#d95a2b]/20">
              v2.1
            </span>
          </div>
        </div>

        {/* Center: Supabase-Style Global Search Bar */}
        <div className="flex-1 max-w-md mx-2 sm:mx-6">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-neutral-400 dark:text-neutral-500 bg-neutral-100/80 dark:bg-neutral-900/80 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-800 rounded-xl transition-all cursor-pointer group"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors" />
              <span className="truncate">Search docs, endpoints, concepts...</span>
            </span>
            <div className="hidden sm:flex items-center gap-1 font-mono text-[10px] text-neutral-400 bg-white dark:bg-neutral-800 px-1.5 py-0.5 rounded border border-neutral-200 dark:border-neutral-700 shadow-2xs">
              <span>⌘</span>
              <span>K</span>
            </div>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-neutral-600 dark:text-neutral-400 mr-2">
            <button
              onClick={() => onSelectCategory?.('getting-started')}
              className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              Guides
            </button>
            <button
              onClick={() => onSelectCategory?.('vfs-engine')}
              className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              VFS Engine
            </button>
            <button
              onClick={() => onSelectCategory?.('api-reference')}
              className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              API Reference
            </button>
            <button
              onClick={() => onSelectCategory?.('security')}
              className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              Security
            </button>
          </nav>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors hidden sm:inline-flex"
            title="GitHub Repository"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>

          <ThemeToggle />

          <Link
            to="/knowledge"
            className="h-8 inline-flex items-center gap-1.5 px-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-100 text-xs font-medium transition-all shadow-xs"
          >
            <span>Studio</span>
            <ArrowRight className="w-3 h-3 text-neutral-400 dark:text-neutral-500" />
          </Link>
        </div>
      </div>
    </header>
  );
}
