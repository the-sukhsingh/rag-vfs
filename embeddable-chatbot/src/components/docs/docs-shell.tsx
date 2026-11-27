import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
            <svg className="h-[18px] w-[18px] fill-current -translate-y-0.5" viewBox="0 0 24 24" aria-hidden="true">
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

/** A heading counts as current once its top passes this line (below the sticky header). */
const SPY_OFFSET = 120;
/** After a click, the highlight stays put until scrolling has been quiet this long. */
const SETTLE_MS = 160;

/**
 * "On this page". The highlight follows the reader's scroll position, and a click jumps there
 * smoothly without changing the URL (the URL picks the page). While that scroll runs the clicked
 * item stays highlighted, so the indicator moves once instead of stepping through every heading
 * the page passes on the way.
 */
export function DocsToc({ pageId, headings }: { pageId: string; headings: DocHeading[] }) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? '');
  const [bar, setBar] = useState<{ top: number; height: number } | null>(null);
  const [animate, setAnimate] = useState(false);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const lockRef = useRef(false);
  const settleRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (headings.length < 2) return;
    let raf = 0;

    const compute = () => {
      raf = 0;
      if (lockRef.current) return;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = headings[0].id;
      if (atBottom) {
        current = headings[headings.length - 1].id;
      } else {
        for (const h of headings) {
          const el = document.getElementById(h.id);
          if (el && el.getBoundingClientRect().top <= SPY_OFFSET) current = h.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (lockRef.current) {
        // A programmatic jump is running: release once it has stopped moving.
        window.clearTimeout(settleRef.current);
        settleRef.current = window.setTimeout(() => {
          lockRef.current = false;
        }, SETTLE_MS);
        return;
      }
      if (!raf) raf = requestAnimationFrame(compute);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    compute();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(settleRef.current);
      lockRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- headings change with pageId
  }, [pageId]);

  // Place the indicator on the active item. The first placement is instant; later ones slide.
  useLayoutEffect(() => {
    const el = itemRefs.current.get(activeId);
    if (!el) return;
    setBar({ top: el.offsetTop, height: el.offsetHeight });
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, [activeId]);

  if (headings.length < 2) return null;

  const jump = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    lockRef.current = true;
    setActiveId(id);
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    // If the page is already there no scroll event fires, so release on a timer as well.
    window.clearTimeout(settleRef.current);
    settleRef.current = window.setTimeout(() => {
      lockRef.current = false;
    }, 500);
  };

  return (
    <nav aria-label="On this page" className="sticky top-14 hidden h-fit py-14 xl:block">
      <p className="text-[12px] font-medium text-neutral-400">On this page</p>
      <div className="relative mt-3">
        {/* Track, and the one indicator that slides between items */}
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-neutral-200" />
        {bar && (
          <span
            aria-hidden="true"
            className={`absolute left-0 w-px bg-[#d95829] will-change-transform motion-reduce:transition-none ${
              animate ? 'transition-[transform,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''
            }`}
            style={{ height: bar.height, transform: `translateY(${bar.top}px)` }}
          />
        )}
        <ul>
          {headings.map((h) => {
            const active = h.id === activeId;
            return (
              <li
                key={h.id}
                ref={(el) => {
                  if (el) itemRefs.current.set(h.id, el);
                  else itemRefs.current.delete(h.id);
                }}
              >
                <button
                  type="button"
                  onClick={() => jump(h.id)}
                  aria-current={active ? 'location' : undefined}
                  className={`block w-full cursor-pointer py-1.5 pl-4 pr-2 text-left text-[13px] leading-5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                    active ? 'text-neutral-900' : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  {h.title}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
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
