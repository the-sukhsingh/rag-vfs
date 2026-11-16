import { cookies } from 'next/headers';
import { getAllEvaluations } from '@/lib/db';
import { getHackathonById } from '@/lib/hackathons';
import { LeaderboardTable } from '@/components/leaderboard-table';
import { SubmissionsBoard } from '@/components/open-innovation/submissions-board';
import { listSubmissions } from '@/lib/open-innovation/store';
import { openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { redactSubmission } from '@/lib/open-innovation/views';

export const dynamic = 'force-dynamic';

export default async function LeaderboardDashboardPage() {
  const cookieStore = await cookies();
  const hackathonId = cookieStore.get('selected_hackathon_id')?.value || 'kiroween-grand-final';
  const hackathon = await getHackathonById(hackathonId);

  if (hackathon?.mode === 'open-innovation') {
    const [subs, open] = await Promise.all([listSubmissions(hackathon.id), openMatchSubmissionIds(hackathon.id)]);
    return (
      <div className="w-full min-h-screen max-w-5xl mx-auto px-4 sm:px-6 pt-32 pb-16 font-sans">
        <SubmissionsBoard hackathon={hackathon} submissions={subs.map((s) => (open.has(s.id) ? redactSubmission(s) : s))} />
      </div>
    );
  }

  const evaluations = await getAllEvaluations(hackathonId);

  return (
    <div className="w-full min-h-screen max-w-5xl mx-auto px-4 sm:px-6 pt-32 pb-16 font-sans">
      <LeaderboardTable initialEvaluations={evaluations} />
    </div>
  );
}
