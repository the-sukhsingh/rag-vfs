"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Plus, ArrowRight } from "lucide-react";
import { FAQ_ITEMS } from "./faq-data";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const shouldReduceMotion = useReducedMotion();

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="py-16 sm:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16 items-start">
        {/* Left Column: Heading & Subtext */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-2">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.15] text-slate-900 dark:text-foreground [text-wrap:balance]">
            Questions people ask first
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-[44ch] [text-wrap:pretty]">
            Answers for organizers and participants before they start.
          </p>

          <div className="pt-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Still stuck?{" "}
              <a
                href="mailto:judges@kiroween.dev"
                className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline underline-offset-2 inline-flex items-center gap-1 transition-colors duration-150"
              >
                Email the Quorum team
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </p>
          </div>
        </div>

        {/* Right Column: Clean, Minimal Hairline Accordion */}
        <div className="lg:col-span-7">
          <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-y border-slate-200/80 dark:border-white/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;

              return (
                <div key={item.question} className="transition-colors duration-150">
                  <button
                    type="button"
                    id={`faq-q-${idx}`}
                    aria-controls={`faq-panel-${idx}`}
                    onClick={() => toggleItem(idx)}
                    className="w-full py-5 sm:py-6 flex items-start justify-between text-left gap-4 cursor-pointer select-none group"
                    aria-expanded={isOpen}
                  >
                    <span
                      className={`font-semibold text-base sm:text-[17px] leading-snug tracking-[-0.01em] [text-wrap:balance] transition-colors duration-150 ${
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

                  <motion.div
                    id={`faq-panel-${idx}`}
                    role="region"
                    aria-labelledby={`faq-q-${idx}`}
                    // The answer is always in the page; closed panels are collapsed, and inert so
                    // keyboard and screen-reader users cannot reach text they have not opened
                    inert={!isOpen}
                    initial={false}
                    animate={{
                      height: isOpen ? "auto" : 0,
                      opacity: isOpen ? 1 : 0,
                      transition: shouldReduceMotion
                        ? { duration: 0.15 }
                        : isOpen
                          ? {
                              height: { duration: 0.28, ease: [0.2, 0, 0, 1] },
                              opacity: { duration: 0.2, delay: 0.04 },
                            }
                          : {
                              height: { duration: 0.22, ease: [0.2, 0, 0, 1] },
                              opacity: { duration: 0.14 },
                            },
                    }}
                    className="overflow-hidden"
                  >
                    <div className="pb-6 pt-0 pr-8">
                      <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed font-normal max-w-[65ch] [text-wrap:pretty]">
                        {item.answer}
                      </p>
                    </div>
                  </motion.div>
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
