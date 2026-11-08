"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Plus,
  Layers,
  FileCode2,
  Cpu,
  Sliders,
  ShieldCheck,
  Code2,
  ArrowRight,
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
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const shouldReduceMotion = useReducedMotion();

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="py-16 sm:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left Column: Heading & Subtext */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Frequently asked questions
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Everything you need to know about deterministic AST judging, in-memory isolation, and submission SLAs.
          </p>

          <div className="pt-2">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Can&apos;t find what you&apos;re looking for?{" "}
              <a
                href="mailto:judges@kiroween.dev"
                className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline inline-flex items-center gap-1 transition-colors duration-150"
              >
                Ask the architecture team
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </p>
          </div>
        </div>

        {/* Right Column: Clean, Minimal Hairline Accordion */}
        <div className="lg:col-span-7">
          <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-y border-slate-200/80 dark:border-white/10">
            {FAQ_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isOpen = openIndex === idx;

              return (
                <div key={item.num} className="transition-colors duration-150">
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    className="w-full py-5 sm:py-6 flex items-start justify-between text-left gap-4 cursor-pointer select-none group"
                    aria-expanded={isOpen}
                  >
                    <span
                      className={`font-semibold text-base sm:text-[17px] leading-snug tracking-tight transition-colors duration-150 ${
                        isOpen
                          ? "text-[#1E66F5] dark:text-blue-400"
                          : "text-slate-900 dark:text-slate-100 group-hover:text-slate-950 dark:group-hover:text-white"
                      }`}
                    >
                      {item.question}
                    </span>

                    <motion.div
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-colors duration-150 mt-0.5 ${
                        isOpen
                          ? "border-[#1E66F5] bg-[#1E66F5] text-white"
                          : "border-slate-200/90 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.03] text-slate-400 dark:text-slate-500 group-hover:border-slate-300 dark:group-hover:border-white/20 group-hover:text-slate-700 dark:group-hover:text-slate-200"
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`content-${item.num}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                          transition: shouldReduceMotion
                            ? { duration: 0.15 }
                            : {
                                height: { duration: 0.28, ease: [0.2, 0, 0, 1] },
                                opacity: { duration: 0.2, delay: 0.04 },
                              },
                        }}
                        exit={{
                          height: shouldReduceMotion ? "auto" : 0,
                          opacity: 0,
                          transition: shouldReduceMotion
                            ? { duration: 0.15 }
                            : {
                                height: { duration: 0.22, ease: [0.2, 0, 0, 1] },
                                opacity: { duration: 0.14 },
                              },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 pt-0 space-y-3.5 pr-8">
                          <p className="text-sm sm:text-[14.5px] text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                            {item.answer}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono text-slate-400 dark:text-slate-500">
                            <span className="inline-flex items-center gap-1.5 text-[#1E66F5] dark:text-blue-400 font-medium">
                              <Icon className="w-3.5 h-3.5 shrink-0" />
                              <span>{item.badge}</span>
                            </span>
                            <span className="text-slate-300 dark:text-slate-700">&middot;</span>
                            <span className="text-slate-500 dark:text-slate-400">{item.tag}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
