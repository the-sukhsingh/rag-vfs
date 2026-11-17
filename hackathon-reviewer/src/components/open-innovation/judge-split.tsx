'use client';

import { useState } from 'react';
import { TextMorph } from 'torph/react';
import type { JudgePersona } from '@/lib/open-innovation/types';

// Hover feedback: under 150ms with a strong ease-out, so it keeps up as the pointer sweeps the list.
// Arbitrary properties instead of `ease-[…]`, which Tailwind 3 flags as ambiguous.
const EASE = '[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]';
const FADE = `transition-opacity duration-150 ${EASE}`;

/**
 * The judge panel as one score-split bar plus a row per judge.
 *
 * Width is the only thing that encodes weight: every segment is the same
 * blue, so a lighter segment can never be misread as a smaller say. Pointing
 * at a row (or a segment) keeps that judge lit and mutes the rest.
 */
export function JudgeSplit({ judges }: { judges: JudgePersona[] }) {
  const [active, setActive] = useState<string | null>(null);
  const total = judges.reduce((n, j) => n + j.weight, 0) || 1;
  const share = (j: JudgePersona) => Math.round((j.weight / total) * 100);
  const equal = judges.every((j) => j.weight === judges[0]?.weight);
  const label = (j: JudgePersona) => j.name.replace(/ judge$/i, '');

  // Mouse only: on touch a tap would leave the highlight stuck on
  const enter = (id: string) => (e: React.PointerEvent) => e.pointerType === 'mouse' && setActive(id);
  const leave = (e: React.PointerEvent) => e.pointerType === 'mouse' && setActive(null);
  const dim = (id: string) => active !== null && active !== id;
  const lit = judges.find((j) => j.id === active);
  const caption = lit ? `${label(lit)} · ${share(lit)}% of the score` : equal ? 'Every judge counts the same' : 'Weighted by the organizers';

  return (
    <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
      <div className="px-4 pt-4 pb-3.5 space-y-2.5">
        <div className="flex items-baseline justify-between gap-3 text-xs">
          <span className="font-medium text-foreground">Score split</span>
          {/* Names the lit judge, so the change never relies on motion alone */}
          <span className="text-muted-foreground tabular-nums whitespace-nowrap" aria-live="polite">
            {/* Shared letters slide to their new place and digits roll; critically damped, no bounce */}
            <TextMorph ease={{ stiffness: 320, damping: 36 }}>{caption}</TextMorph>
          </span>
        </div>
        <div className="flex h-2 gap-1" role="img" aria-label={judges.map((j) => `${label(j)} ${share(j)}%`).join(', ')} onPointerLeave={leave}>
          {judges.map((j) => (
            <span
              key={j.id}
              onPointerEnter={enter(j.id)}
              className={`h-full rounded-full bg-[#1E66F5] transition-[opacity,transform] duration-150 ${EASE} ${dim(j.id) ? 'opacity-20' : 'opacity-100'} ${
                active === j.id ? 'motion-safe:scale-y-[1.35]' : ''
              }`}
              style={{ flexGrow: Math.max(j.weight, 0.001), flexBasis: 0 }}
            />
          ))}
        </div>
      </div>

      <ul className="divide-y divide-border/60 border-t border-border/60" onPointerLeave={leave}>
        {judges.map((j) => (
          <li
            key={j.id}
            tabIndex={0}
            onPointerEnter={enter(j.id)}
            onFocus={() => setActive(j.id)}
            onBlur={() => setActive(null)}
            className={`grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[10rem_minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 px-4 py-3 outline-none focus-visible:bg-muted/40 transition-[background-color] duration-150 ${EASE} ${
              active === j.id ? 'bg-muted/30' : ''
            }`}
          >
            <span className={`text-sm font-medium text-foreground ${FADE} ${dim(j.id) ? 'opacity-50' : ''}`}>{label(j)}</span>
            <span className={`order-3 col-span-2 sm:order-none sm:col-span-1 text-xs text-muted-foreground leading-relaxed ${FADE} ${dim(j.id) ? 'opacity-50' : ''}`}>
              {j.criteria.join(', ')}
            </span>
            <span
              className={`text-sm tabular-nums transition-[color,opacity] duration-150 ${EASE} ${active === j.id ? 'text-foreground' : 'text-muted-foreground'} ${
                dim(j.id) ? 'opacity-50' : ''
              }`}
            >
              {share(j)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
