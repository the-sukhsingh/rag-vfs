import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Maximize2,
  ArrowUpDown,
  X,
} from 'lucide-react';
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
  const [analyticsSortCol, setAnalyticsSortCol] = useState<'intent' | 'endpoint' | 'requests' | 'latency' | 'hitRate' | 'confidence'>('requests');
  const [analyticsSortDir, setAnalyticsSortDir] = useState<'asc' | 'desc'>('desc');
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

  // Analytics Usage Table
  const [usageSearch, setUsageSearch] = useState('');
  const [usageSortCol, setUsageSortCol] = useState<'model' | 'input' | 'output' | 'total' | 'spend' | 'date'>('total');
  const [usageSortDir, setUsageSortDir] = useState<'asc' | 'desc'>('desc');
  const [isUsageModalOpen, setIsUsageModalOpen] = useState(false);

  // Escape closes the full-screen tables
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAnalyticsModalOpen(false);
        setIsUsageModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Lock scroll when modals are open
  useEffect(() => {
    if (isAnalyticsModalOpen || isUsageModalOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isAnalyticsModalOpen, isUsageModalOpen]);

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
    result.sort((a, b) => {
      let cmp = 0;
      switch (analyticsSortCol) {
        case 'intent':
          cmp = a.intent.localeCompare(b.intent);
          break;
        case 'endpoint':
          cmp = a.endpoint.localeCompare(b.endpoint);
          break;
        case 'requests':
          cmp = a.requests - b.requests;
          break;
        case 'latency':
          cmp = a.avgLatencyMs - b.avgLatencyMs;
          break;
        case 'hitRate':
          cmp = parseFloat(a.hitRate) - parseFloat(b.hitRate);
          break;
        case 'confidence':
          cmp = parseFloat(a.confidence) - parseFloat(b.confidence);
          break;
      }
      return analyticsSortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [activeGroupAnalytics, analyticsSearch, analyticsSortCol, analyticsSortDir]);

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
    result.sort((a, b) => {
      let cmp = 0;
      switch (usageSortCol) {
        case 'model':
          cmp = a.model.localeCompare(b.model);
          break;
        case 'input':
          cmp = a.inputTokens - b.inputTokens;
          break;
        case 'output':
          cmp = a.outputTokens - b.outputTokens;
          break;
        case 'total':
          cmp = a.totalTokens - b.totalTokens;
          break;
        case 'spend':
          cmp = parseFloat(a.spend.replace('$', '')) - parseFloat(b.spend.replace('$', ''));
          break;
        case 'date':
          cmp = a.date.localeCompare(b.date);
          break;
      }
      return usageSortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [groupUsage, usageSearch, usageSortCol, usageSortDir]);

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

            <button
              onClick={() => setIsAnalyticsModalOpen(true)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
              title="Maximize Query Telemetry Table"
            >
              <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Telemetry Table */}
        <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
          <table className="w-full min-w-[650px] text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
              <tr>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'intent') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('intent'); setAnalyticsSortDir('asc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Source Document</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'endpoint') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('endpoint'); setAnalyticsSortDir('asc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Endpoint</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'requests') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('requests'); setAnalyticsSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Requests</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'latency') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('latency'); setAnalyticsSortDir('asc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Avg Latency</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'hitRate') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('hitRate'); setAnalyticsSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Hit Rate</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right font-medium text-neutral-500">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {processedAnalytics.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                  <td className="py-3 px-4 font-medium text-neutral-900">{item.intent}</td>
                  <td className="py-3 px-4 font-mono text-neutral-500">{item.endpoint}</td>
                  <td className="py-3 px-4 font-mono font-medium">{item.requests.toLocaleString()}</td>
                  <td className="py-3 px-4 font-mono text-neutral-600">{item.avgLatencyMs}ms</td>
                  <td className="py-3 px-4 font-mono">
                    <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                      {item.hitRate}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-700 font-medium">
                    {item.confidence}
                  </td>
                </tr>
              ))}
              {processedAnalytics.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-400 text-xs italic">
                    {activeGroupAnalytics.length === 0 ? 'No queries yet for this group.' : 'No telemetry matches your filter.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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

            <button
              onClick={() => setIsUsageModalOpen(true)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
              title="Maximize Usage Table"
            >
              <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Usage Table */}
        <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
          <table className="w-full min-w-[650px] text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
              <tr>
                <th
                  onClick={() => {
                    if (usageSortCol === 'model') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('model'); setUsageSortDir('asc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Model</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (usageSortCol === 'input') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('input'); setUsageSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Input Tokens</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (usageSortCol === 'output') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('output'); setUsageSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Output Tokens</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (usageSortCol === 'total') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('total'); setUsageSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Total Tokens</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (usageSortCol === 'spend') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('spend'); setUsageSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Total Spend</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right font-medium text-neutral-500">Billing Period</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {processedUsage.map((u) => (
                <tr key={u.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                  <td className="py-3 px-4 font-medium text-neutral-900">{u.model}</td>
                  <td className="py-3 px-4 font-mono text-neutral-600">
                    {u.inputTokens.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono text-neutral-600">
                    {u.outputTokens.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">
                    {u.totalTokens.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono text-neutral-900 font-semibold">
                    {u.spend}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-500">{u.date}</td>
                </tr>
              ))}
              {processedUsage.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-400 text-xs italic">
                    {groupUsage.length === 0 ? 'No usage yet for this group.' : 'No usage logs match your search.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULLSCREEN MAXIMIZE MODAL: TELEMETRY */}
      {mounted && isAnalyticsModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} â€¢ Query Retrieval Telemetry Full View
                </h3>
                <p className="text-xs text-neutral-500">
                  Complete intent pattern confidence, latency, and hit rate logs.
                </p>
              </div>
              <button
                onClick={() => setIsAnalyticsModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Source Document</th>
                    <th className="py-3 px-4 font-medium">Endpoint</th>
                    <th className="py-3 px-4 font-medium">Requests</th>
                    <th className="py-3 px-4 font-medium">Avg Latency</th>
                    <th className="py-3 px-4 font-medium">Hit Rate</th>
                    <th className="py-3 px-4 text-right font-medium">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedAnalytics.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-medium text-neutral-900">{item.intent}</td>
                      <td className="py-3 px-4 font-mono text-neutral-500">{item.endpoint}</td>
                      <td className="py-3 px-4 font-mono font-medium">{item.requests.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{item.avgLatencyMs}ms</td>
                      <td className="py-3 px-4 font-mono text-emerald-700 font-semibold">{item.hitRate}</td>
                      <td className="py-3 px-4 text-right font-mono text-neutral-700">{item.confidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* FULLSCREEN MAXIMIZE MODAL: USAGE */}
      {mounted && isUsageModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} â€¢ Model Usage & Token Allocation Full Logs
                </h3>
                <p className="text-xs text-neutral-500">
                  Complete billing period token consumption metrics and spend attribution.
                </p>
              </div>
              <button
                onClick={() => setIsUsageModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Model</th>
                    <th className="py-3 px-4 font-medium">Input Tokens</th>
                    <th className="py-3 px-4 font-medium">Output Tokens</th>
                    <th className="py-3 px-4 font-medium">Total Tokens</th>
                    <th className="py-3 px-4 font-medium">Total Spend</th>
                    <th className="py-3 px-4 text-right font-medium">Billing Period</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedUsage.map((u) => (
                    <tr key={u.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-medium text-neutral-900">{u.model}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{u.inputTokens.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{u.outputTokens.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono font-medium text-neutral-900">{u.totalTokens.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-neutral-900">{u.spend}</td>
                      <td className="py-3 px-4 text-right font-mono text-neutral-500">{u.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
