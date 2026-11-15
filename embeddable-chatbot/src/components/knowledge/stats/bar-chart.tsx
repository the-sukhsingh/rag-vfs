import React, { useRef } from 'react';

export interface BarDatum {
  key: string | number;
  /** Bar height as a fraction 0..1. null draws an empty-bucket baseline. */
  height: number | null;
}

interface BarChartProps {
  data: BarDatum[];
  /** Highlighted bar (hover or keyboard), or null. */
  activeIndex: number | null;
  onActiveChange: (index: number | null) => void;
  /** Accessible name, e.g. "Queries per bucket, past 30 days". */
  label: string;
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
export function BarChart({ data, activeIndex, onActiveChange, label }: BarChartProps) {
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
      className="relative flex h-12 w-full items-end gap-[3px] cursor-default rounded-md outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-4"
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
                emphasised
                  ? 'bg-neutral-900'
                  : empty
                  ? 'bg-neutral-100'
                  : isActive
                  ? 'bg-neutral-900'
                  : 'bg-neutral-200'
              }`}
            />
          </div>
        );
      })}
    </div>
  );
}
