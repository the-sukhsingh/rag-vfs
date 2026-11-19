import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DOC_NAV, DOC_PAGES, docSearch, type DocHeading } from './docs-nav';

const NAV_LINK =
  'block rounded-lg px-3 py-1.5 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900';

export function DocsHeader() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-neutral-200/60 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 text-neutral-900 transition-opacity hover:opacity-80">
            <svg className="h-[18px] w-[18px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
            </svg>
            <span className="font-serif text-lg font-medium tracking-tight">Docket</span>
          </Link>
          <span aria-hidden="true" className="h-4 w-px bg-neutral-200" />
          <span className="text-sm text-neutral-500">Docs</span>
        </div>

        <Link
          to="/knowledge"
          className="inline-flex h-8 items-center rounded-full bg-[#1c1917] px-4 text-xs font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-[#2c2825] active:scale-[0.96]"
        >
          Open Studio
        </Link>
      </div>
    </header>
  );
}

/** Left navigation on desktop; a scrolling row of pills on small screens. */
export function DocsNav({ activeId }: { activeId: string }) {
  return (
    <>
      <nav aria-label="Documentation" className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto py-10 pr-2 md:block">
        <div className="space-y-7">
          {DOC_NAV.map((group) => (
            <div key={group.label}>
              <p className="px-3 text-[12px] font-medium text-neutral-400">{group.label}</p>
              <ul className="mt-2 space-y-0.5">
                {group.pages.map((page) => {
                  const active = page.id === activeId;
                  return (
                    <li key={page.id}>
                      <Link
                        to="/docs"
                        search={docSearch(page.id)}
                        aria-current={active ? 'page' : undefined}
                        className={`${NAV_LINK} ${
                          active
                            ? 'bg-neutral-100 font-medium text-neutral-900'
                            : 'text-neutral-500 hover:text-neutral-900'
                        }`}
                      >
                        {page.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <nav aria-label="Documentation" className="-mx-4 overflow-x-auto px-4 pt-5 md:hidden">
        <ul className="flex w-max gap-1.5">
          {DOC_PAGES.map((page) => {
            const active = page.id === activeId;
            return (
              <li key={page.id}>
                <Link
                  to="/docs"
                  search={docSearch(page.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex h-8 items-center rounded-full px-3.5 text-[13px] transition-colors duration-150 ${
                    active ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {page.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

/** "On this page": jumps to a heading without changing the URL hash, which selects the page. */
export function DocsToc({ pageId, headings }: { pageId: string; headings: DocHeading[] }) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? '');

  useEffect(() => {
    setActiveId(headings[0]?.id ?? '');
    const targets = headings.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = headings.find((h) => visible.has(h.id));
        if (first) setActiveId(first.id);
      },
      { rootMargin: '-80px 0px -65% 0px' }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- headings change with pageId
  }, [pageId]);

  if (headings.length < 2) return null;

  const jump = (id: string) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setActiveId(id);
  };

  return (
    <nav aria-label="On this page" className="sticky top-14 hidden h-fit py-14 xl:block">
      <p className="text-[12px] font-medium text-neutral-400">On this page</p>
      <ul className="mt-3 space-y-2 border-l border-neutral-200">
        {headings.map((h) => {
          const active = h.id === activeId;
          return (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => jump(h.id)}
                className={`-ml-px block w-full cursor-pointer border-l py-0.5 pl-3 text-left text-[13px] leading-5 transition-colors duration-150 ${
                  active
                    ? 'border-[#d95829] text-neutral-900'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {h.title}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function DocsPager({ pageId }: { pageId: string }) {
  const i = DOC_PAGES.findIndex((p) => p.id === pageId);
  const prev = i > 0 ? DOC_PAGES[i - 1] : null;
  const next = i >= 0 && i < DOC_PAGES.length - 1 ? DOC_PAGES[i + 1] : null;

  const cell =
    'group flex flex-1 flex-col rounded-2xl border border-neutral-200 px-5 py-4 transition-colors duration-150 hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900';

  return (
    <div className="mt-16 flex flex-col gap-3 border-t border-neutral-200/70 pt-8 sm:flex-row">
      {prev ? (
        <Link to="/docs" search={docSearch(prev.id)} className={cell}>
          <span className="flex items-center gap-1.5 text-[12px] text-neutral-400">
            <ArrowLeft className="h-3 w-3" strokeWidth={2} /> Previous
          </span>
          <span className="mt-1 text-[15px] font-medium text-neutral-900">{prev.title}</span>
        </Link>
      ) : (
        <span className="hidden flex-1 sm:block" />
      )}
      {next ? (
        <Link to="/docs" search={docSearch(next.id)} className={`${cell} sm:items-end sm:text-right`}>
          <span className="flex items-center gap-1.5 text-[12px] text-neutral-400">
            Next <ArrowRight className="h-3 w-3" strokeWidth={2} />
          </span>
          <span className="mt-1 text-[15px] font-medium text-neutral-900">{next.title}</span>
        </Link>
      ) : (
        <span className="hidden flex-1 sm:block" />
      )}
    </div>
  );
}
