"use client";

import React, { useState } from "react";
import { ProcessDemo, type StepIndex } from "./process-demo";

const STEPS = [
  { title: "Read", body: "The repo is cloned and read, never run, while Gemini watches the demo." },
  { title: "Fact-check", body: "Every claim in the demo is matched to lines that exist in the code." },
  { title: "Judge", body: "Five AI judges score the same evidence, blind to each other." },
  { title: "Arena", body: "Close projects face off, and judges plus public votes decide." },
];

export function ProcessSection() {
  const [active, setActive] = useState<StepIndex>(0);

  return (
    <section id="process" className="pd-section py-16 sm:py-24 space-y-6">
      <div className="space-y-2 text-left max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 [text-wrap:balance]">
          How a project gets judged
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed [text-wrap:pretty]">
          One submission, four stages, every step visible on the project page.
        </p>
      </div>

      <ProcessDemo onStep={setActive} />

      <ol className="pd-steps mt-2">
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
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400 [text-wrap:pretty]">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
