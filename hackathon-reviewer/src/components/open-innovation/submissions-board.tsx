import Link from 'next/link';
import type { Hackathon } from '@/lib/hackathon-types';
import type { Submission } from '@/lib/open-innovation/types';

const STATUS: Record<Submission['status'], { label: string; tone: string }> = {
  queued: { label: 'Queued', tone: 'text-muted-foreground bg-muted/70' },
  running: { label: 'Agents working', tone: 'text-[#1E66F5] dark:text-blue-400 bg-[#1E66F5]/10' },
  judged: { label: 'Judged', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  failed: { label: 'Incomplete', tone: 'text-destructive bg-destructive/10' },
};

/** Leaderboard for an open-innovation hackathon. Scores already redacted by the caller. */
export function SubmissionsBoard({ hackathon, submissions }: { hackathon: Hackathon; submissions: Submission[] }) {
  const ranked = [...submissions].sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || b.createdAt.localeCompare(a.createdAt));
  const judges = hackathon.config?.judges ?? [];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{hackathon.name}</h1>
          <p className="text-sm text-muted-foreground">
            Open innovation. Ranked by the weighted score of {judges.length} judges, out of 100.
          </p>
        </div>
        <Link
          href="/evaluate"
          className="inline-flex items-center h-9 px-4 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150 shrink-0"
        >
          Submit a project
        </Link>
      </header>

      {ranked.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No submissions yet.
        </div>
      ) : (
        <div className="rounded-xl border border-border/70 bg-card/60 overflow-x-auto shadow-2xs">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border/70">
                <th className="font-medium py-2.5 pl-4 w-12">Rank</th>
                <th className="font-medium py-2.5">Project</th>
                {judges.map((j) => (
                  <th key={j.id} className="font-medium py-2.5 px-2 text-right hidden lg:table-cell whitespace-nowrap">
                    {j.name.replace(/ judge$/i, '')}
                  </th>
                ))}
                <th className="font-medium py-2.5 pr-4 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {ranked.map((s, i) => (
                <tr key={s.id} className="hover:bg-muted/20 transition-colors">
                  <td className="py-3 pl-4 font-mono tabular-nums text-muted-foreground">{s.score != null ? String(i + 1).padStart(2, '0') : '–'}</td>
                  <td className="py-3 pr-3 min-w-[14rem]">
                    <Link href={`/submissions/${s.id}`} className="font-semibold text-foreground hover:text-[#1E66F5]">
                      {s.teamName}
                    </Link>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`h-5 px-2 inline-flex items-center rounded-full text-[11px] font-medium ${STATUS[s.status].tone}`}>
                        {STATUS[s.status].label}
                      </span>
                      <span className="text-xs text-muted-foreground line-clamp-1">{s.pitch}</span>
                    </div>
                  </td>
                  {judges.map((j) => (
                    <td key={j.id} className="py-3 px-2 text-right font-mono tabular-nums text-muted-foreground hidden lg:table-cell">
                      {s.judgeScores?.[j.id] ?? '–'}
                    </td>
                  ))}
                  <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-foreground">
                    {s.score ?? (s.judgeScores === null && s.status === 'judged' ? 'Hidden' : '–')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
