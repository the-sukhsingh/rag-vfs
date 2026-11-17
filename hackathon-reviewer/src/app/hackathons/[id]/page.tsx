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

/** One blue family, darkest first, so segments read apart without new colours. */
const SHADES = ['bg-[#1E66F5]', 'bg-[#1E66F5]/75', 'bg-[#1E66F5]/55', 'bg-[#1E66F5]/40', 'bg-[#1E66F5]/25', 'bg-[#1E66F5]/15', 'bg-sky-400/60', 'bg-sky-400/35'];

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
  const shareOf = (j: (typeof judges)[number]) => Math.round((j.weight / totalWeight) * 100);
  const equalSplit = judges.every((j) => j.weight === judges[0]?.weight);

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
        <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
          {/* One bar for the whole score: each segment is a judge's share */}
          <div className="px-4 pt-4 pb-3 space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-foreground">Score split</span>
              <span className="text-muted-foreground">{equalSplit ? 'Every judge counts the same' : 'Weighted by the organizers'}</span>
            </div>
            <div className="flex h-2 gap-0.5" role="img" aria-label={judges.map((j) => `${j.name.replace(/ judge$/i, '')} ${shareOf(j)}%`).join(', ')}>
              {judges.map((j, i) => (
                <span
                  key={j.id}
                  className={`h-full first:rounded-l-full last:rounded-r-full ${SHADES[i % SHADES.length]}`}
                  style={{ flexGrow: Math.max(j.weight, 0.001), flexBasis: 0 }}
                />
              ))}
            </div>
          </div>
          <ul className="divide-y divide-border/60 border-t border-border/60">
            {judges.map((j, i) => (
              <li key={j.id} className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[10rem_minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 px-4 py-3">
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-foreground">
                  <span className={`size-2 rounded-full shrink-0 translate-y-px ${SHADES[i % SHADES.length]}`} aria-hidden />
                  {j.name.replace(/ judge$/i, '')}
                </span>
                <span className="order-3 col-span-2 sm:order-none sm:col-span-1 pl-[1.125rem] sm:pl-0 text-xs text-muted-foreground leading-relaxed">
                  {j.criteria.join(', ')}
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">{shareOf(j)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
