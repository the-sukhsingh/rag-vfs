"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UploadCloud, ShieldCheck, Trophy, Settings as SettingsIcon } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from '@/components/user-nav';

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/evaluate', label: 'Studio', icon: UploadCloud },
    { href: '/rubrics', label: 'Rubrics', icon: ShieldCheck },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="sticky top-4 z-50 w-full px-4 sm:px-6 pointer-events-none">
      <header className="pointer-events-auto max-w-4xl mx-auto rounded-full border border-slate-200/90 dark:border-border/90 bg-white/90 dark:bg-card/90 backdrop-blur-md shadow-sm px-4 py-2 flex items-center justify-between transition-all duration-200">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group select-none pl-1"
        >
          <div className="w-7 h-7 rounded-full bg-[#1E66F5] text-white flex items-center justify-center font-bold text-xs shadow-xs group-hover:scale-95 transition-transform duration-150">
            K
          </div>
          <span className="font-semibold text-xs sm:text-sm tracking-tight text-slate-900 dark:text-slate-100">
            Kiroween
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                  isActive
                    ? 'text-[#1E66F5] bg-blue-50 dark:bg-blue-950/50'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/60 dark:hover:bg-secondary/60'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          <div className="h-4 w-px bg-slate-200 dark:bg-border/60 mx-0.5 hidden sm:block" />

          <UserNav />

          <Link href="/evaluate" className="hidden sm:block">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 h-8 px-4 text-xs font-medium rounded-full bg-[#1E66F5] hover:bg-[#1554d1] text-white active:scale-[0.96] transition-all duration-150 shadow-xs cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Studio</span>
            </button>
          </Link>
        </div>
      </header>
    </div>
  );
}
