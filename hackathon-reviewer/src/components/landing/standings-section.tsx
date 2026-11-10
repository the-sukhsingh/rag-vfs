"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProjectEvaluation } from "@/lib/types";

interface StandingsSectionProps {
  topEvaluations: ProjectEvaluation[];
  totalSubmissions: number;
}

export function StandingsSection({
  topEvaluations,
  totalSubmissions,
}: StandingsSectionProps) {
  if (!topEvaluations || topEvaluations.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Current Grand-Final Standings
          </h2>
        </div>

        <Link href="/leaderboard">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold rounded-full border border-slate-200/90 dark:border-border bg-white dark:bg-card hover:bg-slate-100/80 dark:hover:bg-secondary/60 text-slate-900 dark:text-foreground transition-colors cursor-pointer shadow-xs"
          >
            <span>View all {totalSubmissions} submissions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {topEvaluations.map((project, idx) => (
          <Link key={project.id} href={`/project/${project.id}`}>
            <div className="group rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card hover:border-[#1E66F5] dark:hover:border-[#1E66F5] p-6 space-y-4 transition-[transform,border-color,box-shadow] duration-200 ease-out-emil hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer shadow-xs hover:shadow-md">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#1E66F5] font-bold">#{project.rank ?? idx + 1} Contender</span>
                <span className="text-base font-extrabold text-slate-900 dark:text-foreground tabular-nums">
                  {project.totalScore}{" "}
                  <span className="text-xs text-slate-500 font-normal">
                    / {project.rubrics?.reduce((s, r) => s + (Number(r.maxPoints) || 0), 0) || 60} pts
                  </span>
                </span>
              </div>

              <div>
                <div className="font-bold text-sm text-slate-900 dark:text-foreground group-hover:text-[#1E66F5] transition-colors truncate">
                  {project.name}
                </div>
                <div className="text-xs text-slate-500 font-mono">@{project.author}</div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {project.description}
              </p>

              <div className="pt-3 border-t border-slate-100 dark:border-border/50 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span className="flex items-center gap-1.5 font-semibold text-emerald-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {project.verificationRate}% VFS Match
                </span>
                <span className="inline-flex items-center gap-1 text-slate-900 dark:text-slate-200 font-medium">
                  <span>Scorecard</span>
                  <span className="transition-transform duration-150 ease-out-emil group-hover:translate-x-1">→</span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default StandingsSection;
