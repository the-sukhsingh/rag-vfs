"use client";

import React from "react";
import {
  Layers,
  FileCode2,
  Cpu,
  Sliders,
  ShieldCheck,
  Code2,
} from "lucide-react";

interface FaqItem {
  num: string;
  tag: string;
  question: string;
  answer: string;
  badge: string;
  icon: React.ElementType;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    num: "01",
    tag: "RAM VFS Engine",
    question: "How does VFS prevent disk contamination and rogue execution?",
    answer:
      "Repositories are extracted entirely into memory-backed Virtual File System nodes without touching host disk storage. System calls, file unlinks, or background processes cannot contaminate the runtime. Once AST extraction finishes, garbage collection instantly frees the RAM buffer.",
    badge: "0 Disk I/O Writes",
    icon: Layers,
  },
  {
    num: "02",
    tag: "Deterministic AST",
    question: "Why are scoring verdicts mathematically guaranteed against LLM hallucinations?",
    answer:
      "Scores are never generated via unconstrained generative prompts. Every rubric requirement executes affirmative syntax queries directly against the parsed AST. Points are only credited when an exact node match and verifiable source file line range (e.g. L88–L97) are recorded in the proof.",
    badge: "Line Citation AST Proofs",
    icon: FileCode2,
  },
  {
    num: "03",
    tag: "Durable Orchestration",
    question: "How does the pipeline handle 100+ concurrent submissions before the deadline?",
    answer:
      "Built on durable Inngest workflows with strictly calibrated concurrency pools. When hundreds of contenders submit simultaneously in the final minutes, events are buffered without dropped webhooks, timeout errors, or server memory exhaustion.",
    badge: "80+ Worker Concurrency",
    icon: Cpu,
  },
  {
    num: "04",
    tag: "Custom Schema",
    question: "Can hackathon organizers customize scoring rubrics and point weights?",
    answer:
      "Yes. Organizers can configure custom rubric YAML or JSON schemas in the Settings studio—modifying AST query patterns, regex constraints, point weights across disciplines, and strict pass/fail gates for sponsored prize tracks.",
    badge: "YAML & JSON Live Calibration",
    icon: Sliders,
  },
  {
    num: "05",
    tag: "Audit Integrity",
    question: "How are judging disputes, appeals, and transparency resolved?",
    answer:
      "Every evaluation produces a tamper-proof JSON proof containing SHA-256 repo digests, evaluation timestamps, syntax citation targets, and raw execution logs. Contestants receive total transparency on exactly why points were awarded or deducted.",
    badge: "SHA-256 Cryptographic Audit",
    icon: ShieldCheck,
  },
  {
    num: "06",
    tag: "Polyglot Coverage",
    question: "Which languages, frameworks, and architecture patterns are supported?",
    answer:
      "Kiroween parses TypeScript/JavaScript, Python, Go, Rust, and Solidity out of the box. It verifies full-stack architectures including Next.js, FastAPI, Prisma, Dockerfiles, and database migration idempotency.",
    badge: "TS · Py · Go · Rust · Web3",
    icon: Code2,
  },
];

export function FaqSection() {
  return (
    <section className="py-12 space-y-10">
      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Frequently asked questions
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Everything you need to know about deterministic AST judging, in-memory isolation, and submission SLAs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {FAQ_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.num}
              className="group rounded-[26px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-card p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-all duration-200 hover:border-[#1E66F5]/50 dark:hover:border-[#1E66F5]/50 shadow-xs hover:shadow-sm"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-[11px] font-bold border border-blue-200/60 dark:border-blue-900/40">
                    {item.num}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                    {item.tag}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm sm:text-base leading-snug tracking-tight group-hover:text-[#1E66F5] transition-colors">
                  {item.question}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.answer}
                </p>
              </div>

              <div className="pt-3.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                  <span>{item.badge}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default FaqSection;


