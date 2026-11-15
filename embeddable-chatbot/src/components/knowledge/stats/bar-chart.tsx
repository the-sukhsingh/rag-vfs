import React, { useRef } from 'react';

export interface BarDatum {
  key: string | number;
  /** Bar height as a fraction 0..1. null draws an empty-bucket baseline. */
  height: number | null;
}

export type BarTone = 'sky' | 'amber' | 'teal' | 'violet';

// Calm, low-saturation pairs: resting bars, and the emphasised bar (newest or inspected).
// Full class strings so Tailwind can see them.
const TONES: Record<BarTone, { rest: string; strong: string; empty: string }> = {
  sky: { rest: 'bg-sky-200/70', strong: 'bg-sky-400', empty: 'bg-sky-100/70' },
  amber: { rest: 'bg-amber-200/70', strong: 'bg-amber-400', empty: 'bg-amber-100/70' },
  teal: { rest: 'bg-teal-200/70', strong: 'bg-teal-400', empty: 'bg-teal-100/70' },
  violet: { rest: 'bg-violet-200/70', strong: 'bg-violet-400', empty: 'bg-violet-100/70' },
};

interface BarChartProps {
  data: BarDatum[];
  /** Highlighted bar (hover or keyboard), or null. */
  activeIndex: number | null;
  onActiveChange: (index: number | null) => void;
  /** Accessible name, e.g. "Queries per bucket, past 30 days". */
  label: string;
  tone?: BarTone;
}

// Data changes animate the bar height (500ms, strong ease-out); hover only
// changes color (150ms). Height is drawn with scaleY so it stays on the compositor.
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const MIN_VISIBLE = 0.06;

/**
 * Compact bar chart with one continuous hit area: the active bar follows the
 * pointer's x position, so moving across bars never flickers through gaps.
 * Focusable as a single control; ←/→/Home/End move between bars.
 */
export function BarChart({ data, activeIndex, onActiveChange, label, tone = 'sky' }: BarChartProps) {
  const colors = TONES[tone];
  const ref = useRef<HTMLDivElement>(null);
  const count = data.length;
  const lastIndex = count - 1;

  const indexAt = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || count === 0) return null;
    const i = Math.floor(((clientX - rect.left) / rect.width) * count);
    return Math.min(lastIndex, Math.max(0, i));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const current = activeIndex ?? lastIndex;
    const next =
      e.key === 'ArrowLeft'
        ? Math.max(0, current - 1)
        : e.key === 'ArrowRight'
        ? Math.min(lastIndex, current + 1)
        : e.key === 'Home'
        ? 0
        : e.key === 'End'
        ? lastIndex
        : null;
    if (next !== null) {
      e.preventDefault();
      onActiveChange(next);
    }
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={`${label}. Use the arrow keys to read each bar.`}
      tabIndex={0}
      onPointerMove={(e) => onActiveChange(indexAt(e.clientX))}
      onPointerLeave={() => onActiveChange(null)}
      onFocus={() => onActiveChange(activeIndex ?? lastIndex)}
      onBlur={() => onActiveChange(null)}
      onKeyDown={onKeyDown}
      className="relative flex h-9 w-full items-end gap-[3px] cursor-default rounded-md outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-4 focus-visible:ring-offset-neutral-50"
    >
      {data.map((d, i) => {
        const empty = d.height === null || d.height === 0;
        const scale = empty ? MIN_VISIBLE : Math.max(MIN_VISIBLE, Math.min(1, d.height!));
        const isActive = activeIndex === i;
        // At rest the newest bucket is emphasised; while inspecting, only the active bar is.
        const emphasised = activeIndex === null ? i === lastIndex && !empty : isActive;
        return (
          <div key={d.key} aria-hidden className="h-full flex-1">
            <div
              style={{
                transform: `scaleY(${scale})`,
                transition: `transform 500ms ${EASE_OUT}, background-color 150ms ease`,
              }}
              className={`h-full w-full origin-bottom rounded-[3px] motion-reduce:!transition-none ${
                emphasised || isActive ? colors.strong : empty ? colors.empty : colors.rest
              }`}
            />
          </div>
        );
      })}
    </div>
  );
}
