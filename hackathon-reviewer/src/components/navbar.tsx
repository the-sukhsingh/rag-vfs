"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UploadCloud, ShieldCheck, Trophy, Settings as SettingsIcon, Terminal } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from '@/components/user-nav';

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/evaluate', label: 'Batch Studio', icon: UploadCloud },
    { href: '/rubrics', label: 'Rubrics (60 pts)', icon: ShieldCheck },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 dark:bg-background/50 backdrop-blur-xl transition-colors">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 h-16 flex items-center justify-between">
        {/* Brand Identity & Live Engine Status */}
        <div className="flex items-center gap-6 sm:gap-10">
          <Link
            href="/"
            className="flex items-center gap-3 group select-none text-foreground"
          >
            <div className="w-6 h-6 rounded-md bg-foreground text-background flex items-center justify-center font-mono text-xs font-semibold tracking-tighter group-hover:scale-95 transition-transform duration-200">
              K
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-xs sm:text-sm tracking-tight text-foreground leading-tight">
                Kiroween Reviewer
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground leading-none">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a] animate-pulse" />
                v2.4 · Inngest Engine Online
              </span>
            </div>
          </Link>

          {/* Central Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-150 ${
                    isActive
                      ? 'text-foreground bg-foreground/[0.06] dark:bg-foreground/[0.08]'
                      : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.03]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Section: Subtle Actions */}
        <div className="flex items-center gap-3">
          <Link href="/evaluate" className="hidden sm:block">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 h-8 px-4 text-xs font-medium rounded-full bg-foreground text-background hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer shadow-2xs"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Studio</span>
            </button>
          </Link>

          <div className="h-4 w-px bg-border/60 mx-0.5 hidden sm:block" />

          <ThemeToggle />

          <UserNav />
        </div>
      </div>
    </header>
  );
}

