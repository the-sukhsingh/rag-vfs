import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAllHackathons, getHackathonById } from '@/lib/hackathons';

export const dynamic = 'force-dynamic';

/** The leaderboard lives on each hackathon's page; this opens the selected one. */
export default async function LeaderboardPage() {
  const selected = (await cookies()).get('selected_hackathon_id')?.value;
  const hackathon =
    (selected ? await getHackathonById(selected) : undefined) ??
    (await getAllHackathons()).find((h) => h.status === 'active') ??
    (await getAllHackathons())[0];
  redirect(hackathon ? `/hackathons/${hackathon.id}#board-h` : '/hackathons');
}
