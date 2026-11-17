'use client';

import { useState } from 'react';
import { ChevronDown, Minus, Plus } from 'lucide-react';
import { TextMorph } from 'torph/react';
import { Markdown } from '@/components/open-innovation/markdown';
import type { JudgeVerdict } from '@/lib/open-innovation/types';

const EASE = '[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]';
const FADE = `transition-opacity duration-150 ${EASE}`;
const round1 = (n: number) => Math.round(n * 10) / 10;

export interface BreakdownJudge {
  id: string;
  name: string;
  weight: number;
  verdict: JudgeVerdict | null;
}

/**
 * How the score was reached, judge by judge.
 *
 * The points bar is the whole explanation at a glance: each segment is the
 * points one judge contributed (its score times its share of the panel), and
 * the empty rest of the track is what the project lost. Rows expand into each
 * judge's criteria, reasoning, strengths and concerns.
 */
export function JudgingBreakdown({ judges, score, explanation }: { judges: BreakdownJudge[]; score: number | null; explanation?: string | null }) {
  const [hover, setHover] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  // Shares are renormalised over the judges that scored, exactly as the final score is computed
  const scored = judges.filter((j) => j.verdict?.score != null && j.weight > 0);
  const totalWeight = scored.reduce((n, j) => n + j.weight, 0) || 1;
  const rows = judges.map((j) => {
    const s = j.verdict?.score ?? null;
    const share = s != null && j.weight > 0 ? j.weight / totalWeight : 0;
    return { ...j, s, share, points: s != null ? round1(s * share) : null };
  });
  const label = (name: string) => name.replace(/ judge$/i, '');

  // Every criterion that cost points, ranked by its effect on the final score
  const losses = rows
    .flatMap((r) => {
      const crit = r.verdict?.criteria ?? [];
      return crit
        .filter((c) => c.score < 10)
        .map((c) => ({ judge: label(r.name), criterion: c.name, score: c.score, note: c.note, cost: round1(((10 - c.score) / crit.length) * 10 * r.share) }));
    })
    .sort((a, b) => b.cost - a.cost);
  const topLosses = losses.slice(0, 5);

  const lit = rows.find((r) => r.id === (hover ?? open));
  const dim = (id: string) => !!lit && lit.id !== id;
  const enter = (id: string) => (e: React.PointerEvent) => e.pointerType === 'mouse' && setHover(id);
  const leave = (e: React.PointerEvent) => e.pointerType === 'mouse' && setHover(null);
  const caption = lit
    ? lit.s == null
      ? `${label(lit.name)} · no score`
      : `${label(lit.name)} · ${lit.s} × ${Math.round(lit.share * 100)}% = ${lit.points} points`
    : score != null
      ? `${score} of 100 points`
      : 'No score yet';

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <div className="px-4 pt-4 pb-3.5 space-y-2.5">
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="font-medium text-foreground">Points by judge</span>
            <span className="text-muted-foreground tabular-nums whitespace-nowrap truncate" aria-live="polite">
              <TextMorph ease={{ stiffness: 320, damping: 36 }}>{caption}</TextMorph>
            </span>
          </div>
          {/* Segments sum to the score; the empty track after them is the points lost */}
          <div className="flex h-2 gap-1 rounded-full bg-muted/70" role="img" aria-label={rows.map((r) => `${label(r.name)} ${r.points ?? 'no score'} points`).join(', ')} onPointerLeave={leave}>
            {rows.map((r) =>
              r.points ? (
                <span
                  key={r.id}
                  onPointerEnter={enter(r.id)}
                  className={`h-full rounded-full bg-[#1E66F5] shrink-0 transition-[opacity,transform] duration-150 ${EASE} ${dim(r.id) ? 'opacity-20' : ''} ${lit?.id === r.id ? 'motion-safe:scale-y-[1.35]' : ''}`}
                  style={{ width: `${r.points}%` }}
                />
              ) : null,
            )}
          </div>
          <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>0</span>
            <span>100</span>
          </div>
        </div>

        <ul className="divide-y divide-border/60 border-t border-border/60" onPointerLeave={leave}>
          {rows.map((r) => {
            const isOpen = open === r.id;
            const v = r.verdict;
            return (
              <li key={r.id} onPointerEnter={enter(r.id)}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : r.id)}
                  onFocus={() => setHover(r.id)}
                  onBlur={() => setHover(null)}
                  aria-expanded={isOpen}
                  className={`w-full grid grid-cols-[minmax(0,1fr)_auto_auto] sm:grid-cols-[10rem_minmax(0,1fr)_auto_auto] items-center gap-x-4 gap-y-0.5 px-4 py-3 text-left outline-none focus-visible:bg-muted/40 transition-[background-color] duration-150 ${EASE} ${
                    lit?.id === r.id ? 'bg-muted/30' : ''
                  }`}
                >
                  <span className={`text-sm font-medium text-foreground truncate ${FADE} ${dim(r.id) ? 'opacity-50' : ''}`}>{label(r.name)}</span>
                  <span className={`hidden sm:block text-xs text-muted-foreground truncate ${FADE} ${dim(r.id) ? 'opacity-50' : ''}`}>
                    {v?.error ? 'No score: ' + v.error : v?.summary || '\u00a0'}
                  </span>
                  <span className={`text-right tabular-nums ${FADE} ${dim(r.id) ? 'opacity-50' : ''}`}>
                    <span className="text-sm font-semibold text-foreground">{r.s ?? '–'}</span>
                    <span className="text-xs text-muted-foreground">/100</span>
                  </span>
                  <ChevronDown className={`size-4 text-muted-foreground transition-transform duration-200 ${EASE} ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                </button>

                {isOpen && v && (
                  <div className="px-4 pb-5 pt-1 space-y-5 animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:slide-in-from-top-0">
                    {v.error ? (
                      <p className="text-sm text-destructive">{v.error}</p>
                    ) : (
                      <>
                        <ul className="space-y-3">
                          {v.criteria.map((c) => (
                            <li key={c.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1">
                              <span className="text-sm text-foreground">{c.name}</span>
                              <span className="flex items-center gap-2.5">
                                <span className="flex gap-0.5" aria-hidden>
                                  {Array.from({ length: 10 }, (_, k) => (
                                    <span key={k} className={`h-2.5 w-1.5 rounded-full ${k < c.score ? 'bg-[#1E66F5]' : 'bg-muted'}`} />
                                  ))}
                                </span>
                                <span className="w-9 text-right text-sm tabular-nums text-foreground">{c.score}/10</span>
                              </span>
                              <span className="col-span-2 text-xs text-muted-foreground leading-relaxed">{c.note}</span>
                            </li>
                          ))}
                        </ul>
                        {v.summary && <p className="text-sm text-muted-foreground leading-relaxed sm:hidden">{v.summary}</p>}
                        {(v.strengths.length > 0 || v.concerns.length > 0) && (
                          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                            {[
                              { title: 'Strengths', items: v.strengths, Icon: Plus, tone: 'text-emerald-600 dark:text-emerald-400' },
                              { title: 'Concerns', items: v.concerns, Icon: Minus, tone: 'text-amber-600 dark:text-amber-400' },
                            ].map(({ title, items, Icon, tone }) =>
                              items.length ? (
                                <div key={title} className="space-y-1.5">
                                  <div className="text-xs font-medium text-foreground">{title}</div>
                                  <ul className="space-y-1">
                                    {items.map((s) => (
                                      <li key={s} className="flex gap-2 text-xs text-muted-foreground leading-relaxed">
                                        <Icon className={`size-3.5 shrink-0 mt-px ${tone}`} aria-hidden />
                                        {s}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ) : null,
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {topLosses.length > 0 && (
        <section className="space-y-3" aria-labelledby="lost-h">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="lost-h" className="text-sm font-semibold text-foreground">
              Where points were lost
            </h3>
            {score != null && <span className="text-xs text-muted-foreground tabular-nums">{round1(100 - score)} points in total</span>}
          </div>
          <ol className="rounded-xl border border-border/70 bg-card divide-y divide-border/60">
            {topLosses.map((l) => (
              <li key={`${l.judge}-${l.criterion}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 px-4 py-3">
                <span className="text-sm text-foreground">
                  {l.criterion} <span className="text-muted-foreground">· {l.judge}, {l.score}/10</span>
                </span>
                <span className="text-sm tabular-nums text-foreground">−{l.cost}</span>
                <span className="col-span-2 text-xs text-muted-foreground leading-relaxed">{l.note}</span>
              </li>
            ))}
          </ol>
          {losses.length > topLosses.length && <p className="text-xs text-muted-foreground">Smaller losses are listed under each judge above.</p>}
        </section>
      )}

      {explanation && (
        <section className="space-y-3" aria-labelledby="plain-h">
          <h3 id="plain-h" className="text-sm font-semibold text-foreground">
            In plain words
          </h3>
          <div className="rounded-xl border border-border/70 bg-card p-4">
            <Markdown text={explanation} />
          </div>
        </section>
      )}
    </div>
  );
}
