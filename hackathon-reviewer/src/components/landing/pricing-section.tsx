"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export function PricingSection() {
  return (
    <section className="py-16 sm:py-20 space-y-10">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Simple, transparent judging plans
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          From regional hackathons to 1,000+ developer global competitions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
        {/* Free Tier */}
        <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase text-slate-500">
                Community Tier
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-secondary text-slate-700 dark:text-slate-300 font-mono">
                Open Source
              </span>
            </div>

            <div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                $0
              </div>
              <div className="text-xs text-slate-500 mt-1">Free forever for local &amp; student hackathons</div>
            </div>

            <ul className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-border/60 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5]" />
                <span>Up to 50 repository evaluations per month</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5]" />
                <span>Standard 60-point Grand-Final Rubrics</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5]" />
                <span>In-memory RAM VFS indexing</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5]" />
                <span>Public Leaderboard &amp; JSON proof exports</span>
              </li>
            </ul>
          </div>

          <Link href="/evaluate">
            <button
              type="button"
              className="w-full h-10 rounded-full border border-slate-300 dark:border-border bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-secondary/60 text-slate-900 dark:text-foreground font-semibold text-xs tracking-tight transition-all cursor-pointer"
            >
              Start Free Evaluation
            </button>
          </Link>
        </div>

        {/* Enterprise Tier: Signature Royal Blue */}
        <div className="rounded-3xl bg-[#1E66F5] text-white p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase text-blue-100">
                Grand-Final Enterprise
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-mono font-semibold">
                Most Popular
              </span>
            </div>

            <div>
              <div className="text-3xl font-extrabold text-white tracking-tight">
                $499
              </div>
              <div className="text-xs text-blue-100 mt-1">Per hackathon · Unlimited contenders</div>
            </div>

            <ul className="space-y-2.5 pt-4 border-t border-white/20 text-xs text-white">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                <span>Unlimited repository submissions &amp; re-runs</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                <span>Dedicated Inngest concurrency pools</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                <span>Custom rubric YAML schema calibration</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                <span>Cryptographic judge audit log &amp; webhooks</span>
              </li>
            </ul>
          </div>

          <Link href="/evaluate">
            <button
              type="button"
              className="w-full h-10 rounded-full bg-white hover:bg-slate-100 text-[#1E66F5] font-bold text-xs tracking-tight transition-all cursor-pointer border border-white/30"
            >
              Deploy Reviewer Studio
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PricingSection;

