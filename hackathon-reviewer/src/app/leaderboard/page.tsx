import { getAllEvaluations } from '@/lib/db';
import { LeaderboardTable } from '@/components/leaderboard-table';
import { DottedGuide } from '@/components/ui/dotted-guide';

export const dynamic = 'force-dynamic';

export default async function LeaderboardDashboardPage() {
  const evaluations = await getAllEvaluations();

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full bg-white dark:bg-background font-sans selection:bg-[#1E66F5] selection:text-white">
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Left Vertical Configurable SVG Dotted Guide */}
        <DottedGuide
          orientation="vertical"
          dotSize={2}
          gap={8}
          fade="both"
          className="absolute -left-2 top-0 bottom-0 text-slate-300 dark:text-border/70 z-20 hidden md:block"
        />

        {/* Right Vertical Configurable SVG Dotted Guide */}
        <DottedGuide
          orientation="vertical"
          dotSize={2}
          gap={8}
          fade="both"
          className="absolute -right-2 top-0 bottom-0 text-slate-300 dark:text-border/70 z-20 hidden md:block"
        />

        {/* Leaderboard Table Container with Hero UI Design Polish */}
        <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card shadow-xs overflow-hidden">
          <LeaderboardTable initialEvaluations={evaluations} />
        </div>
      </div>
    </div>
  );
}
