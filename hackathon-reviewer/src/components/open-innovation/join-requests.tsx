'use client';

import { useEffect, useState } from 'react';

type Row = { userId: string; status: 'pending' | 'approved' | 'rejected'; name: string | null; email: string | null; requestedAt: string };

const TONE: Record<Row['status'], string> = {
  pending: 'text-amber-700 dark:text-amber-400 bg-amber-500/10',
  approved: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10',
  rejected: 'text-muted-foreground bg-muted',
};

/** Organizer view: approve or reject people asking to join. Only approved people can submit. */
export function JoinRequests({ hackathonId }: { hackathonId: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/hackathons/${hackathonId}/participants`)
      .then((r) => r.json())
      .then((d) => (d.success ? setRows(d.participants) : setError(d.error ?? 'Could not load requests.')))
      .catch(() => setError('Could not load requests.'));
  }, [hackathonId]);

  async function decide(userId: string, status: 'approved' | 'rejected') {
    setBusy(userId);
    setError('');
    try {
      const res = await fetch(`/api/hackathons/${hackathonId}/participants`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status }),
      });
      const d = await res.json().catch(() => ({}));
      if (d.success) setRows(d.participants);
      else setError(d.error ?? 'Could not save that decision.');
    } catch {
      setError('Could not save that decision.');
    } finally {
      setBusy(null);
    }
  }

  const pending = rows?.filter((r) => r.status === 'pending').length ?? 0;

  return (
    <section className="rounded-xl border border-border/70 bg-card overflow-hidden" aria-labelledby="joins-h">
      <header className="px-4 pt-4 pb-3">
        <h2 id="joins-h" className="text-sm font-semibold text-foreground">
          Join requests{pending > 0 && <span className="ml-2 text-xs font-medium text-amber-700 dark:text-amber-400">{pending} waiting</span>}
        </h2>
        <p className="text-xs text-muted-foreground">Only approved participants can submit a project.</p>
      </header>
      {error && (
        <p role="alert" className="px-4 pb-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {rows === null && !error ? (
        <p className="px-4 pb-4 text-sm text-muted-foreground">Loading…</p>
      ) : rows && rows.length === 0 ? (
        <p className="px-4 pb-4 text-sm text-muted-foreground">No one has asked to join yet.</p>
      ) : (
        <ul className="divide-y divide-border/60 border-t border-border/60">
          {rows?.map((r) => (
            <li key={r.userId} className="flex items-center gap-3 px-4 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground truncate">{r.name ?? 'Unknown user'}</p>
                <p className="text-xs text-muted-foreground truncate">{r.email}</p>
              </div>
              <span className={`text-xs font-medium rounded-full px-2 py-0.5 capitalize ${TONE[r.status]}`}>{r.status}</span>
              <div className="flex gap-2 text-sm">
                {r.status !== 'approved' && (
                  <button
                    type="button"
                    disabled={busy === r.userId}
                    onClick={() => decide(r.userId, 'approved')}
                    className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline disabled:opacity-50"
                  >
                    Approve
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button
                    type="button"
                    disabled={busy === r.userId}
                    onClick={() => decide(r.userId, 'rejected')}
                    className="font-medium text-muted-foreground hover:text-foreground hover:underline disabled:opacity-50"
                  >
                    {r.status === 'approved' ? 'Remove' : 'Reject'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
