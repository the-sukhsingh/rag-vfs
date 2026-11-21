import { DocketFlowStage } from './docket-flow-stage';

// ============================================================================
// How the system works, as one flowchart in four sections: your docs, the
// question, the check, the answer. It builds in order once it scrolls into
// view, then dots keep travelling along every arrow in the direction the data
// moves.
// ============================================================================

const STEPS = [
  'Your docs. Uploaded, numbered line by line, cut into chunks and stored in the database.',
  'The question. A visitor asks through the widget, the SDK or the REST API. Docket screens it and finds the best lines. With Deep search on, the assistant can also list, grep and read the files before answering.',
  'The check. The answer cites a file and line range, and each citation is read back from the real file.',
  'The answer. If the score passes your threshold, the visitor sees the verified answer with its source. If not, they see your fallback message. Every query is logged in Studio.',
];

export function DocketFlowSection() {
  return (
    <section
      id="flow"
      aria-labelledby="flow-title"
      className="w-full bg-white px-4 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-neutral-200/60"
    >
      <div className="max-w-6xl mx-auto space-y-10 sm:space-y-12">
        <div className="space-y-3 max-w-2xl text-left">
          <h2
            id="flow-title"
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-neutral-900 tracking-[-0.02em] leading-[1.12]"
          >
            What happens when a customer asks a question.
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed font-sans">
            Your documents are indexed once. Each question is screened, answered with citations, and checked against
            the real file. Only an answer that passes reaches the customer.
          </p>
        </div>

        <div aria-hidden="true" className="select-none">
          <DocketFlowStage />
        </div>

        <ol className="sr-only">
          {STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
