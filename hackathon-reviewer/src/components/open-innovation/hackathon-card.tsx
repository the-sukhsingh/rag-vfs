import Link from 'next/link';
import type { Hackathon } from '@/lib/hackathon-types';

export const STATUS_COPY: Record<Hackathon['status'], { label: string; tone: string }> = {
  active: { label: 'Open for submissions', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  upcoming: { label: 'Upcoming', tone: 'text-amber-700 dark:text-amber-400 bg-amber-500/10' },
  completed: { label: 'Finished', tone: 'text-muted-foreground bg-muted/70' },
};

export function StatusBadge({ status }: { status: Hackathon['status'] }) {
  const s = STATUS_COPY[status];
  return <span className={`inline-flex h-5 px-2 items-center rounded-full text-[11px] font-medium ${s.tone}`}>{s.label}</span>;
}

export function HackathonCard({ hackathon, action }: { hackathon: Hackathon; action?: React.ReactNode }) {
  const n = hackathon.submissionsCount ?? 0;
  return (
    <article className="group relative flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/60 p-5 shadow-2xs hover:border-[#1E66F5]/50 transition-[border-color] duration-150">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-bold tracking-tight text-foreground">
          <Link href={`/hackathons/${hackathon.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {hackathon.name}
          </Link>
        </h3>
        <StatusBadge status={hackathon.status} />
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{hackathon.description}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-2 text-xs text-muted-foreground">
        <span>
          {n} {n === 1 ? 'project' : 'projects'}, {hackathon.config.judges.length} AI judges
        </span>
        {action && <span className="relative z-10">{action}</span>}
      </div>
    </article>
  );
}
