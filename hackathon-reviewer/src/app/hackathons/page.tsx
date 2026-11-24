import Link from 'next/link';
import { getAllHackathons } from '@/lib/hackathons';
import { getSessionUser, isHackathonParticipant, managedHackathonIds } from '@/lib/session';
import { HackathonCard } from '@/components/open-innovation/hackathon-card';
import { coloredButtonVariants } from '@/components/ui/colored-button-variants';

export const dynamic = 'force-dynamic';

export default async function HackathonsPage() {
  const [hackathons, user] = await Promise.all([getAllHackathons(), getSessionUser()]);
  const managed = new Set(await managedHackathonIds(user));
  const joined = new Set(
    (await Promise.all(hackathons.map(async (h) => ((await isHackathonParticipant(user, h.id)) ? h.id : null)))).filter(Boolean) as string[],
  );
  const order = { active: 0, upcoming: 1, completed: 2 } as const;
  const sorted = [...hackathons].sort((a, b) => order[a.status] - order[b.status]);

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">Hackathons</h1>
          <p className="text-sm text-muted-foreground">Open innovation: build anything, and every project gets the same review.</p>
        </div>
        {user?.role === 'organizer' && (
          <Link href="/organize#new" className={coloredButtonVariants({ color: 'blue', size: 'lg', className: 'h-9' })}>
            New hackathon
          </Link>
        )}
      </header>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No hackathons yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {sorted.map((h) => (
            <HackathonCard
              key={h.id}
              hackathon={h}
              action={
                managed.has(h.id) ? (
                  <Link href={`/organize/${h.id}`} className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline">
                    Manage
                  </Link>
                ) : user?.role === 'participant' && h.status === 'active' && joined.has(h.id) ? (
                  <Link href={`/hackathons/${h.id}/submit`} className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline">
                    Submit a project
                  </Link>
                ) : user?.role === 'participant' && h.status !== 'completed' ? (
                  <Link href={`/hackathons/${h.id}`} className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline">
                    Join
                  </Link>
                ) : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
