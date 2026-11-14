import { FileText, Sliders, Code2, ArrowRight } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export function HowItWorksSection() {
  const steps = [
    {
      step: '01',
      title: 'Mount Knowledge Partitions',
      description:
        'Upload markdown, API docs, or policy PDFs. Files are chunked with SHA-256 fingerprints and mounted into an ephemeral in-memory POSIX filesystem.',
      tag: 'POSIX RAM VFS',
      meta: 'Supports .md, .pdf, .json, .txt',
    },
    {
      step: '02',
      title: 'Configure Grounding Rules',
      description:
        'Set custom system prompts, similarity thresholds, and CORS-allowed domains. Define line citation strictness and model routing.',
      tag: 'Deterministic Grounding',
      meta: 'Strict Line Verification',
    },
    {
      step: '03',
      title: 'Embed with 1 Script Tag',
      description:
        'Drop a single lightweight script tag into any HTML, Next.js, or TanStack application. Users receive verified answers with clickable citations.',
      tag: 'Zero-Config Widget',
      meta: '<script src=".../widget.js">',
    },
  ];

  return (
    <section id="how-it-works" className="py-12 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-mono text-neutral-600">
            <span>Workflow Pipeline</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-neutral-900">
            From raw documents to verified answers in seconds.
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-xl leading-relaxed">
            A three-step deterministic pipeline that eliminates loose AI generation and delivers verified answers.
          </p>
        </div>

        <Link
          to="/knowledge"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-900 hover:text-neutral-600 transition-colors font-mono shrink-0 cursor-pointer"
        >
          <span>Try in Studio</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {steps.map((s) => (
          <div
            key={s.step}
            className="rounded-3xl border border-neutral-200/80 bg-neutral-50/60 p-6 flex flex-col justify-between space-y-6 shadow-xs hover:border-neutral-300 transition-colors"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-neutral-900 bg-white border border-neutral-200 px-2.5 py-1 rounded-full shadow-2xs">
                  Step {s.step}
                </span>
                <span className="font-mono text-[10px] text-neutral-500 rounded-md bg-neutral-100 px-2 py-0.5">
                  {s.tag}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-semibold text-neutral-900">
                  {s.title}
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  {s.description}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200/60 flex items-center justify-between text-[11px] font-mono text-neutral-400">
              <span>Spec</span>
              <span className="text-neutral-700 font-medium">{s.meta}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
