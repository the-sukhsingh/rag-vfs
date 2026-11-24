'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Search, UserX, Users, X } from 'lucide-react';

type Status = 'pending' | 'approved' | 'rejected';
type Row = { userId: string; status: Status; name: string | null; email: string | null; requestedAt: string };
type Filter = 'all' | Status;

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Declined' },
  { id: 'all', label: 'All' },
];

const STATUS: Record<Status, { label: string; tone: string }> = {
  pending: { label: 'Pending', tone: 'text-amber-700 dark:text-amber-400 bg-amber-500/10' },
  approved: { label: 'Approved', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  rejected: { label: 'Declined', tone: 'text-muted-foreground bg-muted' },
};

const EMPTY: Record<Filter, string> = {
  all: 'No one has asked to join yet. Share the participant link to get requests.',
  pending: 'No requests are waiting. You are all caught up.',
  approved: 'No one is approved yet.',
  rejected: 'No one has been declined.',
};

function initials(name: string | null, email: string | null) {
  const base = (name || email || '?').split('@')[0];
  const parts = base.split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}

function ago(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Organizer view of everyone who asked to join. Decisions apply instantly and
 * roll back if the server refuses them. Only approved people can submit.
 */
export function JoinRequests({ hackathonId, onPendingChange }: { hackathonId: string; onPendingChange?: (n: number) => void }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<Filter | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch(`/api/hackathons/${hackathonId}/participants`)
      .then((r) => r.json())
      .then((d) => (d.success ? setRows(d.participants) : setError(d.error ?? 'Could not load participants.')))
      .catch(() => setError('Could not load participants. Check your connection and reload.'));
  }, [hackathonId]);

  const counts = useMemo(() => {
    const c = { all: 0, pending: 0, approved: 0, rejected: 0 } as Record<Filter, number>;
    for (const r of rows ?? []) {
      c.all++;
      c[r.status]++;
    }
    return c;
  }, [rows]);

  useEffect(() => {
    if (rows) onPendingChange?.(counts.pending);
  }, [rows, counts.pending, onPendingChange]);

  // Start on whatever needs attention: waiting requests, otherwise everyone
  const active: Filter = filter ?? (counts.pending > 0 ? 'pending' : 'all');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? [])
      .filter((r) => active === 'all' || r.status === active)
      .filter((r) => !q || `${r.name ?? ''} ${r.email ?? ''}`.toLowerCase().includes(q))
      .sort((a, b) => (active === 'all' ? a.requestedAt.localeCompare(b.requestedAt) : b.requestedAt.localeCompare(a.requestedAt)));
  }, [rows, active, query]);

  async function decide(userId: string, status: 'approved' | 'rejected') {
    const before = rows;
    setError('');
    setBusy((b) => new Set(b).add(userId));
    setRows((rs) => rs?.map((r) => (r.userId === userId ? { ...r, status } : r)) ?? rs);
    try {
      const res = await fetch(`/api/hackathons/${hackathonId}/participants`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status }),
      });
      const d = await res.json().catch(() => ({}));
      if (d.success) setRows(d.participants);
      else throw new Error(d.error);
    } catch (e) {
      setRows(before);
      setError(e instanceof Error && e.message ? e.message : 'Could not save that decision. Try again.');
    } finally {
      setBusy((b) => {
        const next = new Set(b);
        next.delete(userId);
        return next;
      });
    }
  }

  if (rows === null) {
    return (
      <div className="rounded-xl border border-border/70 bg-card p-5" aria-busy={!error}>
        {error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : (
          <div className="space-y-3 animate-pulse" aria-label="Loading participants">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-muted" />
                <div className="h-3 w-40 rounded bg-muted" />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="space-y-3" aria-label="Participants">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter participants" className="inline-flex rounded-lg bg-muted p-0.5 self-start">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active === f.id}
              onClick={() => setFilter(f.id)}
              className="h-7 px-3 rounded-md text-xs font-medium text-muted-foreground transition-colors hover:text-foreground aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/50"
            >
              {f.label}
              <span className="ml-1.5 tabular-nums opacity-70">{counts[f.id]}</span>
            </button>
          ))}
        </div>

        {counts.all > 0 && (
          <label className="relative block sm:w-64">
            <span className="sr-only">Search participants</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or email"
              className="h-8 w-full rounded-lg border border-border/70 bg-card pl-8 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/50"
            />
          </label>
        )}
      </div>

      <div aria-live="polite">
        {error && (
          <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-2 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
          <Users className="mx-auto mb-3 size-5 text-muted-foreground" aria-hidden />
          <p className="mx-auto max-w-xs text-sm text-muted-foreground">{query.trim() ? `No one matches “${query.trim()}”.` : EMPTY[active]}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border/70 bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border/70">
                <th scope="col" className="py-2.5 pl-4 font-medium">Participant</th>
                <th scope="col" className="py-2.5 font-medium hidden sm:table-cell">Requested</th>
                <th scope="col" className="py-2.5 font-medium">Status</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {visible.map((r) => {
                const working = busy.has(r.userId);
                return (
                  <tr key={r.userId} className={`transition-opacity ${working ? 'opacity-60' : ''}`}>
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
                          {initials(r.name, r.email)}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">{r.name ?? 'Unknown user'}</p>
                          <p className="text-xs text-muted-foreground truncate">{r.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground whitespace-nowrap hidden sm:table-cell">
                      <time dateTime={r.requestedAt} title={new Date(r.requestedAt).toLocaleString()}>
                        {ago(r.requestedAt)}
                      </time>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`inline-flex h-5 items-center rounded-full px-2 text-[11px] font-medium ${STATUS[r.status].tone}`}>{STATUS[r.status].label}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex justify-end gap-1.5">
                        {r.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => decide(r.userId, 'approved')}
                            className="inline-flex h-7 items-center gap-1 rounded-md bg-[#1E66F5] px-2.5 text-xs font-medium text-white transition-colors hover:bg-[#1E66F5]/90 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/50 focus-visible:ring-offset-2"
                          >
                            <Check className="size-3.5" aria-hidden />
                            Approve
                            <span className="sr-only"> {r.name ?? r.email}</span>
                          </button>
                        )}
                        {r.status === 'pending' && (
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => decide(r.userId, 'rejected')}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-border/70 px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/50"
                          >
                            <X className="size-3.5" aria-hidden />
                            Decline
                            <span className="sr-only"> {r.name ?? r.email}</span>
                          </button>
                        )}
                        {r.status === 'approved' && (
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => decide(r.userId, 'rejected')}
                            className="inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-destructive disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/50"
                          >
                            <UserX className="size-3.5" aria-hidden />
                            Remove
                            <span className="sr-only"> {r.name ?? r.email}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="px-4 py-2.5 border-t border-border/60 text-[11px] text-muted-foreground">
            Only approved participants can submit a project. Removing someone keeps any project they already submitted.
          </p>
        </div>
      )}
    </section>
  );
}
