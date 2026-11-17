'use client';

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import type { Hackathon } from '@/lib/hackathon-types';
import type { Submission } from '@/lib/open-innovation/types';

const STATUS: Record<Submission['status'], { label: string; tone: string }> = {
  queued: { label: 'Queued', tone: 'text-muted-foreground bg-muted/70' },
  running: { label: 'Agents working', tone: 'text-[#1E66F5] dark:text-blue-400 bg-[#1E66F5]/10' },
  judged: { label: 'Judged', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  failed: { label: 'Incomplete', tone: 'text-destructive bg-destructive/10' },
};

/** Rows visible before the table scrolls */
const VISIBLE_ROWS = 5;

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
      const head = el.querySelector('thead');
      const trs = el.querySelectorAll('tbody tr');
      if (!head || trs.length <= VISIBLE_ROWS) return setMaxHeight(undefined);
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
      <div className="flex items-center gap-3 px-3 py-2.5 border-b border-border/70">
        <div className="relative flex-1 max-w-xs">
          <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
            placeholder="Search projects"
            aria-label="Search projects"
            className="w-full h-8 pl-8 pr-8 rounded-lg border border-border/70 bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 size-5 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <X className="size-3" aria-hidden />
            </button>
          )}
        </div>
        <span className="ml-auto text-xs text-muted-foreground tabular-nums" aria-live="polite">
          {q ? `${rows.length} of ${ranked.length}` : `${ranked.length} ${ranked.length === 1 ? 'project' : 'projects'}`}
        </span>
      </div>

      <div ref={scroller} style={{ maxHeight }} className="relative overflow-auto overscroll-contain">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="text-left text-xs text-muted-foreground shadow-[inset_0_-1px_0_theme(colors.border)]">
              <th className="font-medium py-2.5 pl-4 w-14">Rank</th>
              <th className="font-medium py-2.5">Project</th>
              {judges.map((j) => (
                <th key={j.id} className="font-medium py-2.5 px-2 text-right hidden lg:table-cell whitespace-nowrap">
                  {j.name.replace(/ judge$/i, '')}
                </th>
              ))}
              <th className="font-medium py-2.5 pr-4 text-right">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {rows.map(({ s, stand, rank }) => {
              const hidden = s.status === 'judged' && s.score == null;
              return (
                <tr key={s.id} className="hover:bg-muted/20 transition-[background-color] duration-150">
                  <td className="py-3 pl-4 font-mono tabular-nums text-muted-foreground">{rank != null ? String(rank).padStart(2, '0') : '–'}</td>
                  <td className="py-3 pr-3 min-w-[14rem]">
                    <Link href={`/submissions/${s.id}`} className="font-semibold text-foreground hover:text-[#1E66F5]">
                      {s.teamName}
                    </Link>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className={`h-5 px-2 inline-flex items-center rounded-full text-[11px] font-medium shrink-0 ${
                          stand ? (stand.place === 1 ? 'text-white bg-[#1E66F5]' : 'text-foreground bg-muted') : STATUS[s.status].tone
                        }`}
                      >
                        {stand ? stand.outcome : hidden ? 'In the arena' : STATUS[s.status].label}
                      </span>
                      <span className="text-xs text-muted-foreground line-clamp-1">{s.pitch}</span>
                    </div>
                  </td>
                  {judges.map((j) => (
                    <td key={j.id} className="py-3 px-2 text-right font-mono tabular-nums text-muted-foreground hidden lg:table-cell">
                      {s.judgeScores?.[j.id] ?? '–'}
                    </td>
                  ))}
                  <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-foreground">
                    {hidden ? <span className="font-sans font-normal text-xs text-muted-foreground">Hidden</span> : (s.score ?? '–')}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={judges.length + 3} className="py-10 text-center text-sm text-muted-foreground">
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
