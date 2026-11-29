'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Download, Loader2, Star } from 'lucide-react';
import type { Hackathon } from '@/lib/hackathon-types';
import type { Submission } from '@/lib/open-innovation/types';

/**
 * Shortlist judging, for organizers who want the AI to narrow the field and
 * their own judges to pick the winners. Ranks the judged projects, lets the
 * organizer pick a top N or tick projects one by one, and exports the list.
 */
export function ShortlistBoard({ hackathon, submissions }: { hackathon: Hackathon; submissions: Submission[] }) {
  const [picked, setPicked] = useState<Set<string>>(() => new Set(submissions.filter((s) => s.shortlisted).map((s) => s.id)));
  const [size, setSize] = useState(hackathon.config.shortlist.size);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ranked = submissions
    .filter((s) => s.status === 'judged' && s.score != null)
    .sort((a, b) => b.score! - a.score! || a.createdAt.localeCompare(b.createdAt));
  const waiting = submissions.length - ranked.length;

  const call = async (key: string, body: Record<string, unknown>) => {
    setBusy(key);
    setError(null);
    try {
      const res = await fetch(`/api/hackathons/${encodeURIComponent(hackathon.id)}/shortlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error ?? 'Could not update the shortlist.');
      setPicked(new Set<string>(data.shortlist));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const base = `/api/hackathons/${encodeURIComponent(hackathon.id)}/export`;
  const pill =
    'inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-border/70 text-xs font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-40';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/70 bg-card p-4 space-y-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-foreground">Shortlist</h2>
          <p className="text-xs text-muted-foreground">
            This hackathon has no arena. The AI judges rank the projects, you pick the top ones, and your own judges take it from there. Scores stay hidden from
            everyone but organizers and each team until you mark the hackathon finished.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            Top
            <input
              type="number"
              min={1}
              max={100}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="h-8 w-16 px-2 rounded-lg border border-border/70 bg-background text-sm text-foreground tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40"
            />
          </label>
          <button type="button" className={pill} disabled={busy !== null || ranked.length === 0} onClick={() => call('auto', { action: 'auto', size })}>
            {busy === 'auto' ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Star className="size-3.5" aria-hidden />}
            Pick top {Number.isFinite(size) ? size : ''}
          </button>
          <button type="button" className={pill} disabled={busy !== null || picked.size === 0} onClick={() => call('clear', { action: 'clear' })}>
            Clear
          </button>
          <span className="ml-auto flex items-center gap-2">
            <a className={pill} href={`${base}?scope=shortlist`} aria-disabled={picked.size === 0}>
              <Download className="size-3.5" aria-hidden />
              Shortlist CSV
            </a>
            <a className={pill} href={base}>
              <Download className="size-3.5" aria-hidden />
              Full ranking CSV
            </a>
          </span>
        </div>
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>

      {ranked.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No project has been judged yet.</div>
      ) : (
        <div className="rounded-xl border border-border/70 bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border/70">
                <th className="font-medium py-2.5 pl-4 w-12">Rank</th>
                <th className="font-medium py-2.5">Project</th>
                <th className="font-medium py-2.5 text-right">Score</th>
                <th className="font-medium py-2.5 pr-4 text-right">Shortlisted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {ranked.map((s, i) => {
                const on = picked.has(s.id);
                return (
                  <tr key={s.id} className={on ? 'bg-[#1E66F5]/5' : 'hover:bg-muted/20 transition-colors'}>
                    <td className="py-3 pl-4 font-mono tabular-nums text-muted-foreground">{i + 1}</td>
                    <td className="py-3 pr-3 min-w-[12rem]">
                      <Link href={`/submissions/${s.id}`} className="font-medium text-foreground hover:text-[#1E66F5] dark:hover:text-blue-400 transition-colors">
                        {s.teamName}
                      </Link>
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-foreground">{s.score}</td>
                    <td className="py-3 pr-4 text-right">
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={busy !== null}
                        onChange={(e) => call(s.id, { submissionId: s.id, shortlisted: e.target.checked })}
                        aria-label={`Shortlist ${s.teamName}`}
                        className="size-4 accent-[#1E66F5]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="px-4 py-2.5 border-t border-border/60 text-[11px] text-muted-foreground">
            {picked.size} shortlisted{waiting > 0 ? `. ${waiting} project${waiting === 1 ? ' is' : 's are'} not judged yet.` : '.'} Shortlisted projects are locked: teams cannot edit them
            and re-runs are blocked until you remove them.
          </p>
        </div>
      )}
    </div>
  );
}
