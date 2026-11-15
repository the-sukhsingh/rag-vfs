'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { GroupItem } from '../../knowledge-data';
import { GroupTab } from '../group-detail-view';

export interface GroupDetailHeaderProps {
  activeGroup: GroupItem;
  currentTab: 'docs' | 'keys' | 'analytics' | 'chats' | 'settings';
  onSelectGroupTab: (tab: GroupTab) => void;
  onBackToDashboard: () => void;
}

const TABS = [
  { id: 'docs', label: 'Docs' },
  { id: 'keys', label: 'Keys' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'chats', label: 'Chats' },
  { id: 'settings', label: 'Settings' },
] as const;

type TabId = (typeof TABS)[number]['id'];

// The pill's edge facing the mouse stretches in proportion to how far the
// mouse is from the pill, measured anywhere across the whole tab track.
// Small on purpose: STRETCH_PER_PX is gentle and STRETCH_MAX_PX caps it so the
// pill reads as "pulled", never as detached from its tab.
const STRETCH_PER_PX = 0.06;
const STRETCH_MAX_PX = 14;

type Stretch = { side: 'left' | 'right'; px: number } | null;

// Heavier, slightly underdamped spring (damping ratio ~0.65): a little
// overshoot when the pill lands, and it keeps velocity if interrupted mid-move.
const PILL_SPRING = { type: 'spring', mass: 1.2, stiffness: 380, damping: 28 } as const;

export function GroupDetailHeader({
  activeGroup,
  currentTab,
  onSelectGroupTab,
  onBackToDashboard,
}: GroupDetailHeaderProps) {
  const reduceMotion = useReducedMotion();
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const [stretch, setStretch] = useState<Stretch>(null);
  const [rects, setRects] = useState<Partial<Record<TabId, { left: number; width: number }>>>({});
  const trackRef = useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = useState(0);

  // Measure every tab so the pill can animate between exact widths.
  useLayoutEffect(() => {
    const measure = () => {
      const next: Partial<Record<TabId, { left: number; width: number }>> = {};
      for (const t of TABS) {
        const el = tabRefs.current[t.id];
        if (el) next[t.id] = { left: el.offsetLeft, width: el.offsetWidth };
      }
      setRects(next);
      if (trackRef.current) setTrackWidth(trackRef.current.clientWidth);
    };
    measure();

    const observer = new ResizeObserver(measure);
    for (const t of TABS) {
      const el = tabRefs.current[t.id];
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const activeRect = rects[currentTab];

  // Pill geometry as two independent edges. Only the edge facing the mouse
  // changes, so the opposite edge's value (and spring) is never touched.
  let pillLeft = activeRect?.left ?? 0;
  let pillRightGap = activeRect ? trackWidth - (activeRect.left + activeRect.width) : 0;
  if (activeRect && stretch) {
    if (stretch.side === 'right') pillRightGap -= stretch.px;
    else pillLeft -= stretch.px;
  }

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Mouse only: touch has no hover and keyboard navigation shouldn't animate.
    if (e.pointerType !== 'mouse' || reduceMotion || !activeRect || !trackRef.current) return;
    const track = trackRef.current;
    const x = e.clientX - track.getBoundingClientRect().left - track.clientLeft;
    const distRight = x - (activeRect.left + activeRect.width);
    const distLeft = activeRect.left - x;

    let next: Stretch = null;
    if (distRight > 0) {
      next = { side: 'right', px: Math.min(STRETCH_MAX_PX, Math.round(distRight * STRETCH_PER_PX)) };
    } else if (distLeft > 0) {
      next = { side: 'left', px: Math.min(STRETCH_MAX_PX, Math.round(distLeft * STRETCH_PER_PX)) };
    }
    // Rounded to whole px so we only re-render when the target actually changes.
    setStretch((prev) =>
      prev?.side === next?.side && prev?.px === next?.px ? prev : next
    );
  };

  return (
    <div className="flex flex-col gap-4 pb-6 border-b border-neutral-100">
      {/* Top row: Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-neutral-400">
        <button
          onClick={onBackToDashboard}
          className="flex items-center gap-1.5 hover:text-neutral-900 transition-colors font-medium cursor-pointer"
          title="Back to Platform Dashboard"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Knowledge</span>
        </button>
        <span className="text-neutral-300">/</span>
        <span className="font-medium text-neutral-900">{activeGroup.name}</span>
      </div>

      {/* Title, description & Tab Switcher Pills */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              {activeGroup.name}
            </h1>
            <span className="rounded-full bg-neutral-100 border border-neutral-200/60 px-2.5 py-0.5 text-[11px] font-mono text-neutral-600">
              /{activeGroup.slug}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1 max-w-2xl leading-relaxed">
            {activeGroup.description}
          </p>
        </div>

        {/* Tab Switcher Pills - Fixed h-10 container & h-8 buttons with zero layout shift */}
        <div
          ref={trackRef}
          role="tablist"
          aria-label="Group sections"
          className="relative h-10 inline-flex items-center gap-1 rounded-full bg-neutral-100/90 p-1 border border-neutral-200/60 shrink-0 self-start"
          onPointerMove={handleTrackPointerMove}
          onPointerLeave={() => setStretch(null)}
        >
          {/* Sliding pill: left/right edges spring independently; only the edge facing the mouse stretches */}
          {activeRect && (
            <motion.div
              aria-hidden
              className="absolute top-1 h-8 rounded-full bg-neutral-900 shadow-xs pointer-events-none"
              initial={false}
              animate={{ left: pillLeft, right: pillRightGap }}
              transition={reduceMotion ? { duration: 0 } : PILL_SPRING}
            />
          )}

          {TABS.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              role="tab"
              aria-selected={currentTab === t.id}
              onClick={() => onSelectGroupTab(t.id)}
              className={`relative z-10 h-8 inline-flex items-center justify-center rounded-full px-4 text-xs font-medium transition-[color,transform] duration-150 ease-out active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 ${
                currentTab === t.id
                  ? 'text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
