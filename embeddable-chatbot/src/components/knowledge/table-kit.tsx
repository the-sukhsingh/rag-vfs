import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsUpDown } from 'lucide-react';

/**
 * The one table look for the /knowledge pages (taken from the group Docs table): a white
 * frame with a hairline border, a gray sticky header with chevron sort icons, 12px rows
 * with hairline dividers. Sorting cycles descending -> ascending -> unsorted. Long tables
 * scroll inside a frame capped to the viewport, and page.
 */

// ---------------------------------------------------------------------------
// Sorting
// ---------------------------------------------------------------------------

export type SortDir = 'asc' | 'desc';
export type SortState<K extends string> = { col: K; dir: SortDir } | null;

/** Click cycle per column: descending, then ascending, then back to the data's own order. */
export function useCycleSort<K extends string>(initial: SortState<K> = null) {
  const [sort, setSort] = useState<SortState<K>>(initial);
  const toggle = (col: K) =>
    setSort((s) => (!s || s.col !== col ? { col, dir: 'desc' } : s.dir === 'desc' ? { col, dir: 'asc' } : null));
  return [sort, toggle] as const;
}

/** Sorted copy of `rows`, or `rows` untouched when nothing is sorted. */
export function applySort<T, K extends string>(
  rows: T[],
  sort: SortState<K>,
  compare: (a: T, b: T, col: K) => number
): T[] {
  if (!sort) return rows;
  const sign = sort.dir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => sign * compare(a, b, sort.col));
}

// ---------------------------------------------------------------------------
// Paging
// ---------------------------------------------------------------------------

export const PAGE_SIZES = [10, 25, 50] as const;

export interface Paged<T> {
  rows: T[];
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
}

/**
 * One page of `rows`. Goes back to page 1 when `resetKey` changes (a new search, filter or
 * sort), and never points past the last page when rows go away.
 */
export function usePaged<T>(rows: T[], resetKey: unknown = null, initialSize: number = PAGE_SIZES[0]): Paged<T> {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialSize);
  const key = JSON.stringify(resetKey);
  useEffect(() => setPage(1), [key]);

  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, pageCount);
  const pageRows = useMemo(
    () => rows.slice((current - 1) * pageSize, current * pageSize),
    [rows, current, pageSize]
  );

  return {
    rows: pageRows,
    page: current,
    pageCount,
    pageSize,
    total,
    setPage: (p) => setPage(Math.min(Math.max(1, p), pageCount)),
    setPageSize: (size) => {
      setPageSizeState(size);
      setPage(1);
    },
  };
}

// ---------------------------------------------------------------------------
// Markup
// ---------------------------------------------------------------------------

export const tableClass = 'w-full min-w-[650px] text-left text-xs';
export const tbodyClass = 'divide-y divide-neutral-100 text-neutral-800';
export const trClass = 'hover:bg-neutral-50/60 transition-colors duration-100';
export const tdClass = 'py-3 px-4';

/** Default cap: the frame never runs past the visible screen. */
const VIEWPORT_CAP = 'max-h-[max(20rem,min(36rem,calc(100dvh-18rem)))]';

/**
 * Frame + scroll area. The header stays pinned while rows scroll; the pager (`footer`)
 * sits outside the scroll area so it is always visible. The scroll area is focusable, so
 * keyboard users can scroll it with the arrow keys.
 */
export function TableFrame({
  label,
  children,
  footer,
  fill,
  className = '',
}: {
  /** Accessible name of the scroll region, e.g. "Documents". */
  label: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Fill the parent's height (in a full-screen dialog) instead of the viewport cap. */
  fill?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-xs ${
        fill ? 'min-h-0 flex-1' : ''
      } ${className}`}
    >
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className={`min-h-0 overflow-auto overscroll-contain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 ${
          fill ? 'flex-1' : VIEWPORT_CAP
        }`}
      >
        {children}
      </div>
      {footer}
    </div>
  );
}

/**
 * Header row that stays in view while the rows scroll under it. The stickiness is on each
 * header cell, not on the <thead>: `position: sticky` on table cells works in every browser,
 * while on <thead>/<tr> it is ignored by older Chrome and Safari versions, which lets the header
 * scroll away with the rows. Cells are opaque and the divider is an inset shadow, so the rows
 * never show through and the line stays visible while stuck.
 */
export function TableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="text-neutral-500 [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-neutral-50 [&_th]:shadow-[inset_0_-1px_0_rgb(245,245,245)]">
      <tr>{children}</tr>
    </thead>
  );
}

/** A plain (not sortable) header cell. */
export function Th({
  children,
  align = 'left',
  className = '',
}: {
  children?: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
}) {
  return (
    <th className={`whitespace-nowrap py-3 px-4 font-medium ${align === 'right' ? 'text-right' : ''} ${className}`}>{children}</th>
  );
}

/** A sortable header cell: the label and the Docs table's chevrons, in a real button. */
export function SortTh<K extends string>({
  label,
  col,
  sort,
  onSort,
  align = 'left',
  className = '',
}: {
  label: string;
  col: K;
  sort: SortState<K>;
  onSort: (col: K) => void;
  align?: 'left' | 'right';
  className?: string;
}) {
  const active = sort?.col === col;
  const Icon = !active ? ChevronsUpDown : sort.dir === 'asc' ? ChevronUp : ChevronDown;
  return (
    <th
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={`whitespace-nowrap py-3 px-4 font-medium ${align === 'right' ? 'text-right' : ''} ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort(col)}
        className={`inline-flex select-none items-center gap-1 rounded-sm transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
          active ? 'text-neutral-900' : ''
        } ${align === 'right' ? 'flex-row-reverse' : ''}`}
      >
        <span>{label}</span>
        <Icon className={`h-3 w-3 shrink-0 ${active ? 'text-neutral-900' : 'text-neutral-300'}`} aria-hidden="true" />
      </button>
    </th>
  );
}

/** The "nothing to show" row. */
export function EmptyRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-8 text-center text-xs italic text-neutral-400">
        {children}
      </td>
    </tr>
  );
}

/** Footer: range, rows per page, previous/next. Hidden while everything fits on one page of the smallest size. */
export function TablePager<T>({ paged, noun = 'rows' }: { paged: Paged<T>; noun?: string }) {
  const { page, pageCount, pageSize, total, setPage, setPageSize } = paged;
  if (total <= PAGE_SIZES[0]) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  const stepClass =
    'inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 px-4 py-2 text-xs text-neutral-500">
      <span className="tabular-nums">
        {from}–{to} of {total.toLocaleString()} {noun}
      </span>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-1.5">
          <span>Rows</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="h-7 cursor-pointer rounded-md border border-neutral-200 bg-white px-1.5 text-xs text-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className={stepClass}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[4.5rem] text-center tabular-nums" aria-live="polite">
            Page {page} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page >= pageCount}
            aria-label="Next page"
            className={stepClass}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
