"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PlanCards } from "@/components/pricing/plan-cards";

/** Plans are for organizers; entering a hackathon is always free for participants. */
export function PricingSection() {
  return (
    <section id="pricing" className="py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Plans for organizers
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            One pass per hackathon. AI reviews, queue compute, and arena hosting included—participants always enter for free.
          </p>
        </div>
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E66F5] dark:text-blue-400 hover:underline underline-offset-4 shrink-0 group"
        >
          <span>Compare plans &amp; estimate cost</span>
          <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>

      <PlanCards />
    </section>
  );
}

export default PricingSection;
