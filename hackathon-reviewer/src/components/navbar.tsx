"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UploadCloud, Trophy, ShieldCheck, Settings as SettingsIcon } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from '@/components/user-nav';
import { DottedGuide } from '@/components/ui/dotted-guide';

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/leaderboard', label: 'Leaderboard' },
    { href: '/evaluate', label: 'Studio' },
    { href: '/rubrics', label: 'Rubrics' },
    { href: '/settings', label: 'Settings' },
  ];

  return (
    <div className="fixed top-4 inset-x-0 z-50 w-full px-4 sm:px-6 pointer-events-none flex justify-center">
      <header className="pointer-events-auto rounded-full border border-slate-200/90 dark:border-border/90 bg-white/95 dark:bg-card/95 backdrop-blur-md shadow-sm px-4 py-2 flex items-center justify-between gap-3 sm:gap-6 transition-all duration-200">
        {/* Left Segment: Brand Name with dashed divider */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 group select-none pl-1"
          >
            <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-[#1E66F5] transition-colors">
              Kiroween
            </span>
          </Link>
          <DottedGuide
            orientation="vertical"
            dotSize={1.5}
            gap={4}
            className="h-4 text-slate-300 dark:text-border/80 hidden sm:block"
          />
        </div>

        {/* Center Segment: Nav Links separated by subtle dots */}
        <nav className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
          {navLinks.map((link, idx) => {
            const isActive = pathname === link.href;
            return (
              <span key={link.href} className="flex items-center gap-2">
                <Link
                  href={link.href}
                  className={`transition-colors hover:text-slate-900 dark:hover:text-slate-100 ${
                    isActive
                      ? 'text-[#1E66F5] font-semibold dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {link.label}
                </Link>
                {idx < navLinks.length - 1 && (
                  <span className="text-slate-300 dark:text-slate-700 select-none">•</span>
                )}
              </span>
            );
          })}
        </nav>

        {/* Right Segment: Royal Blue Action Button & Utilities */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          <div className="h-4 w-px bg-slate-200 dark:bg-border/60 mx-0.5 hidden sm:block" />

          <UserNav />

          <Link href="/evaluate">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 h-8 px-4 text-xs font-semibold rounded-full bg-[#1E66F5] hover:bg-[#1554d1] text-white active:scale-[0.96] transition-all duration-150 shadow-xs cursor-pointer"
            >
              <span>Launch Studio</span>
            </button>
          </Link>
        </div>
      </header>
    </div>
  );
}
