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

  const navItems = [
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/evaluate', label: 'Studio', icon: UploadCloud },
    { href: '/rubrics', label: 'Rubrics', icon: ShieldCheck },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="fixed bottom-6 inset-x-0 z-40 pointer-events-none flex justify-center px-4">
      <nav
        aria-label="Quick Actions Dock"
        className="pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-full bg-slate-900/90 dark:bg-slate-950/90 text-white border border-slate-700/60 shadow-xl backdrop-blur-md transition-all duration-300"
      >
        {/* Brand Dot */}
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors"
          title="Kiroween Reviewer"
        >
          <div className="w-2 h-2 rounded-full bg-[#1E66F5]" />
          <span className="font-semibold text-xs tracking-tight">Kiroween</span>
        </Link>

        <div className="h-4 w-px bg-slate-700/80 mx-1" />

        {/* Quick Links */}
        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#1E66F5] text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Studio Primary Action Pill */}
        <Link href="/evaluate" className="ml-1">
          <button
            type="button"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E66F5] hover:bg-[#1554d1] text-white font-medium text-xs shadow-xs transition-colors cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Launch</span>
          </button>
        </Link>

        {/* Scroll to Top Trigger */}
        {scrolled && (
          <button
            type="button"
            onClick={scrollToTop}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Scroll to top"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        )}
      </nav>
    </div>
  );
}
