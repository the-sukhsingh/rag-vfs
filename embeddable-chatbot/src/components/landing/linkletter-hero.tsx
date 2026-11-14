import { Link } from '@tanstack/react-router';

export function LinkletterHero() {
  return (
    <section id="mockup" className="w-full bg-white pt-6 sm:pt-8 md:pt-10 pb-0 overflow-hidden text-center relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        
        {/* ================================================================== */}
        {/* 1. EDITORIAL SERIF HEADLINE WITH SOLID TERRACOTTA BRUSHSTROKE      */}
        {/* ================================================================== */}
        <div className="space-y-3 sm:space-y-3.5 max-w-2xl mx-auto">
          <h1 className="font-serif text-[38px] sm:text-[48px] lg:text-[56px] font-normal text-neutral-900 tracking-[-0.025em] leading-[1.09]">
            For the support you've <br />
            <span className="relative inline-block whitespace-nowrap">
              <span>been meaning to trust.</span>
              
              {/* Organic Hand-Drawn Solid Terracotta Brushstroke */}
              <svg
                className="absolute -bottom-1.5 sm:-bottom-2 left-0 w-full h-3 sm:h-3.5 text-[#d95829] pointer-events-none overflow-visible"
                viewBox="0 0 320 14"
                fill="currentColor"
                preserveAspectRatio="none"
              >
                <path d="M 2 7.5 C 45 3.2, 125 2.2, 210 3.8 C 260 4.8, 298 6.6, 318 8.6 C 320 8.9, 319 10.2, 316 10.6 C 285 12.5, 195 12.8, 110 11.2 C 55 10.1, 15 9.5, 2 8.8 C 0.8 8.6, 0.8 7.9, 2 7.5 Z" />
              </svg>
            </span>
          </h1>

          {/* Centered Calm Subtitle */}
          <p className="text-[13px] sm:text-[14px] text-neutral-600 max-w-md mx-auto leading-relaxed font-sans pt-0.5">
            Docket turns your documentation into an audited virtual file system — ready to verify every answer down to the line.
          </p>
        </div>

        {/* ================================================================== */}
        {/* 2. DARK PILL CTA BUTTON & MICROCOPY                                */}
        {/* ================================================================== */}
        <div className="pt-3 sm:pt-4 space-y-1.5 flex flex-col items-center">
          <Link
            to="/knowledge"
            className="h-9 inline-flex items-center gap-2 rounded-full bg-[#1c1917] hover:bg-[#2c2825] px-5 text-xs font-medium text-white transition-all shadow-xs cursor-pointer active:scale-[0.98]"
          >
            {/* Origami Bird Emblem */}
            <svg
              className="h-3.5 w-3.5 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
            </svg>
            <span>Build your first Docket</span>
          </Link>

          {/* Microcopy below button */}
          <p className="text-[11px] text-neutral-500 font-sans block">
            First Docket on us — no credit card, 2 minutes.
          </p>
        </div>

        {/* ================================================================== */}
        {/* 3. HERO ILLUSTRATION: ONE ANSWER, TRACED TO THE LINES IT CAME FROM */}
        {/* Quiet surface; terracotta appears only where the answer is cited.  */}
        {/* ================================================================== */}
        <div
          aria-hidden="true"
          className="relative flex w-full max-w-3xl items-end justify-center pt-10 sm:pt-12 select-none"
        >
          {/* Horizon arch: a flat terracotta semicircle the panel rises from */}
          <div className="pointer-events-none absolute bottom-0 left-1/2 z-0 h-[360px] w-[92%] max-w-[680px] -translate-x-1/2 rounded-t-[180px] bg-[#d95829] sm:h-[185px] sm:w-[86%] sm:rounded-t-[220px]" />

          <div className="relative z-10 w-full max-w-[560px] overflow-hidden rounded-t-2xl border border-b-0 border-neutral-200 bg-white text-left shadow-[0_24px_48px_-24px_rgba(28,25,23,0.16)]">
            {/* Question and answer */}
            <div className="px-6 pt-6 pb-5 sm:px-7 sm:pt-7">
              <p className="font-sans text-xs text-neutral-500">Question</p>
              <p className="mt-1 font-serif text-[17px] leading-snug text-neutral-900 sm:text-lg">
                Where is the session token validated?
              </p>

              <p className="mt-4 font-sans text-[13px] leading-6 text-neutral-700 sm:text-sm">
                The token is verified and checked for expiry in{' '}
                <span className="font-mono text-[12px] text-neutral-900">validateSession</span>
                , before any tenant data is loaded.
                <span className="ml-1.5 inline-flex h-4 w-4 translate-y-[-1px] items-center justify-center rounded-full bg-[#d95829]/10 align-middle font-sans text-[10px] font-medium text-[#b94518]">
                  1
                </span>
              </p>
            </div>

            {/* Source */}
            <div className="border-t border-neutral-200 bg-[#faf9f6]">
              <div className="flex items-center justify-between px-6 py-2.5 font-sans text-xs text-neutral-500 sm:px-7">
                <span className="flex items-center gap-2">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#d95829]/10 text-[10px] font-medium text-[#b94518]">
                    1
                  </span>
                  <span className="font-mono text-neutral-700">auth/session.ts</span>
                </span>
                <span>Lines 42–45</span>
              </div>

              <pre className="overflow-hidden pb-5 font-mono text-[11px] leading-6 text-neutral-500 sm:text-xs">
                {[
                  { n: 41, code: 'export async function validateSession(token: string) {', cited: false },
                  { n: 42, code: '  const claims = await verifyJwt(token, publicKey);', cited: true },
                  { n: 43, code: '  if (claims.exp < Date.now() / 1000) {', cited: true },
                  { n: 44, code: '    throw new SessionExpired();', cited: true },
                  { n: 45, code: '  }', cited: true },
                  { n: 46, code: '  return loadTenant(claims.tenantId);', cited: false },
                  { n: 47, code: '}', cited: false },
                ].map(({ n, code, cited }) => (
                  <div
                    key={n}
                    className={`flex border-l-2 pr-6 ${
                      cited
                        ? 'border-[#d95829] bg-[#d95829]/[0.07] text-neutral-900'
                        : 'border-transparent'
                    }`}
                  >
                    <span className="w-12 shrink-0 select-none pr-4 text-right tabular-nums text-neutral-400 sm:w-14 sm:pr-5">
                      {n}
                    </span>
                    <code className="whitespace-pre">{code}</code>
                  </div>
                ))}
              </pre>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
