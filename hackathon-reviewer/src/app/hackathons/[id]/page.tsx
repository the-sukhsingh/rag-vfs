import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHackathonById } from '@/lib/hackathons';
import { submissionsOpen } from '@/lib/hackathon-types';
import { canManageHackathon, getJoinStatus, getSessionUser } from '@/lib/session';
import { JoinButton } from '@/components/open-innovation/join-button';
import { getUserSubmission, listSubmissions } from '@/lib/open-innovation/store';
import { finalStandings, hasMatches, openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { redactSubmission, shortlistHidesScores } from '@/lib/open-innovation/views';
import { SubmissionsBoard } from '@/components/open-innovation/submissions-board';
import { ArenaBoard } from '@/components/open-innovation/arena-board';
import { StatusBadge } from '@/components/open-innovation/hackathon-card';
import { JudgeSplit } from '@/components/open-innovation/judge-split';
import { coloredButtonVariants } from '@/components/ui/colored-button-variants';

export const dynamic = 'force-dynamic';

const primary = coloredButtonVariants({ color: 'blue', size: 'lg' });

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
  const [subs, open, standings, arena, canManage, mine, joinStatus] = await Promise.all([
    listSubmissions(hackathon.id),
    openMatchSubmissionIds(hackathon.id),
    finalStandings(hackathon.id),
    hasMatches(hackathon.id),
    canManageHackathon(user, hackathon.id),
    user?.role === 'participant' ? getUserSubmission(hackathon.id, user.id) : Promise.resolve(undefined),
    getJoinStatus(user, hackathon.id),
  ]);
  const shortlistMode = hackathon.config.mode === 'shortlist';
  const visible = subs.map((s) => {
    const hide = open.has(s.id) || shortlistHidesScores(hackathon, { canManage, isOwner: !!user && s.submittedBy === user.id });
    return hide ? redactSubmission(s) : s;
  });

  let cta: React.ReactNode = null;
  if (canManage) cta = <Link href={`/organize/${hackathon.id}`} className={primary}>Manage hackathon</Link>;
  else if (mine) cta = <Link href={`/submissions/${mine.id}`} className={primary}>View your project</Link>;
  else if (hackathon.status !== 'completed' && user?.role === 'participant' && joinStatus === 'none') cta = <JoinButton hackathonId={hackathon.id} />;
  else if (user?.role === 'participant' && joinStatus === 'pending') cta = <p className="text-sm text-muted-foreground max-w-56">Request sent. An organizer needs to approve it before you can submit.</p>;
  else if (user?.role === 'participant' && joinStatus === 'rejected') cta = <p className="text-sm text-muted-foreground max-w-56">The organizers declined your request to join.</p>;
  else if (submissionsOpen(hackathon) && joinStatus === 'approved') cta = <Link href={`/hackathons/${hackathon.id}/submit`} className={primary}>Submit a project</Link>;
  else if (submissionsOpen(hackathon) && !user) cta = <Link href={`/login?mode=signup&next=/hackathons/${hackathon.id}/submit`} className={primary}>Sign up to enter</Link>;

  const { judges, arena: arenaConfig } = hackathon.config;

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
            {hackathon.submissionDeadline && hackathon.status === 'active' && (
              <>
                <span aria-hidden className="mx-2">·</span>
                {submissionsOpen(hackathon) ? 'Submissions close ' : 'Submissions closed '}
                <time dateTime={hackathon.submissionDeadline} className="font-semibold text-foreground">
                  {new Date(hackathon.submissionDeadline).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC
                </time>
              </>
            )}
          </p>
        </div>
        {cta && <div className="shrink-0">{cta}</div>}
      </header>

      <section aria-labelledby="board-h" className="space-y-4 scroll-mt-28">
        <Heading
          id="board-h"
          title="Leaderboard"
          help={shortlistMode && hackathon.status !== 'completed' && !canManage ? 'Scores are private until the organizers announce results.' : standings ? 'Final standings from the arena.' : arena ? 'Scores stay hidden while a project is still in the arena.' : undefined}
        />
        <SubmissionsBoard hackathon={hackathon} submissions={visible} standings={standings ? Object.fromEntries(standings) : null} />
      </section>

      {arena && !shortlistMode && (
        <section aria-labelledby="arena-h" id="arena" className="scroll-mt-28">
          <ArenaBoard hackathon={hackathon} extras={false} />
        </section>
      )}

      <section aria-labelledby="judges-h" className="space-y-4">
        <Heading
          id="judges-h"
          title="How projects are judged"
          help={shortlistMode ? `Each project is reviewed by ${judges.length} AI judges. The organizers then shortlist the top projects for their own judges to decide.` : `Each project is reviewed by ${judges.length} AI judges. In the arena, a battle counts judges ${arenaConfig.judgeWeight}% and public votes ${100 - arenaConfig.judgeWeight}%.`}
        />
        <JudgeSplit judges={judges} />
      </section>
    </div>
  );
}
