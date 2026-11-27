import { Link } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth/auth-context';
import { LogOut } from 'lucide-react';

export function LinkletterNavbar() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="w-full bg-white py-3.5 sm:py-4 px-6 sm:px-12 transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Left: Terracotta Origami Bird + Serif Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-neutral-900 hover:opacity-80 transition-opacity"
        >
          {/* Detailed Bird Emblem */}
          <svg
            className="h-5 w-5 text-neutral-900 fill-current -translate-y-0.5"
            viewBox="0 0 24 24"
          >
            <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
          </svg>
          <span className="font-serif font-medium text-lg sm:text-xl tracking-tight text-neutral-900">
            Docket
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden sm:flex items-center gap-8 text-xs font-medium text-neutral-600">
          <Link
            to="/knowledge"
            className="hover:text-neutral-900 transition-colors"
          >
            Knowledge
          </Link>
          <Link
            to="/docs"
            className="hover:text-neutral-900 transition-colors"
          >
            Docs
          </Link>
        </nav>

        {/* Right CTA: Login / User Account */}
        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2.5">
              <Link
                to="/knowledge"
                className="h-8 sm:h-8.5 inline-flex items-center gap-1.5 rounded-full bg-[#1c1917] hover:bg-[#2c2825] px-3.5 text-xs font-medium text-white transition-all shadow-xs cursor-pointer active:scale-[0.98]"
              >
                <div className="w-4 h-4 rounded-full bg-[#d95a2b] text-[9px] font-bold flex items-center justify-center text-white">
                  {(user.name?.[0] || user.email[0]).toUpperCase()}
                </div>
                <span>Studio</span>
                <svg
                  className="w-3 h-3 text-neutral-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                title="Sign out"
                className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="h-8 sm:h-8.5 inline-flex items-center gap-1.5 rounded-full bg-[#1c1917] hover:bg-[#2c2825] px-4 text-xs font-medium text-white transition-all shadow-xs cursor-pointer active:scale-[0.98]"
            >
              <span>Login</span>
              <svg
                className="w-3 h-3 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
