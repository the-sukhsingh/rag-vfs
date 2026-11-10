"use client";

import React from "react";
import Link from "next/link";
import { UploadCloud, ChevronRight } from "lucide-react";
import { ColoredButton } from "@/components/ui/colored-button";

export function CtaSection() {
  return (
    <section className="py-20">
      <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-slate-50/70 dark:bg-card/70 p-10 sm:p-12 text-center space-y-5 shadow-xs">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Ready to evaluate hackathon repositories?
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
          Queue candidate codebases for automated judging with verified source line citations and durable Inngest background orchestration.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
          <Link href="/evaluate">
            <ColoredButton
              color="blue"
              size="xl"
              className="pl-6 pr-5 group/cta"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Launch Reviewer Studio</span>
              <ChevronRight className="w-4 h-4 stroke-[2.2] transition-transform duration-150 ease-out-emil group-hover/cta:translate-x-1 ml-0.5" />
            </ColoredButton>
          </Link>

          <Link href="/leaderboard">
            <ColoredButton
              color="neutral"
              size="xl"
              className="pl-6 pr-5 group/cta"
            >
              <span>Browse Full Leaderboard</span>
              <ChevronRight className="w-4 h-4 stroke-[2] text-slate-400 group-hover/cta:text-slate-600 dark:group-hover/cta:text-slate-200 transition-[transform,color] duration-150 ease-out-emil group-hover/cta:translate-x-1 ml-0.5" />
            </ColoredButton>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default CtaSection;

