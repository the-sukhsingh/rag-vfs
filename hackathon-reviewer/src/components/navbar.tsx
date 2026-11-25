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
import { useAuth } from '@/components/auth-context';
import { BrandMark, BRAND_NAME } from '@/components/brand';

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user } = useAuth();
  const navLinks = [
    { href: '/pricing', label: 'Pricing' },
    ...(user?.role === 'organizer'
      ? [{ href: '/organize', label: 'Organize' }]
      : user?.role === 'participant'
        ? [{ href: '/me', label: 'Your projects' }]
        : []),
  ];

  return (
    <div className="fixed top-4 inset-x-0 max-w-3xl mx-auto z-50 w-full px-4 pointer-events-none flex flex-col items-center">
      <header className="pointer-events-auto w-full max-w-3xl rounded-full border border-slate-200/90 dark:border-border bg-white/90 dark:bg-card/90 backdrop-blur-md shadow-sm px-4 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-4 transition-[background-color,border-color,box-shadow] duration-200 ease-out-emil">
        {/* Left Segment: Brand */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2 group select-none pl-0.5 shrink-0"
          >
            <span className="block transition-transform duration-150 ease-out-emil group-hover:scale-105 group-active:scale-95">
              <BrandMark />
            </span>
            <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-[#1E66F5] dark:group-hover:text-blue-400 transition-colors hidden sm:inline">
              {BRAND_NAME}
            </span>
          </Link>
        </div>

        {/* Center Segment: Redesigned Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group relative flex items-center gap-2 px-3.5 lg:px-4 py-1.5 rounded-full text-xs font-medium transition-[color,background-color,transform] duration-150 ease-out-emil active:scale-[0.96] ${
                  isActive
                    ? 'bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white font-semibold shadow-2xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100/70 dark:hover:bg-white/5'
                }`}
              >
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
            className={`${navLinks.length ? '' : 'hidden '}md:hidden p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-accent text-slate-600 dark:text-slate-300 transition-[transform,background-color,color] duration-150 ease-out-emil active:scale-90 focus:outline-none`}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && navLinks.length > 0 && (
        <div className="md:hidden w-full max-w-sm mt-2 pointer-events-auto rounded-2xl border border-slate-200/90 dark:border-border bg-white/95 dark:bg-card/95 backdrop-blur-md shadow-lg p-2.5 flex flex-col gap-1 origin-top animate-in fade-in-0 zoom-in-95 duration-150 ease-out-emil">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-[background-color,color,transform] duration-150 ease-out-emil active:scale-[0.98] ${
                  isActive
                    ? 'bg-slate-100 dark:bg-white/10 text-[#1E66F5] dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
