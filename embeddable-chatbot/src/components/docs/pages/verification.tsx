import { CodeBlock } from '../code-block';
import { Code, H2, List, P, PageHeader } from '../docs-ui';
import type { DocHeading } from '../docs-nav';

export const headings: DocHeading[] = [
  { id: 'how-verification-works', title: 'How verification works' },
  { id: 'reading-the-result', title: 'Reading the result' },
  { id: 'guardrails', title: 'Guardrails' },
  { id: 'fallback', title: 'Fallback message' },
];

export function VerificationPage() {
  return (
    <>
      <PageHeader
        title="Verified answers"
        lead="Docket does not ask you to trust the model. Every answer has to point at lines in your documents, and those lines are checked."
      />

      <H2 id="how-verification-works">How verification works</H2>
      <P>
        Your documents are mounted in memory as a file tree with numbered lines. For each question Docket retrieves the
        most relevant passages and has the model write an answer that cites them as a file and a line range, for example
        lines 12 to 14 of <Code>billing/refunds.md</Code>.
      </P>
      <P>
        Then each citation is checked against the real file. A citation that points at lines which do not exist, or
        that do not support the claim, lowers the score. Small slips, such as a line range that is a few lines off, are
        corrected to the right range.
      </P>

      <H2 id="reading-the-result">Reading the result</H2>
      <List>
        <li>
          <Code>verificationScore</Code> runs from 0 to 100.
        </li>
        <li>
          <Code>verified</Code> is true when the score reaches the group’s verification threshold, which you set in the
          group’s settings under Answers.
        </li>
        <li>
          <Code>citations</Code> lists each source with its <Code>file</Code>, <Code>startLine</Code>,{' '}
          <Code>endLine</Code> and whether it checked out.
        </li>
      </List>
      <div className="mt-4">
        <CodeBlock
          language="json"
          code={`{
  "verified": true,
  "verificationScore": 100,
  "citations": [
    {
      "file": "billing/refunds.md",
      "startLine": 12,
      "endLine": 14,
      "verified": true
    }
  ]
}`}
        />
      </div>
      <P>
        When an answer does not reach the threshold, <Code>reply</Code> is your fallback message rather than the
        unverified text, so it is always safe to display.
      </P>

      <H2 id="guardrails">Guardrails</H2>
      <P>
        Before any answer is written, the question is screened. Docket refuses common prompt-injection phrasing and any
        question that contains one of your banned keywords. A refused question gets your fallback message, costs
        nothing, and is reported as <Code>meta.blockedByGuardrail</Code> in the REST response.
      </P>

      <H2 id="fallback">Fallback message</H2>
      <P>
        The fallback message is what visitors see when Docket cannot back an answer: no matching document, a failed
        check, or a refused question. Write it for your product, for example by pointing to support. You set it, along
        with the tone, rules and banned keywords, in the group’s settings in Studio.
      </P>
    </>
  );
}
