import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAllHackathons } from '@/lib/hackathons';
import { getSessionUser, managedHackathonIds } from '@/lib/session';
import { HackathonCard } from '@/components/open-innovation/hackathon-card';
import { CreateHackathonForm } from '@/components/open-innovation/create-hackathon-form';

export const dynamic = 'force-dynamic';

export default async function OrganizePage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?role=organizer&next=/organize');
  if (user.role !== 'organizer') redirect('/me');

  const [all, ids] = await Promise.all([getAllHackathons(), managedHackathonIds(user)]);
  const mine = all.filter((h) => ids.includes(h.id));

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-10">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">Your hackathons</h1>
        <p className="text-sm text-muted-foreground">Signed in as {user.name}, organizer.</p>
      </header>

      <section aria-labelledby="mine-h" className="space-y-3">
        <h2 id="mine-h" className="text-sm font-semibold text-foreground">Managing</h2>
        {mine.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            You are not organizing a hackathon yet. Create one below, or ask an organizer to add your email.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {mine.map((h) => (
              <HackathonCard
                key={h.id}
                hackathon={h}
                action={
                  <Link href={`/organize/${h.id}`} className="font-medium text-[#1E66F5] hover:underline">
                    Manage
                  </Link>
                }
              />
            ))}
          </div>
        )}
      </section>

      <section id="new" aria-labelledby="new-h" className="space-y-3 scroll-mt-28">
        <h2 id="new-h" className="text-sm font-semibold text-foreground">New hackathon</h2>
        <CreateHackathonForm />
      </section>
    </div>
  );
}
