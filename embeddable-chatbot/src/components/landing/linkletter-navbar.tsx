import { Link } from '@tanstack/react-router';

export function LinkletterNavbar() {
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
            className="h-5 w-5 text-neutral-900 fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
          </svg>
          <span className="font-serif font-medium text-lg sm:text-xl tracking-tight text-neutral-900">
            Docket
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-normal text-neutral-600">
          <a
            href="#mockup"
            className="hover:text-neutral-900 transition-colors"
          >
            Overview
          </a>
          <a
            href="#workflow"
            className="hover:text-neutral-900 transition-colors"
          >
            How it works
          </a>
          <a
            href="#features"
            className="hover:text-neutral-900 transition-colors"
          >
            Architecture
          </a>
          <a
            href="#faq"
            className="hover:text-neutral-900 transition-colors"
          >
            FAQs
          </a>
          <Link
            to="/docs"
            className="hover:text-neutral-900 transition-colors"
          >
            Docs
          </Link>
        </nav>

        {/* Right CTA: Dark pill button with Chrome Icon (Exact LinkLetter "Add to Chrome") */}
        <div className="flex items-center gap-3">
          <Link
            to="/knowledge"
            className="h-8 sm:h-8.5 inline-flex items-center gap-2 rounded-full bg-[#1c1917] hover:bg-[#2c2825] px-3.5 sm:px-4 text-[11px] sm:text-xs font-medium text-white transition-all shadow-xs cursor-pointer active:scale-[0.98]"
          >
            {/* Google Chrome Icon */}
            <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" fill="none" />
              <circle cx="12" cy="12" r="4" fill="#ffffff" />
              <path
                d="M12 2C7.03 2 2.9 5.66 2.11 10.43L7.75 10.43C8.42 7.82 10.79 6 13.62 6L21.46 6C19.34 3.55 15.86 2 12 2Z"
                fill="#EA4335"
              />
              <path
                d="M21.46 6C22.44 7.73 23 9.77 23 12C23 17.52 18.52 22 13 22C11.58 22 10.23 21.7 9 21.16L12.56 15C14.77 15 16.66 13.56 17.37 11.55L21.46 6Z"
                fill="#FBBC05"
              />
              <path
                d="M2.11 10.43C1.41 12.19 1 14.05 1 16C1 19.31 2.61 22.25 5.09 24.08L8.72 17.8C7.62 16.92 7 15.54 7 14C7 12.63 7.53 11.39 8.39 10.43L2.11 10.43Z"
                fill="#34A853"
              />
              <circle cx="12" cy="12" r="4.2" fill="#4285F4" />
            </svg>
            <span>Add to Chrome</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
