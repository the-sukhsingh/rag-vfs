import { Link } from '@tanstack/react-router';
import { ArrowRight, Sparkles, Terminal } from 'lucide-react';

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-neutral-200/60 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo with Opnest-style Geometric Symbol */}
        <Link
          to="/"
          className="flex items-center gap-2.5 font-semibold text-sm tracking-tight text-neutral-900 hover:opacity-85 transition-opacity"
        >
          <div className="h-7 w-7 rounded-xl bg-neutral-900 text-white flex items-center justify-center shadow-xs">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <span className="font-semibold text-base tracking-tight text-neutral-900">
            RAG<span className="text-neutral-400 font-light">·</span>VFS
          </span>
          <span className="hidden sm:inline-block rounded-full bg-neutral-100 border border-neutral-200/60 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
            v2.4
          </span>
        </Link>

        {/* Center Nav Links - Quiet & Minimal */}
        <nav className="hidden md:flex items-center gap-1 text-xs font-medium text-neutral-600">
          <Link
            to="/knowledge"
            className="px-3 py-1.5 rounded-full hover:text-neutral-900 hover:bg-neutral-100/80 transition-colors"
          >
            Studio
          </Link>
          <a
            href="#architecture"
            className="px-3 py-1.5 rounded-full hover:text-neutral-900 hover:bg-neutral-100/80 transition-colors"
          >
            Architecture
          </a>
          <a
            href="#how-it-works"
            className="px-3 py-1.5 rounded-full hover:text-neutral-900 hover:bg-neutral-100/80 transition-colors"
          >
            How it works
          </a>
          <a
            href="#benchmarks"
            className="px-3 py-1.5 rounded-full hover:text-neutral-900 hover:bg-neutral-100/80 transition-colors"
          >
            Benchmarks
          </a>
          <Link
            to="/docs"
            className="px-3 py-1.5 rounded-full hover:text-neutral-900 hover:bg-neutral-100/80 transition-colors"
          >
            Docs
          </Link>
          <Link
            to="/billing"
            className="px-3 py-1.5 rounded-full hover:text-neutral-900 hover:bg-neutral-100/80 transition-colors"
          >
            Pricing
          </Link>
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-3 text-xs">
          <Link
            to="/docs"
            className="hidden sm:inline-block text-neutral-500 hover:text-neutral-900 transition-colors font-medium px-2 py-1"
          >
            API Reference
          </Link>

          <Link
            to="/knowledge"
            className="h-9 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 text-xs font-medium text-white hover:bg-neutral-800 transition-colors shadow-xs whitespace-nowrap cursor-pointer"
          >
            <span>Open Studio</span>
            <ArrowRight className="h-3 w-3" strokeWidth={2} />
          </Link>
        </div>
      </div>
    </header>
  );
}
