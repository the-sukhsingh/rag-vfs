import { cookies } from 'next/headers';
import { getAllEvaluations } from '@/lib/db';
import { LeaderboardTable } from '@/components/leaderboard-table';

export const dynamic = 'force-dynamic';

export default async function LeaderboardDashboardPage() {
  const cookieStore = await cookies();
  const hackathonId = cookieStore.get('selected_hackathon_id')?.value || 'kiroween-grand-final';
  const evaluations = await getAllEvaluations(hackathonId);

  return (
    <div className="w-full min-h-screen max-w-5xl mx-auto px-4 sm:px-6 pt-32 pb-16 font-sans">
      <LeaderboardTable initialEvaluations={evaluations} />
    </div>
  );
}
