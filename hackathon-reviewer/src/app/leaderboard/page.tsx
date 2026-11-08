import { getAllEvaluations } from '@/lib/db';
import { LeaderboardTable } from '@/components/leaderboard-table';

export const dynamic = 'force-dynamic';

export default async function LeaderboardDashboardPage() {
  const evaluations = await getAllEvaluations();

  return (
    <div className="w-full min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16 font-sans">
      <LeaderboardTable initialEvaluations={evaluations} />
    </div>
  );
}
