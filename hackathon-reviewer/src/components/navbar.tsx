"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Trophy,
  UploadCloud,
  ShieldCheck,
  Settings as SettingsIcon,
  Menu,
  X,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from '@/components/user-nav';

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/evaluate', label: 'Studio', icon: UploadCloud },
    { href: '/rubrics', label: 'Rubrics', icon: ShieldCheck },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="fixed top-4 inset-x-0 z-50 w-full px-4 sm:px-6 md:px-8 pointer-events-none flex flex-col items-center">
      <header className="pointer-events-auto w-full max-w-5xl xl:max-w-6xl rounded-full border border-slate-200/90 dark:border-border/80 bg-white/90 dark:bg-card/90 backdrop-blur-md shadow-sm px-4 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-4 transition-all duration-200">
        {/* Left Segment: Brand & Emblem */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group select-none pl-0.5 shrink-0"
        >
          <div className="w-7 h-7 rounded-lg bg-[#1E66F5] text-white flex items-center justify-center font-bold text-xs shadow-xs group-hover:scale-105 transition-transform">
            K
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-[#1E66F5] transition-colors">
            Kiroween
          </span>
          <span className="hidden sm:inline-flex text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border border-slate-200/80 dark:border-border/80 text-muted-foreground bg-slate-50 dark:bg-secondary/40">
            2026
          </span>
        </Link>

        {/* Center Segment: Redesigned Nav Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group relative flex items-center gap-2 px-3.5 lg:px-4 py-1.5 rounded-full text-xs lg:text-[13px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white font-semibold shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/5'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#1E66F5] dark:text-blue-400'
                      : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300'
                  }`}
                />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Segment: Utilities & Profile Button */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />

          <div className="h-4 w-px bg-slate-200 dark:bg-border/60 mx-0.5" />

          {/* Profile Button only (no name/role label) */}
          <UserNav />

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-accent text-slate-600 dark:text-slate-300 transition-colors focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden w-full max-w-sm mt-2 pointer-events-auto rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white/95 dark:bg-card/95 backdrop-blur-md shadow-lg p-2.5 flex flex-col gap-1 transition-all">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-100 dark:bg-white/10 text-[#1E66F5] dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
