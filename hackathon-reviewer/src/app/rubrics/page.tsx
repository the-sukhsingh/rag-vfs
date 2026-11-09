import Link from 'next/link';
import { Sliders } from 'lucide-react';
import { getSettings } from '@/lib/settings';

export default async function RubricsPage() {
  const settings = await getSettings();
  const rubrics = settings.rubricWeights;
  const totalPoints = rubrics.reduce((sum, r) => sum + (Number(r.maxPoints) || 0), 0);

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Evaluation Rubrics
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {rubrics.length} evaluation tracks · {totalPoints} points maximum total
          </p>
        </div>

        <Link
          href="/settings"
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/80 bg-card hover:bg-muted text-xs font-medium text-foreground transition-colors shrink-0 shadow-2xs"
        >
          <Sliders className="size-3.5 text-muted-foreground" />
          <span>Customize in Settings</span>
        </Link>
      </div>

      {/* Rubrics Grid (Matches Project Scorecard Architecture) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rubrics.map((r, idx) => (
          <article
            key={r.id || idx}
            className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-3 shadow-xs hover:border-[#1E66F5] transition-colors"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                <span className="text-xs font-mono font-normal text-muted-foreground mr-1.5">
                  #{idx + 1}
                </span>
                {r.name}
              </h2>
              <span className="font-mono text-xs font-extrabold text-[#1E66F5] tabular-nums shrink-0">
                {r.maxPoints} pts
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {r.description}
            </p>

            <div className="pt-2.5 border-t border-slate-100 dark:border-border/50 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>Track ID: <code>{r.id}</code></span>
              <span>Weight: {r.maxPoints} / {totalPoints} pts</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
