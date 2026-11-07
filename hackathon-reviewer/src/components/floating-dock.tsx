"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Trophy,
  UploadCloud,
  ShieldCheck,
  Settings as SettingsIcon,
  ChevronUp,
} from 'lucide-react';

export function FloatingDock() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 200);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-6 inset-x-0 z-40 pointer-events-none flex justify-center px-4">
      <nav
        aria-label="Quick Actions Dock"
        className="pointer-events-auto flex items-center h-10 px-2 rounded-full bg-slate-950/90 dark:bg-card/90 text-white border border-slate-800/80 shadow-2xl backdrop-blur-md text-xs font-medium transition-all duration-300"
      >
        {/* Brand Segment */}
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-1 rounded-full hover:text-slate-300 transition-colors"
          title="Kiroween Reviewer"
        >
          <span className="font-bold text-xs tracking-tight text-white">Kiroween</span>
        </Link>

        <div className="h-4 border-r border-slate-800 mx-1" />

        {/* Quick Nav Links */}
        <div className="flex items-center gap-1">
          <Link
            href="/leaderboard"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors ${
              pathname === '/leaderboard' ? 'bg-white/15 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Leaderboard</span>
          </Link>

          <Link
            href="/evaluate"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors ${
              pathname === '/evaluate' ? 'bg-[#1E66F5] text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Studio</span>
          </Link>

          <Link
            href="/rubrics"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors ${
              pathname === '/rubrics' ? 'bg-white/15 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Rubrics</span>
          </Link>

          <Link
            href="/settings"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors ${
              pathname === '/settings' ? 'bg-white/15 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <SettingsIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Settings</span>
          </Link>
        </div>

        {/* Scroll To Top */}
        {scrolled && (
          <>
            <div className="h-4 border-r border-slate-800 mx-1" />
            <button
              type="button"
              onClick={scrollToTop}
              className="p-1 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Back to top"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </nav>
    </div>
  );
}
