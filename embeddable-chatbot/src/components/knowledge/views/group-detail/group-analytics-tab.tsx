import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import {
  EmptyRow,
  SortTh,
  TableFrame,
  TableHead,
  TablePager,
  Th,
  applySort,
  tableClass,
  tbodyClass,
  tdClass,
  trClass,
  useCycleSort,
  usePaged,
} from '../../table-kit';
import {
  DocumentItem,
  GroupItem,
  UsageItem,
  GroupAnalyticsMetric,
} from '../../knowledge-data';
import { StatCards } from '../../stats/stat-cards';
import { useOverviewStats } from '../../stats/use-overview-stats';

/** Builds a CSV (RFC 4180 quoting) and downloads it. */
function downloadCsv(filename: string, header: string[], rows: Array<Array<string | number>>) {
  const cell = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [header, ...rows].map((r) => r.map(cell).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

type AnalyticsSortCol = 'intent' | 'endpoint' | 'requests' | 'latency' | 'hitRate' | 'confidence';
type UsageSortCol = 'model' | 'input' | 'output' | 'total' | 'spend' | 'date';

export interface GroupAnalyticsTabProps {
  activeGroup: GroupItem;
  groupDocs: DocumentItem[];
  activeGroupAnalytics: GroupAnalyticsMetric[];
  groupUsage: UsageItem[];
  mounted: boolean;
}

export function GroupAnalyticsTab({
  activeGroup,
  groupDocs,
  activeGroupAnalytics,
  groupUsage,
  mounted,
}: GroupAnalyticsTabProps) {
  // Analytics Query Table
  const [analyticsSearch, setAnalyticsSearch] = useState('');
  const [analyticsSort, toggleAnalyticsSort] = useCycleSort<AnalyticsSortCol>({ col: 'requests', dir: 'desc' });

  // Analytics Usage Table
  const [usageSearch, setUsageSearch] = useState('');
  const [usageSort, toggleUsageSort] = useCycleSort<UsageSortCol>({ col: 'total', dir: 'desc' });

  // Same cards and source as the dashboard, scoped to this group. The 30-day
  // window matches the dashboard's default, so the numbers agree when filtered.
  // Refetch when new query logs arrive.
  const usageVersion = groupUsage.reduce((sum, u) => sum + u.totalTokens, 0);
  const { stats, loaded: statsLoaded } = useOverviewStats(activeGroup.id, '30d', usageVersion);

  const exportTelemetry = () =>
    downloadCsv(
      `${activeGroup.slug}-retrieval-telemetry.csv`,
      ['Source document', 'Endpoint', 'Requests', 'Avg latency (ms)', 'Hit rate', 'Confidence'],
      processedAnalytics.map((r) => [r.intent, r.endpoint, r.requests, r.avgLatencyMs, r.hitRate, r.confidence])
    );

  const exportUsage = () =>
    downloadCsv(
      `${activeGroup.slug}-usage.csv`,
      ['Model', 'Input tokens', 'Output tokens', 'Total tokens', 'Spend', 'Date'],
      processedUsage.map((u) => [u.model, u.inputTokens, u.outputTokens, u.totalTokens, u.spend, u.date])
    );

  // Analytics Queries Filter & Sort
  const processedAnalytics = useMemo(() => {
    let result = [...activeGroupAnalytics];
    if (analyticsSearch.trim()) {
      const q = analyticsSearch.toLowerCase();
      result = result.filter(
        (item) =>
          item.intent.toLowerCase().includes(q) ||
          item.endpoint.toLowerCase().includes(q)
      );
    }
    return applySort(result, analyticsSort, (a, b, col) => {
      switch (col) {
        case 'intent':
          return a.intent.localeCompare(b.intent);
        case 'endpoint':
          return a.endpoint.localeCompare(b.endpoint);
        case 'requests':
          return a.requests - b.requests;
        case 'latency':
          return a.avgLatencyMs - b.avgLatencyMs;
        case 'hitRate':
          return parseFloat(a.hitRate) - parseFloat(b.hitRate);
        case 'confidence':
          return parseFloat(a.confidence) - parseFloat(b.confidence);
      }
    });
  }, [activeGroupAnalytics, analyticsSearch, analyticsSort]);

  const pagedAnalytics = usePaged(processedAnalytics, [analyticsSearch, analyticsSort]);

  // Usage Filter & Sort
  const processedUsage = useMemo(() => {
    let result = [...groupUsage];
    if (usageSearch.trim()) {
      const q = usageSearch.toLowerCase();
      result = result.filter(
        (u) =>
          u.model.toLowerCase().includes(q) ||
          u.date.toLowerCase().includes(q)
      );
    }
    return applySort(result, usageSort, (a, b, col) => {
      switch (col) {
        case 'model':
          return a.model.localeCompare(b.model);
        case 'input':
          return a.inputTokens - b.inputTokens;
        case 'output':
          return a.outputTokens - b.outputTokens;
        case 'total':
          return a.totalTokens - b.totalTokens;
        case 'spend':
          return parseFloat(a.spend.replace('$', '')) - parseFloat(b.spend.replace('$', ''));
        case 'date':
          return a.date.localeCompare(b.date);
      }
    });
  }, [groupUsage, usageSearch, usageSort]);

  const pagedUsage = usePaged(processedUsage, [usageSearch, usageSort]);

  return (
    <div className="space-y-8">
      {/* Analytics cards (shared with the platform dashboard) */}
      <StatCards stats={stats} loaded={statsLoaded} />

      {/* ----------------------------------------------------------------- */}
      {/* TABLE A: QUERY RETRIEVAL TELEMETRY */}
      {/* ----------------------------------------------------------------- */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-neutral-900">
                Query Retrieval Telemetry
              </h3>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                {processedAnalytics.length} source documents
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Answers grouped by the document they cited, with latency, verification rate and confidence.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <div className="relative shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search document or endpoint..."
                value={analyticsSearch}
                onChange={(e) => setAnalyticsSearch(e.target.value)}
                className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
              />
            </div>

            <button
              onClick={exportTelemetry}
              disabled={processedAnalytics.length === 0}
              className="h-8 inline-flex items-center rounded-full bg-neutral-100 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Export Report
            </button>
          </div>
        </div>

        {/* Telemetry Table */}
        <TableFrame label="Query retrieval telemetry" footer={<TablePager paged={pagedAnalytics} noun="documents" />}>
          <table className={tableClass}>
            <TableHead>
              <SortTh label="Source document" col="intent" sort={analyticsSort} onSort={toggleAnalyticsSort} />
              <SortTh label="Endpoint" col="endpoint" sort={analyticsSort} onSort={toggleAnalyticsSort} />
              <SortTh label="Requests" col="requests" sort={analyticsSort} onSort={toggleAnalyticsSort} />
              <SortTh label="Avg latency" col="latency" sort={analyticsSort} onSort={toggleAnalyticsSort} />
              <SortTh label="Hit rate" col="hitRate" sort={analyticsSort} onSort={toggleAnalyticsSort} />
              <SortTh label="Confidence" col="confidence" sort={analyticsSort} onSort={toggleAnalyticsSort} align="right" />
            </TableHead>
            <tbody className={tbodyClass}>
              {pagedAnalytics.rows.map((item) => (
                <tr key={item.id} className={trClass}>
                  <td className={`${tdClass} font-medium text-neutral-900`}>{item.intent}</td>
                  <td className={`${tdClass} font-mono text-neutral-500`}>{item.endpoint}</td>
                  <td className={`${tdClass} font-mono font-medium`}>{item.requests.toLocaleString()}</td>
                  <td className={`${tdClass} font-mono text-neutral-600`}>{item.avgLatencyMs}ms</td>
                  <td className={`${tdClass} font-mono`}>
                    <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                      {item.hitRate}
                    </span>
                  </td>
                  <td className={`${tdClass} text-right font-mono text-neutral-700 font-medium`}>
                    {item.confidence}
                  </td>
                </tr>
              ))}
              {processedAnalytics.length === 0 && (
                <EmptyRow colSpan={6}>{activeGroupAnalytics.length === 0 ? 'No queries yet for this group.' : 'No telemetry matches your filter.'}</EmptyRow>
              )}
            </tbody>
          </table>
        </TableFrame>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* TABLE B: MODEL USAGE & TOKEN ALLOCATION LOGS */}
      {/* ----------------------------------------------------------------- */}
      <div className="space-y-4 pt-4 border-t border-neutral-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-neutral-900">
                Model Usage & Token Allocation Logs
              </h3>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                {processedUsage.length} periods
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Detailed token consumption and billing breakdown across LLM models for {activeGroup.name}.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <div className="relative shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search model..."
                value={usageSearch}
                onChange={(e) => setUsageSearch(e.target.value)}
                className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
              />
            </div>

            <button
              onClick={exportUsage}
              disabled={processedUsage.length === 0}
              className="h-8 inline-flex items-center rounded-full bg-neutral-100 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Download CSV
            </button>
          </div>
        </div>

        {/* Usage Table */}
        <TableFrame label="Model usage" footer={<TablePager paged={pagedUsage} noun="periods" />}>
          <table className={tableClass}>
            <TableHead>
              <SortTh label="Model" col="model" sort={usageSort} onSort={toggleUsageSort} />
              <SortTh label="Input tokens" col="input" sort={usageSort} onSort={toggleUsageSort} />
              <SortTh label="Output tokens" col="output" sort={usageSort} onSort={toggleUsageSort} />
              <SortTh label="Total tokens" col="total" sort={usageSort} onSort={toggleUsageSort} />
              <SortTh label="Spend" col="spend" sort={usageSort} onSort={toggleUsageSort} />
              <SortTh label="Billing period" col="date" sort={usageSort} onSort={toggleUsageSort} align="right" />
            </TableHead>
            <tbody className={tbodyClass}>
              {pagedUsage.rows.map((u) => (
                <tr key={u.id} className={trClass}>
                  <td className={`${tdClass} font-medium text-neutral-900`}>{u.model}</td>
                  <td className={`${tdClass} font-mono text-neutral-600`}>
                    {u.inputTokens.toLocaleString()}
                  </td>
                  <td className={`${tdClass} font-mono text-neutral-600`}>
                    {u.outputTokens.toLocaleString()}
                  </td>
                  <td className={`${tdClass} font-mono font-medium text-neutral-900`}>
                    {u.totalTokens.toLocaleString()}
                  </td>
                  <td className={`${tdClass} font-mono text-neutral-900 font-semibold`}>
                    {u.spend}
                  </td>
                  <td className={`${tdClass} text-right font-mono text-neutral-500`}>{u.date}</td>
                </tr>
              ))}
              {processedUsage.length === 0 && (
                <EmptyRow colSpan={6}>{groupUsage.length === 0 ? 'No usage yet for this group.' : 'No usage logs match your search.'}</EmptyRow>
              )}
            </tbody>
          </table>
        </TableFrame>
      </div>

    </div>
  );
}
