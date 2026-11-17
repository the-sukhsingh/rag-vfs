import Link from 'next/link';
import type { Hackathon } from '@/lib/hackathon-types';
import type { Submission } from '@/lib/open-innovation/types';

const STATUS: Record<Submission['status'], { label: string; tone: string }> = {
  queued: { label: 'Queued', tone: 'text-muted-foreground bg-muted/70' },
  running: { label: 'Agents working', tone: 'text-[#1E66F5] dark:text-blue-400 bg-[#1E66F5]/10' },
  judged: { label: 'Judged', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  failed: { label: 'Incomplete', tone: 'text-destructive bg-destructive/10' },
};

/** Ranked submissions for one hackathon. Scores already redacted by the caller where hidden. */
export function SubmissionsBoard({
  hackathon,
  submissions,
  standings,
}: {
  hackathon: Hackathon;
  submissions: Submission[];
  /** Set once the arena has a champion: places follow the tournament, not the raw score */
  standings?: Record<string, { place: number; outcome: string }> | null;
}) {
  const ranked = [...submissions].sort((a, b) => {
    const pa = standings?.[a.id]?.place ?? Infinity;
    const pb = standings?.[b.id]?.place ?? Infinity;
    return pa - pb || (b.score ?? -1) - (a.score ?? -1) || b.createdAt.localeCompare(a.createdAt);
  });
  const judges = hackathon.config.judges;

  if (ranked.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-1">
        <p className="text-sm font-medium text-foreground">No projects yet</p>
        <p className="text-sm text-muted-foreground">Submitted projects appear here as soon as their review starts.</p>
      </div>
    );
  }

  let rank = 0;
  return (
    <div className="rounded-xl border border-border/70 bg-card/60 overflow-x-auto shadow-2xs">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground border-b border-border/70">
            <th className="font-medium py-2.5 pl-4 w-14">Rank</th>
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
          {ranked.map((s) => {
            const hidden = s.status === 'judged' && s.score == null;
            const stand = standings?.[s.id];
            if (!standings && s.score != null) rank++;
            return (
              <tr key={s.id} className="hover:bg-muted/20 transition-colors">
                <td className="py-3 pl-4 font-mono tabular-nums text-muted-foreground">{stand ? String(stand.place).padStart(2, '0') : !standings && s.score != null ? String(rank).padStart(2, '0') : '–'}</td>
                <td className="py-3 pr-3 min-w-[14rem]">
                  <Link href={`/submissions/${s.id}`} className="font-semibold text-foreground hover:text-[#1E66F5]">
                    {s.teamName}
                  </Link>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`h-5 px-2 inline-flex items-center rounded-full text-[11px] font-medium shrink-0 ${stand ? (stand.place === 1 ? 'text-white bg-[#1E66F5]' : 'text-foreground bg-muted') : STATUS[s.status].tone}`}>
                      {stand ? stand.outcome : hidden ? 'In the arena' : STATUS[s.status].label}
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
                  {hidden ? <span className="font-sans font-normal text-xs text-muted-foreground">Hidden</span> : (s.score ?? '–')}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
