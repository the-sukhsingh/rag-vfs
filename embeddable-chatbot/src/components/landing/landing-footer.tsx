import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';

export function LandingFooter() {
  return (
    <footer className="relative pt-16 pb-8 border-t border-neutral-200/60 bg-neutral-50/70 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 space-y-12">
        {/* Main Footer Grid (Directly inspired by Image 2 - Opnest) */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          {/* Brand & Tagline Column (Spans 2 on desktop) */}
          <div className="col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2 font-semibold text-sm tracking-tight text-neutral-900">
              <div className="h-6 w-6 rounded-lg bg-neutral-900 text-white flex items-center justify-center">
                <svg
                  className="h-3 w-3"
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
            </Link>

            <p className="text-xs text-neutral-500 leading-relaxed max-w-sm">
              Built for people who believe accuracy should be the default. Sandboxed in-memory virtual file verification for AI customer support.
            </p>

            {/* Social Icons row */}
            <div className="flex items-center gap-3 text-neutral-400 pt-1">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="h-7 w-7 rounded-full bg-white border border-neutral-200/80 flex items-center justify-center hover:text-neutral-900 hover:border-neutral-300 transition-colors shadow-2xs"
                title="GitHub"
              >
                <span className="text-[11px] font-mono font-semibold">gh</span>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="h-7 w-7 rounded-full bg-white border border-neutral-200/80 flex items-center justify-center hover:text-neutral-900 hover:border-neutral-300 transition-colors shadow-2xs"
                title="X (Twitter)"
              >
                <span className="text-[11px] font-mono font-semibold">x</span>
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                className="h-7 w-7 rounded-full bg-white border border-neutral-200/80 flex items-center justify-center hover:text-neutral-900 hover:border-neutral-300 transition-colors shadow-2xs"
                title="Discord"
              >
                <span className="text-[11px] font-mono font-semibold">dc</span>
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div className="space-y-3 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 font-medium block">
              Product
            </span>
            <ul className="space-y-2 text-neutral-600">
              <li>
                <Link to="/knowledge" className="hover:text-neutral-900 transition-colors">
                  Knowledge Studio
                </Link>
              </li>
              <li>
                <a href="#architecture" className="hover:text-neutral-900 transition-colors">
                  In-Memory POSIX VFS
                </a>
              </li>
              <li>
                <a href="#benchmarks" className="hover:text-neutral-900 transition-colors">
                  Line Verification
                </a>
              </li>
              <li>
                <Link to="/billing" className="hover:text-neutral-900 transition-colors">
                  Usage Credits
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources Links */}
          <div className="space-y-3 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 font-medium block">
              Resources
            </span>
            <ul className="space-y-2 text-neutral-600">
              <li>
                <Link to="/docs" className="hover:text-neutral-900 transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <a href="#integration" className="hover:text-neutral-900 transition-colors">
                  Script Tag Embed
                </a>
              </li>
              <li>
                <Link to="/docs" className="hover:text-neutral-900 transition-colors">
                  REST & Webhooks
                </Link>
              </li>
              <li>
                <Link to="/docs" className="hover:text-neutral-900 transition-colors">
                  Community SDKs
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="space-y-3 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 font-medium block">
              Company
            </span>
            <ul className="space-y-2 text-neutral-600">
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Security Whitepaper
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Status
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Press & Media
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="space-y-3 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 font-medium block">
              Legal
            </span>
            <ul className="space-y-2 text-neutral-600">
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Data Processing (DPA)
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  CORS Compliance
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright notice */}
        <div className="pt-6 border-t border-neutral-200/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
          <span>© 2026 RAG-VFS Platform. All rights reserved.</span>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>POSIX Verified</span>
            <span>•</span>
            <span>Zero Hallucination</span>
            <span>•</span>
            <span>Sub-110ms Cache</span>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MASSIVE BOTTOM WATERMARK WORDMARK (DIRECTLY FROM OPNEST IMAGE 2)     */}
      {/* ==================================================================== */}
      <div className="w-full flex justify-center items-center pointer-events-none select-none overflow-hidden -mb-10 sm:-mb-16 pt-6">
        <span className="text-[7rem] sm:text-[12rem] lg:text-[16rem] font-bold tracking-tighter text-neutral-900/[0.04] leading-none select-none">
          rag-vfs
        </span>
      </div>
    </footer>
  );
}
