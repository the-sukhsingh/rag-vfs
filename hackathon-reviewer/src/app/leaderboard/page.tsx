import { getAllEvaluations } from '@/lib/db';
import { LeaderboardTable } from '@/components/leaderboard-table';
import { DottedGuide } from '@/components/ui/dotted-guide';

export const dynamic = 'force-dynamic';

export default async function LeaderboardDashboardPage() {
  const evaluations = await getAllEvaluations();

  return (
    <div className="relative z-10 w-full min-h-screen max-w-6xl mx-auto px-6 sm:px-8 pt-32 pb-16 font-sans">
      {/* Left Vertical SVG Dotted Guide framing matching homepage */}
      <DottedGuide
        orientation="vertical"
        dotSize={2}
        gap={8}
        fade="top"
        className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
      />

      {/* Right Vertical SVG Dotted Guide framing matching homepage */}
      <DottedGuide
        orientation="vertical"
        dotSize={2}
        gap={8}
        fade="top"
        className="absolute -right-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
      />

      <LeaderboardTable initialEvaluations={evaluations} />
    </div>
  );
}
