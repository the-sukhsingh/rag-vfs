import { useState } from 'react';
import { Plus } from 'lucide-react';

interface FaqItem {
  id: string;
  num: string;
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: 'hallucination',
    num: '01',
    question: 'How does Docket prevent hallucinations?',
    answer:
      'Docket compiles documentation into an immutable, in-memory virtual file partition. Every generated assertion must cite an audited line span (e.g. lines 42–68). If a statement cannot be proved directly from the virtual file tree, the engine rejects the response instead of guessing.',
  },
  {
    id: 'memory',
    num: '02',
    question: 'Does mounting documentation in RAM consume high server memory?',
    answer:
      'No. Docket uses a zero-copy virtual partition format. Ten thousand documentation pages compress into roughly 38MB of memory. Searches execute as microsecond grep operations over memory-mapped pointers, keeping response latency under 110ms.',
  },
  {
    id: 'updates',
    num: '03',
    question: 'What happens when documentation updates?',
    answer:
      'Updates are atomic and zero-downtime. When a commit lands on your documentation repository, a webhook triggers Docket to re-index the virtual partition and compute line offsets in under two seconds. In-flight chats transition seamlessly.',
  },
  {
    id: 'privacy',
    num: '04',
    question: 'Is customer data used to train AI models?',
    answer:
      'Never. Docket operates under strict zero-retention policies. Documentation partitions reside in tenant-isolated memory spaces, and zero customer conversations or source documents are ever stored or forwarded for model training.',
  },
  {
    id: 'integration',
    num: '05',
    question: 'How does the embeddable chatbot integrate into our product?',
    answer:
      'Integration requires a single script tag or our lightweight React component. The client widget weighs under 18kB gzip, respects your existing CSS themes, and communicates over secure, encrypted WebSockets.',
  },
];

export function DocketFaqSection() {
  const [openIds, setOpenIds] = useState<string[]>(['hallucination']);

  const toggle = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="faq"
      className="w-full bg-[#fbfaf8] px-4 sm:px-8 lg:px-12 py-20 sm:py-28 border-t border-neutral-200/60"
    >
      <div className="max-w-6xl mx-auto">
        {/* Hallmark Composition: Pinned Head on Columns 1-4 beside Hairline Rows on 5-12 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Head Block */}
          <div className="lg:col-span-4 space-y-3 text-left lg:sticky lg:top-12">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-neutral-900 tracking-[-0.02em] leading-[1.12]">
              Frequently asked questions.
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 font-sans leading-relaxed pt-1">
              Common questions about Docket's in-memory virtual filesystem and line verification.
            </p>
          </div>

          {/* Right: hairline rows. The row opens with the same grid-rows transition the workflow
              steps use, and its number and toggle chip turn terracotta while it is open. */}
          <div className="lg:col-span-8 divide-y divide-neutral-200/70 border-t border-b border-neutral-200/70 text-left">
            {FAQS.map((faq) => {
              const isOpen = openIds.includes(faq.id);
              const panelId = `faq-panel-${faq.id}`;
              const buttonId = `faq-button-${faq.id}`;

              return (
                <div key={faq.id}>
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(faq.id)}
                      className="group flex w-full cursor-pointer items-start justify-between gap-4 py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbfaf8] sm:py-7"
                    >
                      <span className="flex min-w-0 items-baseline gap-4">
                        <span
                          className={`w-6 shrink-0 font-mono text-xs font-medium tabular-nums transition-colors duration-200 ${
                            isOpen ? 'text-[#d95829]' : 'text-neutral-400 group-hover:text-[#d95829]'
                          }`}
                        >
                          {faq.num}
                        </span>
                        <span className="text-balance font-serif text-lg font-medium leading-snug tracking-tight text-neutral-900 sm:text-xl">
                          {faq.question}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                          isOpen
                            ? 'bg-[#d95829] text-white'
                            : 'bg-neutral-100 text-neutral-500 group-hover:bg-neutral-200'
                        }`}
                      >
                        <Plus
                          className={`h-3.5 w-3.5 transition-transform duration-200 ease-out motion-reduce:transition-none ${
                            isOpen ? 'rotate-45' : 'rotate-0'
                          }`}
                          strokeWidth={2}
                        />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-[60ch] pb-6 pl-10 pr-11 font-sans text-sm leading-relaxed text-neutral-600 text-pretty sm:pb-7">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
