import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Submission } from "@/lib/open-innovation/types";

/** The top judged projects of the featured hackathon. Callers pass only projects whose scores are public. */
export function StandingsSection({
  hackathonId,
  hackathonName,
  top,
  total,
}: {
  hackathonId: string;
  hackathonName: string;
  top: Submission[];
  total: number;
}) {
  if (top.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">Leading right now</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{hackathonName}</p>
        </div>
        <Link
          href={`/hackathons/${hackathonId}`}
          className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold rounded-full border border-slate-200/90 dark:border-border bg-white dark:bg-card hover:bg-slate-100/80 dark:hover:bg-secondary/60 text-slate-900 dark:text-foreground transition-colors"
        >
          <span>
            All {total} {total === 1 ? "project" : "projects"}
          </span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {top.map((s, i) => (
          <Link
            key={s.id}
            href={`/submissions/${s.id}`}
            className="group rounded-3xl border border-slate-200/90 dark:border-border bg-white dark:bg-card hover:border-[#1E66F5] p-6 space-y-4 transition-[border-color] duration-150 shadow-xs"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-[#1E66F5] dark:text-blue-400">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-base font-extrabold text-slate-900 dark:text-foreground tabular-nums">
                {s.score}
                <span className="text-xs text-slate-500 font-normal"> / 100</span>
              </span>
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-foreground group-hover:text-[#1E66F5] dark:group-hover:text-blue-400 transition-colors truncate">{s.teamName}</div>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">{s.pitch}</p>
            <div className="pt-3 border-t border-slate-100 dark:border-border flex items-center justify-end text-xs font-medium text-slate-900 dark:text-slate-200">
              <span className="inline-flex items-center gap-1">
                Open review
                <ArrowRight className="size-3.5 transition-transform duration-150 ease-out-emil group-hover:translate-x-0.5" aria-hidden />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default StandingsSection;
