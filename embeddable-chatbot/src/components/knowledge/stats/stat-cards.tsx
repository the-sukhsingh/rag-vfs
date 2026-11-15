import React, { useState } from 'react';
import { TextMorph } from 'torph/react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  formatBucketLabel,
  formatCompact,
  formatCount,
  formatUSD,
  type OverviewStats,
} from '@/lib/telemetry/overview-stats';
import { BarChart } from './bar-chart';

/**
 * The four analytics cards, shared by the platform dashboard and each group's
 * analytics tab. Everything shown is derived from `stats` (GET /api/stats).
 *
 *  Queries          volume over time, change vs the previous period
 *  Spend            credits over time, cost per query, tokens
 *  Verified answers share of answers that passed verification, response time
 *  Knowledge base   documents, indexing state, chunks by file type
 */

interface StatCardsProps {
  stats: OverviewStats;
  /** False until the first response: shows placeholders instead of zeros. */
  loaded: boolean;
}

const MORPH = { duration: 220, ease: 'cubic-bezier(0.23, 1, 0.32, 1)' } as const;

/** Every piece of text that changes goes through here, so it morphs instead of jumping. */
function Morph({ children, className = '' }: { children: string; className?: string }) {
  return (
    <TextMorph as="span" {...MORPH} className={`inline-block whitespace-nowrap ${className}`}>
      {children}
    </TextMorph>
  );
}

export function StatCards({ stats, loaded }: StatCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <QueriesCard stats={stats} loaded={loaded} />
      <SpendCard stats={stats} loaded={loaded} />
      <VerifiedCard stats={stats} loaded={loaded} />
      <KnowledgeCard stats={stats} loaded={loaded} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shell
// ---------------------------------------------------------------------------

interface CardShellProps {
  title: string;
  /** Top-right: the period, or the bucket being inspected. */
  aside: React.ReactNode;
  value: string;
  loaded: boolean;
  context: React.ReactNode;
  children: React.ReactNode;
  /** Spoken when the inspected bar changes. */
  announcement?: string;
}

function CardShell({ title, aside, value, loaded, context, children, announcement }: CardShellProps) {
  return (
    <section
      aria-label={title}
      className="flex flex-col rounded-2xl bg-neutral-50 p-4"
    >
      <header className="flex items-center justify-between gap-3 min-w-0">
        <h3 className="text-[13px] font-medium text-neutral-500 truncate">{title}</h3>
        <div className="text-xs text-neutral-400 tabular-nums shrink-0">{aside}</div>
      </header>

      <div className="mt-2 h-7 flex items-center">
        {loaded ? (
          <Morph className="text-2xl leading-none font-semibold tracking-[-0.02em] text-neutral-900 tabular-nums">
            {value}
          </Morph>
        ) : (
          <Skeleton aria-hidden className="h-6 w-20 bg-neutral-200/60" />
        )}
      </div>

      <div className="mt-1 h-4 flex items-center gap-1.5 text-xs text-neutral-500 min-w-0">
        {loaded ? context : <Skeleton aria-hidden className="h-3 w-32 bg-neutral-200/60" />}
      </div>

      <div className="mt-4">{children}</div>

      <span className="sr-only" aria-live="polite">
        {announcement ?? ''}
      </span>
    </section>
  );
}

/** "↑ 12%" against the previous equal-length period, or a plain note when there's nothing to compare. */
function Delta({ current, previous, positiveIsGood = true }: { current: number; previous: number | null; positiveIsGood?: boolean }) {
  if (previous === null) return null;
  if (previous === 0) {
    return current > 0 ? <span className="text-neutral-500">New this period</span> : null;
  }
  const change = Math.round(((current - previous) / previous) * 100);
  if (change === 0) return <span className="text-neutral-500">Same as previous period</span>;
  const up = change > 0;
  const tone = up === positiveIsGood ? 'text-emerald-600' : 'text-neutral-500';
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 font-medium ${tone}`}>
      <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
      <Morph>{`${Math.abs(change)}%`}</Morph>
      <span className="font-normal text-neutral-400">vs previous</span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------

function QueriesCard({ stats, loaded }: StatCardsProps) {
  const [active, setActive] = useState<number | null>(null);
  const point = active !== null ? stats.queryTrend[active] : undefined;
  const label = (start: number) => formatBucketLabel(start, stats.hourly);

  return (
    <CardShell
      title="Queries"
      loaded={loaded}
      aside={<Morph>{point ? label(point.start) : stats.periodLabel}</Morph>}
      value={formatCount(point ? point.value : stats.totalQueries)}
      announcement={point ? `${label(point.start)}: ${formatCount(point.value)} queries` : undefined}
      context={
        stats.totalQueries === 0 && !point ? (
          <span>No queries in this period</span>
        ) : point ? (
          <Morph>
            {stats.totalQueries > 0
              ? `${Math.round((point.value / stats.totalQueries) * 100)}% of this period's queries`
              : 'No queries'}
          </Morph>
        ) : (
          <Delta current={stats.totalQueries} previous={stats.previous?.totalQueries ?? null} />
        )
      }
    >
      <BarChart
        tone="sky"
        label={`Queries, ${stats.periodLabel.toLowerCase()}`}
        activeIndex={active}
        onActiveChange={setActive}
        data={stats.queryTrend.map((t) => ({ key: t.start, height: t.pct / 100 }))}
      />
    </CardShell>
  );
}

function SpendCard({ stats, loaded }: StatCardsProps) {
  const [active, setActive] = useState<number | null>(null);
  const point = active !== null ? stats.spendTrend[active] : undefined;
  const label = (start: number) => formatBucketLabel(start, stats.hourly);
  const tokens = stats.inputTokens + stats.outputTokens;
  const perQuery = stats.totalQueries > 0 ? stats.totalSpendUSD / stats.totalQueries : null;
  const bucketQueries = active !== null ? stats.queryTrend[active]?.value ?? 0 : 0;

  return (
    <CardShell
      title="Spend"
      loaded={loaded}
      aside={<Morph>{point ? label(point.start) : stats.periodLabel}</Morph>}
      value={formatUSD(point ? point.value : stats.totalSpendUSD)}
      announcement={point ? `${label(point.start)}: ${formatUSD(point.value)}` : undefined}
      context={
        point ? (
          <Morph>
            {bucketQueries > 0
              ? `${formatUSD(point.value / bucketQueries)} per query · ${formatCount(bucketQueries)} ${bucketQueries === 1 ? 'query' : 'queries'}`
              : 'No queries'}
          </Morph>
        ) : perQuery === null ? (
          <span>No credits used in this period</span>
        ) : (
          <Morph>{`${formatUSD(perQuery)} per query · ${formatCompact(tokens)} tokens`}</Morph>
        )
      }
    >
      <BarChart
        tone="amber"
        label={`Spend, ${stats.periodLabel.toLowerCase()}`}
        activeIndex={active}
        onActiveChange={setActive}
        data={stats.spendTrend.map((t) => ({ key: t.start, height: t.pct / 100 }))}
      />
    </CardShell>
  );
}

function VerifiedCard({ stats, loaded }: StatCardsProps) {
  const [active, setActive] = useState<number | null>(null);
  const point = active !== null ? stats.verifiedTrend[active] : undefined;
  const label = (start: number) => formatBucketLabel(start, stats.hourly);
  const rate = point ? point.rate : stats.verifiedRate;

  return (
    <CardShell
      title="Verified answers"
      loaded={loaded}
      aside={<Morph>{point ? label(point.start) : stats.periodLabel}</Morph>}
      value={rate === null ? '—' : `${rate}%`}
      announcement={
        point
          ? point.total === 0
            ? `${label(point.start)}: no queries`
            : `${label(point.start)}: ${point.verified} of ${point.total} verified`
          : undefined
      }
      context={
        point ? (
          <Morph>{point.total === 0 ? 'No queries' : `${point.verified} of ${point.total} answers verified`}</Morph>
        ) : stats.avgLatencyMs === null ? (
          <span>No answers in this period</span>
        ) : (
          <Morph>{`${formatCount(stats.avgLatencyMs)} ms average response`}</Morph>
        )
      }
    >
      {/* Absolute scale: a full bar means every answer in that bucket was verified. */}
      <BarChart
        tone="teal"
        label={`Share of verified answers, ${stats.periodLabel.toLowerCase()}`}
        activeIndex={active}
        onActiveChange={setActive}
        data={stats.verifiedTrend.map((t) => ({ key: t.start, height: t.rate === null ? null : t.rate / 100 }))}
      />
    </CardShell>
  );
}

function KnowledgeCard({ stats, loaded }: StatCardsProps) {
  const { files, indexedFiles, chunks, dimensions, clusters } = stats.vectors;
  const pending = files - indexedFiles;
  const breakdown = [
    { label: 'Text', value: clusters.docs },
    { label: 'PDF', value: clusters.pdf },
    { label: 'Data', value: clusters.data },
  ];

  return (
    <CardShell
      title="Knowledge base"
      loaded={loaded}
      aside={
        files === 0 ? null : (
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className={`h-1.5 w-1.5 rounded-full ${pending > 0 ? 'bg-amber-500' : 'bg-emerald-500'}`}
            />
            <Morph>{pending > 0 ? `${pending} indexing` : 'All indexed'}</Morph>
          </span>
        )
      }
      value={`${formatCount(files)} ${files === 1 ? 'document' : 'documents'}`}
      context={
        files === 0 ? (
          <span>Upload or attach documents to start</span>
        ) : (
          <Morph>{`${formatCount(chunks)} ${chunks === 1 ? 'chunk' : 'chunks'} · ${dimensions}-d vectors`}</Morph>
        )
      }
    >
      {/* Same height as the charts so all four cards line up. */}
      <dl className="grid h-9 grid-cols-3 gap-1.5">
        {breakdown.map((b) => (
          <div
            key={b.label}
            className="flex items-center justify-between gap-2 rounded-lg bg-white/80 px-2.5 min-w-0"
          >
            <dt className="flex items-center gap-1.5 text-[11px] text-neutral-500 truncate">
              <span
                aria-hidden
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${b.value > 0 ? 'bg-violet-400' : 'bg-violet-200'}`}
              />
              {b.label}
            </dt>
            <dd className="text-[13px] font-medium text-neutral-900 tabular-nums">
              <Morph>{formatCount(b.value)}</Morph>
            </dd>
          </div>
        ))}
      </dl>
      <p className="sr-only">Chunk counts by file type.</p>
    </CardShell>
  );
}
