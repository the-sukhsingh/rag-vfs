import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHackathonById } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { getUserSubmission, listSubmissions } from '@/lib/open-innovation/store';
import { finalStandings, hasMatches, openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { redactSubmission } from '@/lib/open-innovation/views';
import { SubmissionsBoard } from '@/components/open-innovation/submissions-board';
import { ArenaBoard } from '@/components/open-innovation/arena-board';
import { StatusBadge } from '@/components/open-innovation/hackathon-card';

export const dynamic = 'force-dynamic';

const primary =
  'inline-flex items-center h-10 px-5 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150';

function Heading({ id, title, help }: { id: string; title: string; help?: string }) {
  return (
    <div className="space-y-1">
      <h2 id={id} className="text-lg font-bold tracking-tight text-foreground">
        {title}
      </h2>
      {help && <p className="text-sm text-muted-foreground max-w-2xl">{help}</p>}
    </div>
  );
}

export default async function HackathonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) notFound();

  const user = await getSessionUser();
  const [subs, open, standings, arena, canManage, mine] = await Promise.all([
    listSubmissions(hackathon.id),
    openMatchSubmissionIds(hackathon.id),
    finalStandings(hackathon.id),
    hasMatches(hackathon.id),
    canManageHackathon(user, hackathon.id),
    user?.role === 'participant' ? getUserSubmission(hackathon.id, user.id) : Promise.resolve(undefined),
  ]);
  const visible = subs.map((s) => (open.has(s.id) ? redactSubmission(s) : s));

  let cta: React.ReactNode = null;
  if (canManage) cta = <Link href={`/organize/${hackathon.id}`} className={primary}>Manage hackathon</Link>;
  else if (mine) cta = <Link href={`/submissions/${mine.id}`} className={primary}>View your project</Link>;
  else if (hackathon.status === 'active' && user?.role === 'participant') cta = <Link href={`/hackathons/${hackathon.id}/submit`} className={primary}>Submit a project</Link>;
  else if (hackathon.status === 'active' && !user) cta = <Link href={`/login?mode=signup&next=/hackathons/${hackathon.id}/submit`} className={primary}>Sign up to enter</Link>;

  const { judges, arena: arenaConfig } = hackathon.config;
  const totalWeight = judges.reduce((n, j) => n + j.weight, 0) || 1;
  // Bars are drawn against the heaviest judge, so a longer bar always means a bigger say
  const maxWeight = Math.max(...judges.map((j) => j.weight), 1);

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-14">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-3 min-w-0 max-w-2xl">
          <StatusBadge status={hackathon.status} />
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground [text-wrap:balance]">{hackathon.name}</h1>
          <p className="text-base text-muted-foreground leading-relaxed [text-wrap:pretty]">{hackathon.description}</p>
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground tabular-nums">{subs.length}</span> {subs.length === 1 ? 'project' : 'projects'}
            <span aria-hidden className="mx-2">·</span>
            <span className="font-semibold text-foreground tabular-nums">{judges.length}</span> AI judges
          </p>
        </div>
        {cta && <div className="shrink-0">{cta}</div>}
      </header>

      {arena && (
        <section aria-labelledby="arena-h" id="arena" className="scroll-mt-28">
          <ArenaBoard hackathon={hackathon} />
        </section>
      )}

      <section aria-labelledby="board-h" className="space-y-4 scroll-mt-28">
        <Heading
          id="board-h"
          title="Leaderboard"
          help={standings ? 'Final standings from the arena.' : arena ? 'Scores stay hidden while a project is still in the arena.' : undefined}
        />
        <SubmissionsBoard hackathon={hackathon} submissions={visible} standings={standings ? Object.fromEntries(standings) : null} />
      </section>

      <section aria-labelledby="judges-h" className="space-y-4">
        <Heading
          id="judges-h"
          title="How projects are judged"
          help={`Each project is reviewed by ${judges.length} AI judges. In the arena, a battle counts judges ${arenaConfig.judgeWeight}% and public votes ${100 - arenaConfig.judgeWeight}%.`}
        />
        <ul className="rounded-xl border border-border/70 bg-card divide-y divide-border/60 overflow-hidden">
          {judges.map((j) => {
            const share = Math.round((j.weight / totalWeight) * 100);
            const fill = Math.max(4, Math.round((j.weight / maxWeight) * 100));
            return (
              <li key={j.id} className="grid sm:grid-cols-[10rem_minmax(0,1fr)_12rem] items-center gap-x-4 gap-y-1.5 px-4 py-3">
                <span className="text-sm font-medium text-foreground">{j.name.replace(/ judge$/i, '')}</span>
                <span className="text-xs text-muted-foreground leading-relaxed">{j.criteria.join(', ')}</span>
                <span className="flex items-center gap-3" aria-label={`${share}% of the score`}>
                  <span className="h-2 flex-1 rounded-full bg-muted overflow-hidden" aria-hidden>
                    <span className="block h-full rounded-full bg-[#1E66F5]" style={{ width: `${fill}%` }} />
                  </span>
                  <span className="w-9 text-right text-sm font-semibold font-mono tabular-nums text-foreground">{share}%</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
