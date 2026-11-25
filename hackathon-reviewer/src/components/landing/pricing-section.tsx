"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ColoredButton } from "@/components/ui/colored-button";
import { PAID_PLANS, PLANS, TOP_UP_PACK, type PlanSpec } from "@/lib/open-innovation/plans";

function Feature({ children, inverted }: { children: React.ReactNode; inverted?: boolean }) {
  return (
    <li className="flex items-start gap-2.5">
      <CheckCircle2
        className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${inverted ? "text-white" : "text-[#1E66F5] dark:text-blue-400"}`}
        aria-hidden
      />
      <span>{children}</span>
    </li>
  );
}

function ctaHrefFor(plan: PlanSpec) {
  if (plan.id === "scale") {
    return "mailto:judges@kiroween.dev?subject=Quorum%20Scale%20pass%20($349)";
  }
  return `/login?mode=signup&role=organizer&plan=${plan.id}`;
}

/** Plans are for organizers; entering a hackathon is always free for participants. */
export function PricingSection() {
  const sandbox = PLANS.sandbox;
  return (
    <section id="pricing" className="py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Plans for organizers
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            AI reviews, queue compute, and arena hosting included—no API keys to configure. Participants always enter for free.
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {PAID_PLANS.map((plan) => {
          const inverted = !!plan.recommended;
          const href = ctaHrefFor(plan);
          const isMail = href.startsWith("mailto:");
          return (
            <div
              key={plan.id}
              className={
                inverted
                  ? "rounded-[26px] bg-[#1E66F5] text-white p-7 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]"
                  : "rounded-[26px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-card p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xs"
              }
            >
              <div className="space-y-5 relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`text-sm font-semibold ${inverted ? "text-white" : "text-slate-900 dark:text-slate-100"}`}>
                    {plan.name}
                  </h3>
                  {inverted && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-medium">
                      Most popular
                    </span>
                  )}
                </div>

                <div>
                  <div
                    className={`text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums ${
                      inverted ? "text-white" : "text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    ${plan.priceUsd}
                  </div>
                  <div className={`text-xs mt-1 ${inverted ? "text-blue-100" : "text-slate-500 dark:text-slate-400"}`}>
                    {plan.billingLabel}
                  </div>
                </div>

                <ul
                  className={`space-y-3 pt-5 border-t text-xs ${
                    inverted
                      ? "border-white/20 text-white"
                      : "border-slate-100 dark:border-white/10 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {plan.features.map((f) => (
                    <Feature key={f} inverted={inverted}>
                      {f}
                    </Feature>
                  ))}
                </ul>
              </div>

              {isMail ? (
                <a href={href} className="w-full block relative z-10">
                  <ColoredButton color="neutral" size="lg" className="w-full font-semibold text-xs tracking-tight">
                    <span>{plan.ctaLabel}</span>
                  </ColoredButton>
                </a>
              ) : (
                <Link href={href} className="w-full block relative z-10">
                  {inverted ? (
                    <span className="w-full h-10 rounded-full bg-white hover:bg-slate-100 text-[#1E66F5] font-bold text-xs tracking-tight transition-[background-color,transform] duration-150 shadow-md active:scale-[0.98] inline-flex items-center justify-center">
                      {plan.ctaLabel}
                    </span>
                  ) : (
                    <ColoredButton color="neutral" size="lg" className="w-full font-semibold text-xs tracking-tight">
                      <span>{plan.ctaLabel}</span>
                    </ColoredButton>
                  )}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {/* Sandbox free trial banner */}
      <div className="rounded-[22px] border border-slate-200/90 dark:border-white/10 bg-slate-50/70 dark:bg-card/70 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{sandbox.name}</span>
            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200 tabular-nums">
              $0 · {sandbox.includedSubmissions} projects
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {sandbox.description} Top-up packs for paid passes are{" "}
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
              ${TOP_UP_PACK.priceUsd} / +{TOP_UP_PACK.submissions} reviews
            </span>
            .
          </p>
        </div>
        <Link href={ctaHrefFor(sandbox)} className="shrink-0">
          <ColoredButton color="neutral" size="lg" className="font-semibold text-xs tracking-tight">
            <span>{sandbox.ctaLabel}</span>
          </ColoredButton>
        </Link>
      </div>
    </section>
  );
}

export default PricingSection;
