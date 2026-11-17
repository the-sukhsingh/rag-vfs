'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { TextMorph } from 'torph/react';
import type { Hackathon } from '@/lib/hackathon-types';
import type { Submission } from '@/lib/open-innovation/types';

const STATUS: Record<Submission['status'], { label: string; tone: string }> = {
  queued: { label: 'Queued', tone: 'text-muted-foreground bg-muted' },
  running: { label: 'Reviewing', tone: 'text-[#1E66F5] bg-[#1E66F5]/10' },
  judged: { label: 'Judged', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  failed: { label: 'Incomplete', tone: 'text-destructive bg-destructive/10' },
};

/** Rows visible before the table scrolls */
const VISIBLE_ROWS = 5;
const EASE = '[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]';

/**
 * Each judge's score as a small bar, so a project's profile reads at a glance.
 *
 * Pointing anywhere in the bar area, gaps included, opens one tooltip for the
 * nearest bar. Moving along the bars slides it across and morphs its text,
 * rather than closing and reopening a tooltip per bar.
 */
function JudgeBars({ judges, scores }: { judges: Hackathon['config']['judges']; scores: Submission['judgeScores'] }) {
  const group = useRef<HTMLSpanElement>(null);
  const [tip, setTip] = useState<{ i: number; x: number; y: number; fresh: boolean } | null>(null);
  const open = tip !== null;

  // A fixed tooltip would drift from its bar on scroll: close it instead
  useEffect(() => {
    if (!open) return;
    const close = () => setTip(null);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  if (!scores) {
    return (
      <span className="text-xs text-muted-foreground" title="Hidden while the project is in the arena">
        Hidden
      </span>
    );
  }
  const name = (j: Hackathon['config']['judges'][number]) => j.name.replace(/ judge$/i, '');
  const label = judges.map((j) => `${name(j)} ${scores[j.id] ?? 'no score'}`).join(', ');

  const point = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !group.current) return;
    const bars = [...group.current.children] as HTMLElement[];
    // Nearest bar to the pointer, so the gaps between bars still count
    let best = 0;
    let dist = Infinity;
    bars.forEach((b, k) => {
      const r = b.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      if (d < dist) {
        dist = d;
        best = k;
      }
    });
    const r = bars[best].getBoundingClientRect();
    const g = group.current.getBoundingClientRect();
    setTip((t) => (t?.i === best ? t : { i: best, x: r.left + r.width / 2, y: g.top, fresh: t === null }));
  };

  const active = tip ? judges[tip.i] : null;
  const value = active ? scores[active.id] : null;

  return (
    <>
      <span
        ref={group}
        className="inline-flex items-end gap-1 h-6 py-0.5 -my-0.5 px-1 -mx-1 cursor-default"
        role="img"
        aria-label={label}
        onPointerMove={point}
        onPointerEnter={point}
        onPointerLeave={() => setTip(null)}
      >
        {judges.map((j, k) => {
          const v = scores[j.id];
          return (
            <span
              key={j.id}
              className={`relative w-1.5 h-full rounded-full bg-muted overflow-hidden transition-opacity duration-150 ${EASE} ${tip && tip.i !== k ? 'opacity-40' : ''}`}
            >
              {v != null && <span className="absolute inset-x-0 bottom-0 rounded-full bg-[#1E66F5]" style={{ height: `${Math.max(8, v)}%` }} />}
            </span>
          );
        })}
      </span>

      {tip &&
        active &&
        createPortal(
          <div
            role="tooltip"
            style={{ transform: `translate3d(${tip.x}px, ${tip.y - 8}px, 0) translate(-50%, -100%)` }}
            // First open: no slide in from the corner. After that it glides between bars
            className={`fixed left-0 top-0 z-[70] pointer-events-none ${tip.fresh ? '' : `transition-transform duration-150 ${EASE}`}`}
          >
            <div className="animate-in fade-in-0 zoom-in-[0.97] duration-150 motion-reduce:zoom-in-100 origin-bottom rounded-lg bg-foreground text-background px-2.5 py-1.5 shadow-lg whitespace-nowrap">
              <div className="flex items-baseline gap-2 text-xs">
                <TextMorph ease={{ stiffness: 320, damping: 36 }} className="font-medium">
                  {name(active)}
                </TextMorph>
                <TextMorph ease={{ stiffness: 320, damping: 36 }} className="tabular-nums opacity-70">
                  {value == null ? 'no score' : `${value}/100`}
                </TextMorph>
              </div>
            </div>
            <span aria-hidden className="absolute left-1/2 -bottom-1 -translate-x-1/2 size-2 rotate-45 bg-foreground rounded-[1px]" />
          </div>,
          document.body,
        )}
    </>
  );
}

/**
 * Ranked submissions for one hackathon, searchable, showing the top five and
 * scrolling for the rest. Scores are already redacted by the caller where hidden.
 */
export function SubmissionsBoard({
  hackathon,
  submissions,
  standings,
}: {
  hackathon: Hackathon;
  submissions: Submission[];
  /** Set once the arena has a champion: places follow the tournament, not the raw score */
  standings?: Record<string, { place: number; outcome: string }> | null;
}) {
  const [query, setQuery] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);
  const judges = hackathon.config.judges;

  // Rank the full list once, so a search never renumbers the projects it shows
  const ranked = useMemo(() => {
    const sorted = [...submissions].sort((a, b) => {
      const pa = standings?.[a.id]?.place ?? Infinity;
      const pb = standings?.[b.id]?.place ?? Infinity;
      return pa - pb || (b.score ?? -1) - (a.score ?? -1) || b.createdAt.localeCompare(a.createdAt);
    });
    let n = 0;
    return sorted.map((s) => {
      const stand = standings?.[s.id];
      if (!standings && s.score != null) n++;
      const rank = stand ? stand.place : !standings && s.score != null ? n : null;
      return { s, stand, rank };
    });
  }, [submissions, standings]);

  const q = query.trim().toLowerCase();
  const rows = q ? ranked.filter(({ s }) => `${s.teamName} ${s.pitch}`.toLowerCase().includes(q)) : ranked;

  // Height of the header plus the first five rows, measured so it holds at every width
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => {
      const trs = el.querySelectorAll('tbody tr');
      if (trs.length <= VISIBLE_ROWS) return setMaxHeight(undefined);
      const last = trs[VISIBLE_ROWS - 1] as HTMLElement;
      setMaxHeight(last.offsetTop + last.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rows.length]);

  if (ranked.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-1">
        <p className="text-sm font-medium text-foreground">No projects yet</p>
        <p className="text-sm text-muted-foreground">Submitted projects appear here as soon as their review starts.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border/60">
        <div className="relative w-full max-w-60">
          <Search className="size-3.5 text-muted-foreground absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
            placeholder="Search projects"
            aria-label="Search projects"
            className="w-full h-8 pl-6 pr-7 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/30 focus-visible:ring-offset-4 focus-visible:ring-offset-card [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-0 top-1/2 -translate-y-1/2 size-6 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <X className="size-3" aria-hidden />
            </button>
          )}
        </div>
        <span className="ml-auto text-xs text-muted-foreground tabular-nums whitespace-nowrap" aria-live="polite">
          {q ? `${rows.length} of ${ranked.length}` : `${ranked.length} ${ranked.length === 1 ? 'project' : 'projects'}`}
        </span>
      </div>

      {/* Contain overscroll only when the table really scrolls; otherwise the wheel must still move the page */}
      <div ref={scroller} style={{ maxHeight }} className={`relative overflow-auto ${maxHeight ? 'overscroll-contain' : ''}`}>
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="text-left text-xs text-muted-foreground shadow-[inset_0_-1px_0_theme(colors.border)]">
              <th scope="col" className="font-medium py-2 pl-4 pr-2 w-12">
                <span className="sr-only">Rank</span>
                <span aria-hidden>#</span>
              </th>
              <th scope="col" className="font-medium py-2 pr-4">Project</th>
              <th scope="col" className="font-medium py-2 pr-6 hidden md:table-cell">
                Judges
              </th>
              <th scope="col" className="font-medium py-2 pr-4 text-right w-24">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {rows.map(({ s, stand, rank }) => {
              const hidden = s.status === 'judged' && s.score == null;
              const first = rank === 1;
              return (
                <tr key={s.id} className={`group hover:bg-muted/30 transition-[background-color] duration-150 ${EASE}`}>
                  <td className={`py-3.5 pl-4 pr-2 align-top tabular-nums text-sm ${first ? 'text-[#1E66F5] font-semibold' : 'text-muted-foreground'}`}>{rank ?? '–'}</td>
                  <td className="py-3.5 pr-4 align-top min-w-[12rem]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Link
                        href={`/submissions/${s.id}`}
                        className="font-medium text-foreground truncate hover:text-[#1E66F5] transition-[color] duration-150"
                      >
                        {s.teamName}
                      </Link>
                      {(stand || s.status !== 'judged' || hidden) && (
                        <span
                          className={`h-5 px-1.5 inline-flex items-center rounded-md text-[11px] font-medium shrink-0 ${
                            stand ? (stand.place === 1 ? 'text-[#1E66F5] bg-[#1E66F5]/10' : 'text-muted-foreground bg-muted') : hidden ? 'text-muted-foreground bg-muted' : STATUS[s.status].tone
                          }`}
                        >
                          {stand ? stand.outcome : hidden ? 'In the arena' : STATUS[s.status].label}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{s.pitch}</p>
                  </td>
                  <td className="py-3.5 pr-6 align-middle hidden md:table-cell">
                    {s.status === 'judged' ? <JudgeBars judges={judges} scores={s.judgeScores} /> : <span className="text-xs text-muted-foreground">–</span>}
                  </td>
                  <td className="py-3.5 pr-4 align-middle text-right whitespace-nowrap">
                    {hidden ? (
                      <span className="text-xs text-muted-foreground">Hidden</span>
                    ) : s.score != null ? (
                      <span className="tabular-nums">
                        <span className="text-base font-semibold text-foreground">{s.score}</span>
                        <span className="text-xs text-muted-foreground"> /100</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">–</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                  No project matches “{query.trim()}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
