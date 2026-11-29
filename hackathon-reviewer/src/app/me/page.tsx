import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAllHackathons } from '@/lib/hackathons';
import { getSessionUser } from '@/lib/session';
import { listUserSubmissions } from '@/lib/open-innovation/store';
import { openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { HackathonCard } from '@/components/open-innovation/hackathon-card';

export const dynamic = 'force-dynamic';

const STATUS = {
  submitted: 'Submitted. Waiting for the organizers to start judging',
  queued: 'Queued for review',
  running: 'Agents are reviewing it',
  judged: 'Judged',
  failed: 'Review incomplete',
} as const;

export default async function MyProjectsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/me');
  if (user.role === 'organizer') redirect('/organize');

  const [subs, hackathons, open] = await Promise.all([listUserSubmissions(user.id), getAllHackathons(), openMatchSubmissionIds()]);
  const byId = new Map(hackathons.map((h) => [h.id, h]));
  const enteredIds = new Set(subs.map((s) => s.hackathonId));
  const openToEnter = hackathons.filter((h) => h.status === 'active' && !enteredIds.has(h.id));

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-10">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">Your projects</h1>
        <p className="text-sm text-muted-foreground">Signed in as {user.name}, participant.</p>
      </header>

      <section aria-labelledby="mine-h" className="space-y-3">
        <h2 id="mine-h" className="text-sm font-semibold text-foreground">Submitted</h2>
        {subs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            You have not submitted a project yet.
          </div>
        ) : (
          <ul className="rounded-xl border border-border/70 bg-card/60 divide-y divide-border/50 shadow-2xs">
            {subs.map((s) => {
              const h = byId.get(s.hackathonId);
              const hidden = open.has(s.id);
              return (
                <li key={s.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <Link href={`/submissions/${s.id}`} className="text-sm font-semibold text-foreground hover:text-[#1E66F5] dark:hover:text-blue-400">
                      {s.teamName}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {h?.name ?? s.hackathonId}. {hidden ? 'In an arena match' : STATUS[s.status]}.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {!hidden && s.score != null ? (
                      <span className="text-lg font-extrabold tabular-nums text-foreground">
                        {s.score}
                        <span className="text-xs font-normal text-muted-foreground"> / 100</span>
                      </span>
                    ) : (
                      <Link href={`/submissions/${s.id}`} className="text-xs font-medium text-[#1E66F5] dark:text-blue-400 hover:underline">
                        {hidden ? 'Scores hidden until voting closes' : 'Open'}
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {openToEnter.length > 0 && (
        <section aria-labelledby="open-h" className="space-y-3">
          <h2 id="open-h" className="text-sm font-semibold text-foreground">Open for submissions</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {openToEnter.map((h) => (
              <HackathonCard
                key={h.id}
                hackathon={h}
                action={
                  <Link href={`/hackathons/${h.id}/submit`} className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline">
                    Submit a project
                  </Link>
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
