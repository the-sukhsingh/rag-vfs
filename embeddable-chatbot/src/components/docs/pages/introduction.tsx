import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { H2, P, PageHeader, Step, Steps } from '../docs-ui';
import { docSearch, type DocHeading } from '../docs-nav';

export const headings: DocHeading[] = [
  { id: 'how-it-works', title: 'How it works' },
  { id: 'ways-to-use', title: 'Three ways to use it' },
];

const CARD =
  'group flex flex-col rounded-2xl bg-[#f4f2ee] p-5 transition-colors duration-150 hover:bg-[#ece9e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900';

export function IntroductionPage() {
  return (
    <>
      <PageHeader
        title="Docket documentation"
        lead="Docket answers questions from your own documents and shows the exact lines each answer came from. When it cannot prove an answer, it says so instead of guessing."
      />

      <H2 id="how-it-works">How it works</H2>
      <Steps>
        <Step n={1} title="Add your documents">
          <P>Upload Markdown, text, PDF, JSON or CSV files in Studio and put them in a knowledge group.</P>
        </Step>
        <Step n={2} title="Someone asks a question">
          <P>A visitor types it into the chat on your website, or your server sends it to the REST API.</P>
        </Step>
        <Step n={3} title="Docket finds and checks the answer">
          <P>
            It retrieves the matching passages, writes an answer from them, then checks every citation against the
            original lines of the document.
          </P>
        </Step>
        <Step n={4} title="Verified answers go out with citations">
          <P>
            If the citations hold up, the answer is returned with its sources. If not, the visitor gets your group’s
            fallback message.
          </P>
        </Step>
      </Steps>

      <H2 id="ways-to-use">Three ways to use it</H2>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Link to="/docs" search={docSearch('sdk')} className={CARD}>
          <span className="flex items-center justify-between text-[15px] font-medium text-neutral-900">
            SDK
            <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-neutral-900" strokeWidth={1.75} />
          </span>
          <span className="mt-1.5 text-[14px] leading-6 text-neutral-600">
            Streamed, formatted answers in a widget, a React component or your own UI.
          </span>
        </Link>
        <Link to="/docs" search={docSearch('quickstart')} className={CARD}>
          <span className="flex items-center justify-between text-[15px] font-medium text-neutral-900">
            Website widget
            <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-neutral-900" strokeWidth={1.75} />
          </span>
          <span className="mt-1.5 text-[14px] leading-6 text-neutral-600">
            One script tag adds a chat button to any site.
          </span>
        </Link>
        <Link to="/docs" search={docSearch('quickstart', 'api')} className={CARD}>
          <span className="flex items-center justify-between text-[15px] font-medium text-neutral-900">
            REST API
            <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-neutral-900" strokeWidth={1.75} />
          </span>
          <span className="mt-1.5 text-[14px] leading-6 text-neutral-600">
            Send a question from your server, get a verified answer back as JSON.
          </span>
        </Link>
      </div>
    </>
  );
}
