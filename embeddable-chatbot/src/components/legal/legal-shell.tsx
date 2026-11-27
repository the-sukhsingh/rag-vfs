import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { LinkletterNavbar } from '@/components/landing/linkletter-navbar';
import { OpnestFooter } from '@/components/landing/opnest-footer';
import { DocsToc } from '@/components/docs/docs-shell';
import type { DocHeading } from '@/components/docs/docs-nav';

const LEGAL_TABS = [
  { id: 'privacy', label: 'Privacy Policy', to: '/privacy' as const },
  { id: 'terms', label: 'Terms of Service', to: '/terms' as const },
  { id: 'cookies', label: 'Cookie Policy', to: '/cookies' as const },
];

export function LegalShell({
  pageId,
  headings,
  effectiveDate = 'November 27, 2026',
  children,
}: {
  pageId: 'privacy' | 'terms' | 'cookies';
  headings: DocHeading[];
  effectiveDate?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-neutral-900 selection:bg-[#d95a2b] selection:text-white font-sans antialiased flex flex-col justify-between">
      <LinkletterNavbar />

      <div className="flex-1 w-full border-t border-neutral-200/60">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-12 sm:py-16 xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-x-16">
          <main className="min-w-0">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200/70 pb-5">
              <nav aria-label="Legal documents" className="flex flex-wrap items-center gap-1.5">
                {LEGAL_TABS.map((tab) => {
                  const active = tab.id === pageId;
                  return (
                    <Link
                      key={tab.id}
                      to={tab.to}
                      aria-current={active ? 'page' : undefined}
                      className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-[#1c1917] text-white'
                          : 'bg-[#f4f2ee] text-neutral-600 hover:bg-[#eae6df] hover:text-neutral-900'
                      }`}
                    >
                      {tab.label}
                    </Link>
                  );
                })}
              </nav>

              <span className="text-xs text-neutral-400">
                Effective {effectiveDate}
              </span>
            </div>

            <article className="max-w-2xl pb-8">
              {children}
            </article>
          </main>

          <DocsToc key={pageId} pageId={pageId} headings={headings} />
        </div>
      </div>

      <OpnestFooter />
    </div>
  );
}
