import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHackathonById } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { getUserSubmission, listSubmissions } from '@/lib/open-innovation/store';
import { finalStandings, openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { redactSubmission } from '@/lib/open-innovation/views';
import { SubmissionsBoard } from '@/components/open-innovation/submissions-board';
import { ArenaBoard } from '@/components/open-innovation/arena-board';
import { StatusBadge } from '@/components/open-innovation/hackathon-card';

export const dynamic = 'force-dynamic';

const primary =
  'inline-flex items-center h-9 px-4 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150';
const secondary =
  'inline-flex items-center h-9 px-4 rounded-full border border-border/70 bg-card text-sm font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150';

export default async function HackathonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) notFound();

  const user = await getSessionUser();
  const [subs, open, standings, canManage, mine] = await Promise.all([
    listSubmissions(hackathon.id),
    openMatchSubmissionIds(hackathon.id),
    finalStandings(hackathon.id),
    canManageHackathon(user, hackathon.id),
    user?.role === 'participant' ? getUserSubmission(hackathon.id, user.id) : Promise.resolve(undefined),
  ]);
  const visible = subs.map((s) => (open.has(s.id) ? redactSubmission(s) : s));

  let cta: React.ReactNode = null;
  if (canManage) cta = <Link href={`/organize/${hackathon.id}`} className={primary}>Manage hackathon</Link>;
  else if (mine) cta = <Link href={`/submissions/${mine.id}`} className={primary}>View your project</Link>;
  else if (hackathon.status === 'active' && user?.role === 'participant') cta = <Link href={`/hackathons/${hackathon.id}/submit`} className={primary}>Submit a project</Link>;
  else if (hackathon.status === 'active' && !user) cta = <Link href={`/login?mode=signup&next=/hackathons/${hackathon.id}/submit`} className={primary}>Sign up to enter</Link>;

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-10">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <StatusBadge status={hackathon.status} />
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground [text-wrap:balance]">{hackathon.name}</h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed [text-wrap:pretty]">{hackathon.description}</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {cta}
          <a href="#arena-h" className={secondary}>Arena</a>
          <a href="#board-h" className={secondary}>Leaderboard</a>
        </div>
      </header>

      <section aria-labelledby="judges-h" className="space-y-3">
        <h2 id="judges-h" className="text-sm font-semibold text-foreground">How projects are judged</h2>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {hackathon.config.judges.map((j) => (
            <li key={j.id} className="rounded-xl border border-border/70 bg-card/60 p-3 space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">{j.name.replace(/ judge$/i, '')}</span>
                <span className="text-xs font-mono tabular-nums text-muted-foreground">{j.weight}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{j.criteria.join(', ')}</p>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          Arena matches count judges {hackathon.config.arena.judgeWeight}% and public votes {100 - hackathon.config.arena.judgeWeight}%.
        </p>
      </section>

      <section aria-labelledby="arena-h" id="arena" className="scroll-mt-28">
        <ArenaBoard hackathon={hackathon} />
      </section>

      <section aria-labelledby="board-h" className="space-y-3">
        <h2 id="board-h" className="text-sm font-semibold text-foreground">Leaderboard</h2>
        <SubmissionsBoard hackathon={hackathon} submissions={visible} standings={standings ? Object.fromEntries(standings) : null} />
      </section>
    </div>
  );
}
