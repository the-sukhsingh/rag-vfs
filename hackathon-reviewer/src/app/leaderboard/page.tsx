import { getAllEvaluations } from '@/lib/db';
import { LeaderboardTable } from '@/components/leaderboard-table';
import { DottedGuide } from '@/components/ui/dotted-guide';

export const dynamic = 'force-dynamic';

export default async function LeaderboardDashboardPage() {
  const evaluations = await getAllEvaluations();

  return (
    <div className="w-full h-full min-h-dvh max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 font-sans pt-24 relative">
      <DottedGuide
        orientation="vertical"
        dotSize={2}
        gap={8}
        fade="top"
        className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
      />

      {/* Right Vertical Configurable SVG Dotted Guide */}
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
