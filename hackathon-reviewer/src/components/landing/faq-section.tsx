"use client";

import React from "react";

const FAQ_ITEMS = [
  {
    num: "01",
    question: "How does VFS prevent disk contamination?",
    answer:
      "Repositories are extracted entirely into memory-backed nodes without touching the operating system file system. Once the evaluation pipeline finishes, garbage collection frees the RAM.",
  },
  {
    num: "02",
    question: "Why are LLM hallucinations impossible?",
    answer:
      "Scores are never generated via unconstrained prose. Every rubric check requires an affirmative AST node match and verifiable source file line number range before points can be credited.",
  },
  {
    num: "03",
    question: "How does Inngest handle submission spikes?",
    answer:
      "When hundreds of teams submit simultaneously before midnight, Inngest buffers events into durable queues with strict concurrency control, ensuring server memory is never exhausted.",
  },
  {
    num: "04",
    question: "Can we customize the 60-point rubrics?",
    answer:
      "Yes. You can edit rubric definitions via the Settings page or upload a custom rubric JSON/YAML specifying point weights, required regex patterns, and AST verification rules.",
  },
];

export function FaqSection() {
  return (
    <section className="py-16 sm:py-20 space-y-10">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Frequently asked questions
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Everything you need to know about deterministic AST judging.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FAQ_ITEMS.map((item) => (
          <div
            key={item.num}
            className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2 shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                {item.num}
              </span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                {item.question}
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FaqSection;

