import { useCallback, useEffect, useMemo, useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { TextMorph } from 'torph/react';
import { ArrowLeft, Gift, Loader2, MessageSquare, Plus, RotateCcw } from 'lucide-react';
import { useAuth } from '@/lib/auth/auth-context';
import { authFetch } from '@/lib/auth/auth-fetch';
import { Skeleton } from '@/components/ui/skeleton';
import { TablePager, usePaged } from '@/components/knowledge/table-kit';

export const Route = createFileRoute('/billing')({
  component: BillingPage,
});

interface Transaction {
  id: string;
  amountUSD: number;
  resultingBalanceUSD: number;
  type: 'deposit' | 'usage' | 'bonus' | 'refund';
  description: string;
  timestamp: number;
}

const PRESETS = [10, 25, 50, 100];
const MAX_TOP_UP = 1000;
const LOW_BALANCE_USD = 1;
const DAY = 86_400_000;
const MORPH = { duration: 220, ease: 'cubic-bezier(0.23, 1, 0.32, 1)' } as const;

/** Dollars at a precision that suits the size: cents above $1, sub-cent below. */
function usd(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return '$0.00';
  if (abs >= 1) return `$${abs.toFixed(2)}`;
  if (abs < 0.0001) return '<$0.0001';
  return `$${abs.toFixed(4)}`;
}

function signedUsd(n: number): string {
  return `${n > 0 ? '+' : '−'}${usd(n)}`;
}

function Morph({ children, className = '' }: { children: string; className?: string }) {
  return (
    <TextMorph as="span" {...MORPH} className={`inline-block whitespace-nowrap ${className}`}>
      {children}
    </TextMorph>
  );
}

const TYPE_META: Record<Transaction['type'], { label: string; Icon: typeof Plus }> = {
  deposit: { label: 'Top-up', Icon: Plus },
  bonus: { label: 'Bonus', Icon: Gift },
  refund: { label: 'Refund', Icon: RotateCcw },
  usage: { label: 'Query', Icon: MessageSquare },
};

type Filter = 'all' | 'credits' | 'usage';

function BillingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, refreshUser } = useAuth();

  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [preset, setPreset] = useState<number | 'custom'>(25);
  const [custom, setCustom] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate({ to: '/login' });
  }, [isLoading, isAuthenticated, navigate]);

  const load = useCallback(async () => {
    try {
      const data = await authFetch('/api/credits?transactions=1').then((r) => r.json());
      if (!data.success) {
        setLoadError(data.error || 'Could not load billing details.');
        return;
      }
      setLoadError(null);
      setBalance(data.balanceUSD);
      setTransactions(data.transactions ?? []);
      setLoaded(true);
    } catch {
      setLoadError('Could not reach the server. Check your connection.');
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) load();
  }, [isAuthenticated, load]);

  // Amount to add: a preset, or a validated custom value.
  const customValue = Number(custom);
  const amount = preset === 'custom' ? customValue : preset;
  const amountError =
    preset !== 'custom'
      ? null
      : custom.trim() === ''
      ? 'Enter an amount'
      : !Number.isFinite(customValue) || customValue <= 0
      ? 'Enter an amount above $0'
      : customValue > MAX_TOP_UP
      ? `The maximum is $${MAX_TOP_UP}`
      : null;
  const canSubmit = !submitting && !amountError && amount > 0;

  const handleTopUp = async () => {
    if (!canSubmit) return;
    const value = Math.round(amount * 100) / 100;
    setSubmitting(true);
    setNotice(null);
    try {
      const data = await authFetch('/api/credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountUSD: value }),
      }).then((r) => r.json());
      if (!data.success || typeof data.balanceUSD !== 'number') {
        setNotice({ kind: 'error', text: data.error || 'Could not add credits. Please try again.' });
        return;
      }
      setBalance(data.balanceUSD);
      setNotice({ kind: 'ok', text: `Added ${usd(value)}` });
      if (preset === 'custom') setCustom('');
      // The ledger is the source of truth; reload it rather than guess the new row.
      await load();
      refreshUser();
    } catch {
      setNotice({ kind: 'error', text: 'Could not reach the server. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  // Last 30 days of usage, from the ledger.
  const summary = useMemo(() => {
    const since = Date.now() - 30 * DAY;
    const usage = transactions.filter((t) => t.type === 'usage' && t.timestamp >= since);
    const spent = usage.reduce((sum, t) => sum - t.amountUSD, 0);
    return { spent, queries: usage.length, perQuery: usage.length > 0 ? spent / usage.length : null };
  }, [transactions]);

  const visible = transactions.filter((t) =>
    filter === 'all' ? true : filter === 'usage' ? t.type === 'usage' : t.type !== 'usage'
  );
  // The ledger holds up to 100 entries; show a page at a time and start over when the filter changes.
  const paged = usePaged(visible, filter);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xs text-neutral-500">
        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
        Loading billing…
      </div>
    );
  }

  const isLow = balance !== null && balance < LOW_BALANCE_USD;
  const remainingQueries =
    balance !== null && summary.perQuery ? Math.floor(balance / summary.perQuery) : null;

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <Link
          to="/knowledge"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Knowledge
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Billing</h1>
          <p className="mt-1 text-xs text-neutral-500 max-w-xl leading-relaxed">
            Credits pay for queries. Each answer is charged by the tokens it reads and writes, and queries pause
            when the balance reaches $0.
          </p>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-xs text-red-700">
          <span>{loadError}</span>
          <button onClick={load} className="font-medium underline underline-offset-2 cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <section className="rounded-2xl bg-neutral-50 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-medium text-neutral-500">Balance</h2>
            {isLow && (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-700">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Low
              </span>
            )}
          </div>
          <div className="mt-2 h-8 flex items-center">
            {loaded && balance !== null ? (
              <Morph
                className={`text-[28px] leading-none font-semibold tracking-[-0.02em] tabular-nums ${
                  isLow ? 'text-amber-700' : 'text-neutral-900'
                }`}
              >
                {usd(balance)}
              </Morph>
            ) : (
              <Skeleton aria-hidden className="h-7 w-28 bg-neutral-200/60" />
            )}
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">
            {remainingQueries !== null ? (
              <Morph>{`~${remainingQueries.toLocaleString()} queries left`}</Morph>
            ) : (
              'Queries pause at $0.00'
            )}
          </p>
        </section>

        <section className="rounded-2xl bg-neutral-50 p-5">
          <h2 className="text-[13px] font-medium text-neutral-500">Spent, last 30 days</h2>
          <div className="mt-2 h-8 flex items-center">
            {loaded ? (
              <Morph className="text-[28px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-neutral-900">
                {usd(summary.spent)}
              </Morph>
            ) : (
              <Skeleton aria-hidden className="h-7 w-24 bg-neutral-200/60" />
            )}
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">
            <Morph>{`${summary.queries.toLocaleString()} ${summary.queries === 1 ? 'query' : 'queries'}`}</Morph>
          </p>
        </section>

        <section className="rounded-2xl bg-neutral-50 p-5">
          <h2 className="text-[13px] font-medium text-neutral-500">Average per query</h2>
          <div className="mt-2 h-8 flex items-center">
            {loaded ? (
              <Morph className="text-[28px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-neutral-900">
                {summary.perQuery === null ? '—' : usd(summary.perQuery)}
              </Morph>
            ) : (
              <Skeleton aria-hidden className="h-7 w-24 bg-neutral-200/60" />
            )}
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">Last 30 days</p>
        </section>
      </div>

      {/* Add credits */}
      <section className="rounded-2xl bg-neutral-50 p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-neutral-900">Add credits</h2>
          <p className="text-xs text-neutral-500 mt-0.5">Demo billing: credits are added instantly and no card is charged.</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div role="radiogroup" aria-label="Amount" className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={preset === p}
                onClick={() => {
                  setPreset(p);
                  setNotice(null);
                }}
                className={`h-9 min-w-14 rounded-full px-4 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  preset === p ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-700 hover:bg-neutral-200/60'
                }`}
              >
                ${p}
              </button>
            ))}
            <label
              className={`h-9 inline-flex items-center rounded-full px-3 text-xs transition-colors cursor-text ${
                preset === 'custom' ? 'bg-white ring-2 ring-neutral-900' : 'bg-white hover:bg-neutral-200/60'
              }`}
            >
              <span className="text-neutral-400">$</span>
              <input
                type="number"
                inputMode="decimal"
                min={1}
                max={MAX_TOP_UP}
                step="0.01"
                placeholder="Custom"
                aria-label="Custom amount in dollars"
                value={custom}
                onFocus={() => setPreset('custom')}
                onChange={(e) => {
                  setPreset('custom');
                  setCustom(e.target.value);
                  setNotice(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTopUp();
                }}
                className="ml-0.5 w-20 bg-transparent tabular-nums text-neutral-900 placeholder:text-neutral-400 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleTopUp}
            disabled={!canSubmit}
            className="sm:ml-auto h-9 inline-flex items-center justify-center gap-1.5 rounded-full bg-neutral-900 px-5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <Morph>{submitting ? 'Adding…' : amountError ? 'Add credits' : `Add ${usd(amount)}`}</Morph>
          </button>
        </div>

        <p aria-live="polite" className="text-xs min-h-4">
          {preset === 'custom' && amountError && custom.trim() !== '' ? (
            <span className="text-red-600">{amountError}</span>
          ) : notice ? (
            <span className={notice.kind === 'ok' ? 'text-emerald-700' : 'text-red-600'}>{notice.text}</span>
          ) : null}
        </p>
      </section>

      {/* Activity */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-neutral-900">Activity</h2>
          <div role="tablist" aria-label="Filter activity" className="inline-flex rounded-full bg-neutral-100 p-0.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'credits', label: 'Credits' },
                { id: 'usage', label: 'Usage' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`h-7 rounded-full px-3 text-xs font-medium transition-colors cursor-pointer ${
                  filter === f.id ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl bg-neutral-50">
          {!loaded ? (
            <div className="space-y-1.5 p-3" aria-hidden>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-11 w-full rounded-xl bg-neutral-200/50" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-xs text-neutral-400">
              {transactions.length === 0 ? 'No activity yet.' : 'Nothing here for this filter.'}
            </p>
          ) : (
            <ul className="max-h-[36rem] divide-y divide-neutral-200/50 overflow-y-auto overscroll-contain p-1.5">
              {paged.rows.map((t) => {
                const { label, Icon } = TYPE_META[t.type];
                const credit = t.amountUSD > 0;
                return (
                  <li key={t.id} className="flex items-center gap-3 px-3 py-2.5">
                    <span
                      aria-hidden
                      className={`h-7 w-7 shrink-0 inline-flex items-center justify-center rounded-full ${
                        credit ? 'bg-emerald-100/70 text-emerald-700' : 'bg-white text-neutral-500'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-neutral-900 truncate">
                        {t.type === 'usage' ? t.description.replace(/^Query:\s*/, '') : t.description}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        {label} ·{' '}
                        {new Date(t.timestamp).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-xs font-medium tabular-nums ${credit ? 'text-emerald-700' : 'text-neutral-700'}`}>
                        {signedUsd(t.amountUSD)}
                      </p>
                      <p className="text-[11px] text-neutral-400 tabular-nums">{usd(t.resultingBalanceUSD)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <TablePager paged={paged} noun="entries" />
        </div>
        {transactions.length >= 100 && <p className="text-[11px] text-neutral-400">Showing the latest 100 entries.</p>}
      </section>
    </div>
  );
}
