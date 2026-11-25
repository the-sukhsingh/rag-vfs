"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, CheckCircle2, ChevronRight, Minus, Plus, ShieldCheck } from "lucide-react";
import { ColoredButton } from "@/components/ui/colored-button";
import { DottedGuide } from "@/components/ui/dotted-guide";
import { PAID_PLANS, PLANS, TOP_UP_PACK, recommendPlanForCount, type PlanSpec } from "@/lib/open-innovation/plans";

function Divider() {
  return <DottedGuide orientation="horizontal" dotSize={2} gap={8} className="text-neutral-400 dark:text-border" />;
}

function ctaHrefFor(plan: PlanSpec) {
  if (plan.id === "scale") {
    return "mailto:judges@kiroween.dev?subject=Quorum%20Scale%20pass%20($349)";
  }
  return `/login?mode=signup&role=organizer&plan=${plan.id}`;
}

type MatrixCell = string | boolean;
interface MatrixGroup {
  group: string;
  rows: { label: string; sandbox: MatrixCell; starter: MatrixCell; event: MatrixCell; scale: MatrixCell }[];
}

const COMPARISON_GROUPS: MatrixGroup[] = [
  {
    group: "Review volume & guardrails",
    rows: [
      { label: "AI-reviewed projects included", sandbox: "3 projects", starter: "50 projects", event: "150 projects", scale: "500 projects" },
      { label: "Re-reviews per project (edits & reruns)", sandbox: "1 per project", starter: "1 per project", event: "2 per project", scale: "3 per project" },
      { label: "Top-up review packs (+25 projects)", sandbox: false, starter: `$${TOP_UP_PACK.priceUsd} / pack`, event: `$${TOP_UP_PACK.priceUsd} / pack`, scale: `$${TOP_UP_PACK.priceUsd} / pack` },
      { label: "Fact-check claim cap per submission", sandbox: "18 claims", starter: "18 claims", event: "18 claims", scale: "18 claims" },
    ],
  },
  {
    group: "Judging & arena",
    rows: [
      { label: "AI judge personas & custom weights", sandbox: "Up to 5 judges", starter: "Up to 6 judges", event: "Up to 8 judges", scale: "Up to 8 judges" },
      { label: "Public YouTube demo video review", sandbox: true, starter: true, event: true, scale: true },
      { label: "Line-verified repository citations", sandbox: true, starter: true, event: true, scale: true },
      { label: "Private GitHub repositories", sandbox: false, starter: false, event: true, scale: true },
      { label: "Configurable arena judge / vote ratio", sandbox: "Default 70/30", starter: "Custom 0–100%", event: "Custom 0–100%", scale: "Custom 0–100%" },
    ],
  },
  {
    group: "Team & reliability",
    rows: [
      { label: "Managed Gemini AI & Inngest queue", sandbox: true, starter: true, event: true, scale: true },
      { label: "Co-organizers invited by email", sandbox: "Up to 2", starter: "Up to 5", event: "Unlimited", scale: "Unlimited" },
      { label: "Priority deadline burst queue", sandbox: false, starter: false, event: false, scale: true },
      { label: "Per-submission token & cost breakdown", sandbox: true, starter: true, event: true, scale: true },
      { label: "Dedicated weekend support", sandbox: "Email", starter: "Email", event: "Priority email", scale: "Dedicated Slack / email" },
    ],
  },
];

const PRICING_FAQS = [
  {
    question: "Do I need my own Gemini API key or Inngest account?",
    answer:
      "No. Every pass includes managed Gemini AI calls, durable Inngest workflow execution, repository cloning, and arena hosting out of the box. Organizers never touch API keys or billing quotas.",
  },
  {
    question: "What counts as one AI review credit?",
    answer:
      "One initial submission pipeline run (code analysis, demo video watch, live-site visit, fact-check, judge scoring, and dossier) uses 1 credit. If a participant edits and resubmits, or an organizer clicks Re-run, that uses 1 credit—capped per submission so a single team can never exhaust your event pool.",
  },
  {
    question: "Why does Sandbox include 3 projects?",
    answer:
      "Sandbox lets you test the full pipeline end-to-end on 2–3 real repositories and demo videos with your team before opening registration to participants, with zero upfront cost.",
  },
  {
    question: "What happens if more teams submit than my plan includes?",
    answer:
      "Existing reviews, scores, leaderboards, and arena voting stay live. Before hitting your cap, you can add +25 review top-up packs for $29 or upgrade from Event to Scale without recreating your hackathon.",
  },
  {
    question: "Are participants charged anything?",
    answer:
      "Never. Joining a hackathon, submitting a project, watching live review progress, and voting in the arena are always free for participants.",
  },
  {
    question: "Do you offer multi-event or student club pricing?",
    answer:
      "Yes. Foundations, MLH/university organizers running multiple hackathons a year, and accelerator cohorts can email judges@kiroween.dev for bundled multi-event pricing.",
  },
];

const PRESETS = [
  { label: "3 (Sandbox)", value: 3 },
  { label: "50 (Starter)", value: 50 },
  { label: "150 (Event)", value: 150 },
  { label: "300 (University)", value: 300 },
  { label: "500 (Scale)", value: 500 },
];

function CellValue({ value }: { value: MatrixCell }) {
  if (value === true) {
    return <CheckCircle2 className="size-4 text-[#1E66F5] dark:text-blue-400 mx-auto" aria-label="Included" />;
  }
  if (value === false) {
    return <Minus className="size-4 text-muted-foreground/40 mx-auto" aria-label="Not included" />;
  }
  return <span className="text-xs font-medium text-foreground tabular-nums">{value}</span>;
}

export function PricingPageClient() {
  const [expectedProjects, setExpectedProjects] = useState(120);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const shouldReduceMotion = useReducedMotion();

  const estimate = recommendPlanForCount(expectedProjects);
  const perProjectCost = estimate.totalUsd > 0 ? (estimate.totalUsd / expectedProjects).toFixed(2) : "0.00";

  return (
    <div className="relative min-h-screen w-full bg-white dark:bg-background font-sans selection:bg-[#1E66F5] selection:text-white overflow-x-hidden">
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-8 pt-32 pb-16">
        <DottedGuide orientation="vertical" dotSize={2} gap={8} fade="top" className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border z-20" />
        <DottedGuide orientation="vertical" dotSize={2} gap={8} fade="top" className="absolute -right-2 top-0 bottom-0 text-neutral-400 dark:text-border z-20" />

        {/* Above the fold: Headline + 3-card tiers */}
        <section className="pb-14 space-y-10">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-foreground leading-[1.12] [text-wrap:balance]">
              Event pricing built for real hackathons—without per-seat surprises
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl [text-wrap:pretty]">
              One flat pass per hackathon covers every AI code review, YouTube demo watch, claim verification, judge panel, and arena card. Participants always enter for free.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium">
              <a href="#compare" className="inline-flex items-center gap-1 text-[#1E66F5] dark:text-blue-400 hover:underline underline-offset-4">
                Compare plans
                <ArrowRight className="size-3.5" aria-hidden />
              </a>
              <span className="text-muted-foreground">·</span>
              <a href="#estimator" className="text-muted-foreground hover:text-foreground transition-colors">
                Estimate event size
              </a>
            </div>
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
                      <h2 className={`text-sm font-semibold ${inverted ? "text-white" : "text-slate-900 dark:text-slate-100"}`}>
                        {plan.name}
                      </h2>
                      {inverted && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-medium">
                          Recommended
                        </span>
                      )}
                    </div>

                    <div>
                      <div className={`text-4xl font-extrabold tracking-tight tabular-nums ${inverted ? "text-white" : "text-slate-900 dark:text-slate-100"}`}>
                        ${plan.priceUsd}
                      </div>
                      <div className={`text-xs mt-1 ${inverted ? "text-blue-100" : "text-slate-500 dark:text-slate-400"}`}>
                        {plan.billingLabel}
                      </div>
                    </div>

                    <p className={`text-xs leading-relaxed ${inverted ? "text-blue-50" : "text-slate-600 dark:text-slate-400"}`}>
                      {plan.description}
                    </p>

                    <ul
                      className={`space-y-3 pt-5 border-t text-xs ${
                        inverted ? "border-white/20 text-white" : "border-slate-100 dark:border-white/10 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${inverted ? "text-white" : "text-[#1E66F5] dark:text-blue-400"}`}
                            aria-hidden
                          />
                          <span>{f}</span>
                        </li>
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

          <div className="rounded-[22px] border border-slate-200/90 dark:border-white/10 bg-slate-50/70 dark:bg-card/70 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{PLANS.sandbox.name}</span>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200 tabular-nums">
                  $0 · {PLANS.sandbox.includedSubmissions} projects
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {PLANS.sandbox.description} Includes {PLANS.sandbox.maxRerunsPerSubmission} re-review per project and {PLANS.sandbox.maxJudges} default AI judges.
              </p>
            </div>
            <Link href={ctaHrefFor(PLANS.sandbox)} className="shrink-0">
              <ColoredButton color="neutral" size="lg" className="font-semibold text-xs tracking-tight">
                <span>{PLANS.sandbox.ctaLabel}</span>
              </ColoredButton>
            </Link>
          </div>
        </section>

        <Divider />

        {/* Interactive Estimator */}
        <section id="estimator" className="py-14 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Estimate your hackathon pass
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Slide to your expected project count to see the lowest-cost pass and per-project cost.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-slate-50/70 dark:bg-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor="project-slider" className="text-sm font-semibold text-foreground">
                  Expected submitted projects
                </label>
                <span className="font-mono text-2xl font-extrabold text-[#1E66F5] dark:text-blue-400 tabular-nums">
                  {expectedProjects}
                </span>
              </div>

              <input
                id="project-slider"
                type="range"
                min={1}
                max={600}
                value={expectedProjects}
                onChange={(e) => setExpectedProjects(Number(e.target.value))}
                className="w-full accent-[#1E66F5] cursor-pointer"
              />

              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setExpectedProjects(p.value)}
                    className={`h-7 px-3 rounded-full text-xs font-medium border transition-colors ${
                      expectedProjects === p.value
                        ? "border-[#1E66F5] bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400"
                        : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-border/80 bg-background p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Recommended</span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400">
                  {estimate.plan.name}
                  {estimate.topUpPacks > 0 ? ` + ${estimate.topUpPacks} top-up${estimate.topUpPacks > 1 ? "s" : ""}` : ""}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                  ${estimate.totalUsd}
                </span>
                <span className="text-xs font-mono text-muted-foreground tabular-nums">
                  ~${perProjectCost} / project
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Covers up to{" "}
                <span className="font-semibold text-foreground tabular-nums">{estimate.coveredSubmissions}</span> initial reviews plus up to{" "}
                <span className="font-semibold text-foreground tabular-nums">{estimate.plan.maxRerunsPerSubmission}</span> re-review
                {estimate.plan.maxRerunsPerSubmission === 1 ? "" : "s"} per project.
              </p>
              <Link href={ctaHrefFor(estimate.plan)} className="block">
                <ColoredButton color="blue" size="lg" className="w-full font-semibold text-xs">
                  <span>{estimate.plan.ctaLabel}</span>
                  <ChevronRight className="size-4" aria-hidden />
                </ColoredButton>
              </Link>
            </div>
          </div>
        </section>

        <Divider />

        {/* Comparison Matrix */}
        <section id="compare" className="py-14 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Compare plans
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Every plan runs the full repository clone, video analysis, claim verification, and scoring pipeline.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/70 text-xs">
                    <th className="py-3.5 px-5 font-semibold text-foreground min-w-[200px]">Capability</th>
                    <th className="py-3.5 px-3 font-semibold text-foreground text-center w-28">Sandbox ($0)</th>
                    <th className="py-3.5 px-3 font-semibold text-foreground text-center w-28">Starter ($49)</th>
                    <th className="py-3.5 px-3 font-semibold text-[#1E66F5] dark:text-blue-400 text-center w-32 bg-[#1E66F5]/[0.04]">
                      Event ($149)
                    </th>
                    <th className="py-3.5 px-3 font-semibold text-foreground text-center w-28">Scale ($349)</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_GROUPS.map((group) => (
                    <React.Fragment key={group.group}>
                      <tr className="bg-muted/40 border-y border-border/60">
                        <td colSpan={5} className="py-2 px-5 text-xs font-semibold text-foreground">
                          {group.group}
                        </td>
                      </tr>
                      {group.rows.map((row) => (
                        <tr key={row.label} className="border-b border-border/50 last:border-b-0">
                          <td className="py-3 px-5 text-xs text-muted-foreground">{row.label}</td>
                          <td className="py-3 px-3 text-center">
                            <CellValue value={row.sandbox} />
                          </td>
                          <td className="py-3 px-3 text-center">
                            <CellValue value={row.starter} />
                          </td>
                          <td className="py-3 px-3 text-center bg-[#1E66F5]/[0.04]">
                            <CellValue value={row.event} />
                          </td>
                          <td className="py-3 px-3 text-center">
                            <CellValue value={row.scale} />
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-muted/30 px-5 py-4 flex items-start gap-3 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-[#1E66F5] dark:text-blue-400 shrink-0 mt-0.5" aria-hidden />
            <p className="leading-relaxed">
              <strong className="text-foreground">Built-in cost &amp; fairness guardrails:</strong> repositories are shallow-cloned read-only with hooks off and never executed, fact-checking deduplicates and caps claims at 18 per submission, and per-project re-review limits stop one team from burning your hackathon&apos;s quota.
            </p>
          </div>
        </section>

        <Divider />

        {/* Pricing FAQ */}
        <section className="py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground [text-wrap:balance]">
                Pricing questions
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                How credits, overages, and free sandbox testing work before your event starts.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-border/70 border-y border-border/70">
              {PRICING_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-start justify-between text-left gap-4 group"
                    >
                      <span
                        className={`font-semibold text-sm sm:text-base transition-colors ${
                          isOpen ? "text-[#1E66F5] dark:text-blue-400" : "text-foreground group-hover:text-foreground"
                        }`}
                      >
                        {item.question}
                      </span>
                      <span
                        className={`size-6 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                          isOpen ? "border-[#1E66F5] bg-[#1E66F5] text-white" : "border-border text-muted-foreground"
                        }`}
                      >
                        {isOpen ? <Minus className="size-3.5" /> : <Plus className="size-3.5" />}
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{
                            height: "auto",
                            opacity: 1,
                            transition: shouldReduceMotion ? { duration: 0.12 } : { duration: 0.22 },
                          }}
                          exit={{
                            height: shouldReduceMotion ? "auto" : 0,
                            opacity: 0,
                            transition: shouldReduceMotion ? { duration: 0.12 } : { duration: 0.16 },
                          }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pr-8 text-sm text-muted-foreground leading-relaxed">{item.answer}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <Divider />

        {/* Final CTA */}
        <section className="py-14">
          <div className="rounded-3xl border border-slate-200/90 dark:border-border bg-slate-50/70 dark:bg-card/70 p-10 sm:p-12 text-center space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground [text-wrap:balance]">
              Try Quorum on 3 real projects first
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Spin up a Sandbox hackathon in under a minute, point it at past submissions, and inspect every citation and token cost before going live.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link href="/login?mode=signup&role=organizer&plan=sandbox">
                <ColoredButton color="blue" size="xl" className="pl-6 pr-5 group/cta">
                  <span>Start sandbox</span>
                  <ChevronRight className="w-4 h-4 transition-transform duration-150 group-hover/cta:translate-x-1" />
                </ColoredButton>
              </Link>
              <a href="mailto:judges@kiroween.dev?subject=Quorum%20event%20pricing">
                <ColoredButton color="neutral" size="xl" className="pl-6 pr-5">
                  <span>Talk to us</span>
                </ColoredButton>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
