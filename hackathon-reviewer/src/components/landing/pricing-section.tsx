"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { ColoredButton } from "@/components/ui/colored-button";

export function PricingSection() {
  return (
    <section className="py-12 space-y-10">
      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Simple, transparent judging plans
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Proven at scale from local student hackathons to 1,000+ developer global competitions.
        </p>
      </div>

      {/* 3-Column Pricing Grid mirroring Testimonials Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Tier 1: Community Free */}
        <div className="rounded-[26px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-card p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase text-slate-500 dark:text-slate-400">
                Community Tier
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-secondary text-slate-700 dark:text-slate-300 font-mono">
                Open Source
              </span>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                $0
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Free forever for local &amp; student hackathons
              </div>
            </div>

            <ul className="space-y-3 pt-5 border-t border-slate-100 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Up to 50 repository evaluations per month</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Standard 60-point Grand-Final Rubrics</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>In-memory RAM Virtual File System (VFS)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Deterministic AST line citation proofs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Public Leaderboard &amp; JSON proof exports</span>
              </li>
            </ul>
          </div>

          <Link href="/evaluate" className="w-full block">
            <ColoredButton
              color="neutral"
              size="lg"
              className="w-full font-semibold text-xs tracking-tight"
            >
              <span>Start Free Evaluation</span>
            </ColoredButton>
          </Link>
        </div>

        {/* Tier 2: Grand-Final Enterprise (Signature Royal Blue Hero Card) */}
        <div className="rounded-[26px] bg-[#1E66F5] text-white p-7 sm:p-8 flex flex-col justify-between space-y-6 relative overflow-hidden shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]">
          <div className="space-y-5 relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase text-blue-100">
                Grand-Final Enterprise
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-mono font-semibold backdrop-blur-xs">
                Most Popular
              </span>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                $499
              </div>
              <div className="text-xs text-blue-100 mt-1">
                Per hackathon · Unlimited contenders
              </div>
            </div>

            <ul className="space-y-3 pt-5 border-t border-white/20 text-xs text-white">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Unlimited repository submissions &amp; re-runs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Sub-3 minute batch evaluations across 140+ repos</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Dedicated Inngest concurrency pools (80+ workers)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Custom rubric YAML schema calibration</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Cryptographic judge audit log &amp; webhooks</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Concurrency lock &amp; race condition verification</span>
              </li>
            </ul>
          </div>

          <Link href="/evaluate" className="w-full block relative z-10">
            <button
              type="button"
              className="w-full h-10 rounded-full bg-white hover:bg-slate-100 text-[#1E66F5] font-bold text-xs tracking-tight transition-all cursor-pointer shadow-md active:scale-[0.98]"
            >
              Deploy Reviewer Studio
            </button>
          </Link>
        </div>

        {/* Tier 3: Foundation & Series */}
        <div className="rounded-[26px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-card p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase text-slate-500 dark:text-slate-400">
                Ecosystem Series
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-secondary text-slate-700 dark:text-slate-300 font-mono">
                Foundations
              </span>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                $999
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Multi-track series &amp; global foundations
              </div>
            </div>

            <ul className="space-y-3 pt-5 border-t border-slate-100 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Multi-hackathon organization &amp; track management</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Custom deterministic AST node queries &amp; rules</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Private VPC / isolated self-hosted execution node</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Tailored multi-discipline scoring algorithms</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                <span>Dedicated 24/7 technical incident response SLA</span>
              </li>
            </ul>
          </div>

          <Link href="/evaluate" className="w-full block">
            <ColoredButton
              color="neutral"
              size="lg"
              className="w-full font-semibold text-xs tracking-tight"
            >
              <span>Deploy Ecosystem Studio</span>
            </ColoredButton>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PricingSection;


