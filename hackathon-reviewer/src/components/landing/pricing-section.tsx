"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { ColoredButton } from "@/components/ui/colored-button";

const ORGANIZER_SIGNUP = "/login?mode=signup&role=organizer";

function Feature({ children, inverted }: { children: React.ReactNode; inverted?: boolean }) {
  return (
    <li className="flex items-start gap-2.5">
      <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${inverted ? "text-white" : "text-[#1E66F5] dark:text-blue-400"}`} aria-hidden />
      <span>{children}</span>
    </li>
  );
}

/** Plans are for organizers; entering a hackathon is always free for participants. */
export function PricingSection() {
  return (
    <section className="py-12 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">Plans for organizers</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Participants always enter for free.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="rounded-[26px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-card p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xs">
          <div className="space-y-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Community</h3>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">$0</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">For local and student hackathons</div>
            </div>
            <ul className="space-y-3 pt-5 border-t border-slate-100 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
              <Feature>Up to 50 projects a month</Feature>
              <Feature>Five AI judges with the default criteria</Feature>
              <Feature>A live review page for every project</Feature>
              <Feature>Public leaderboard and arena voting</Feature>
            </ul>
          </div>
          <Link href={ORGANIZER_SIGNUP} className="w-full block">
            <ColoredButton color="neutral" size="lg" className="w-full font-semibold text-xs tracking-tight">
              <span>Start for free</span>
            </ColoredButton>
          </Link>
        </div>

        <div className="rounded-[26px] bg-[#1E66F5] text-white p-7 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]">
          <div className="space-y-5 relative z-10">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Event</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-medium">Most popular</span>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">$499</div>
              <div className="text-xs text-blue-100 mt-1">Per hackathon, unlimited participants</div>
            </div>
            <ul className="space-y-3 pt-5 border-t border-white/20 text-xs text-white">
              <Feature inverted>Unlimited projects and re-reviews</Feature>
              <Feature inverted>Up to eight judges with your own criteria and weights</Feature>
              <Feature inverted>Unlimited co-organizers</Feature>
              <Feature inverted>Arena with your own judge and vote split</Feature>
              <Feature inverted>Private repositories</Feature>
            </ul>
          </div>
          <Link href={ORGANIZER_SIGNUP} className="w-full block relative z-10">
            <span className="w-full h-10 rounded-full bg-white hover:bg-slate-100 text-[#1E66F5] dark:text-blue-400 font-bold text-xs tracking-tight transition-[background-color,transform] duration-150 shadow-md active:scale-[0.98] inline-flex items-center justify-center">
              Run a hackathon
            </span>
          </Link>
        </div>

        <div className="rounded-[26px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-card p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xs">
          <div className="space-y-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Series</h3>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">$999</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">For multi-event series and foundations</div>
            </div>
            <ul className="space-y-3 pt-5 border-t border-slate-100 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
              <Feature>Everything in Event, for every hackathon in the series</Feature>
              <Feature>One organizer team across all events</Feature>
              <Feature>Priority review capacity near deadlines</Feature>
              <Feature>Dedicated support</Feature>
            </ul>
          </div>
          <a href="mailto:judges@kiroween.dev?subject=Series%20plan" className="w-full block">
            <ColoredButton color="neutral" size="lg" className="w-full font-semibold text-xs tracking-tight">
              <span>Talk to us</span>
            </ColoredButton>
          </a>
        </div>
      </div>
    </section>
  );
}

export default PricingSection;
