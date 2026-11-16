"use client";

import React, { useState } from "react";
import { ProcessDemo, type StepIndex } from "./process-demo";

const STEPS = [
  { title: "Mount", body: "The repo loads into an in-memory file system. Nothing is written to disk." },
  { title: "Score", body: "Groq scores all six rubric disciplines in one pass." },
  { title: "Prove", body: "Every awarded point cites lines that the AST confirms." },
  { title: "Rank", body: "Inngest retries failed runs and updates the leaderboard." },
];

export function ProcessSection() {
  const [active, setActive] = useState<StepIndex>(0);

  return (
    <section id="process" className="pd-section py-16 sm:py-24 space-y-10">
      <div className="space-y-3 text-left max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 [text-wrap:balance]">
          How the Hackathon Reviewer Works
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed [text-wrap:pretty]">
          From a GitHub URL to a cited, ranked scorecard.
        </p>
      </div>

      <ProcessDemo onStep={setActive} />

      <ol className="pd-steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="pd-step" data-active={active === i || undefined}>
            <span className="font-mono text-xs tabular-nums text-neutral-400 dark:text-neutral-500">0{i + 1}</span>
            <h3
              className={`pd-step-title mt-2 text-sm font-semibold tracking-tight ${
                active === i ? "text-neutral-900 dark:text-neutral-100" : "text-neutral-500 dark:text-neutral-400"
              }`}
            >
              {s.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400 [text-wrap:pretty]">
              {s.body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
