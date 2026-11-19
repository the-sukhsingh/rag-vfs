import { Link } from '@tanstack/react-router';
import { CodeBlock } from '../code-block';
import { Callout, Code, CodeTabs, H2, P, PageHeader, Segmented, Step, Steps, useHost } from '../docs-ui';
import { docSearch, type DocHeading, type QuickstartTab } from '../docs-nav';

export const headings: DocHeading[] = [{ id: 'quickstart-steps', title: 'Steps' }];

const API_RESPONSE = `{
  "success": true,
  "reply": "Pro plans can be refunded within 30 days of purchase.",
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
}`;

function AddDocuments() {
  return (
    <P>
      Open <Link to="/knowledge" className="underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-900">Studio</Link>,
      choose <strong className="font-medium text-neutral-900">Upload document</strong>, then create a group with{' '}
      <strong className="font-medium text-neutral-900">New group</strong> and add the document to it. Wait until the
      document shows as indexed.
    </P>
  );
}

function WidgetSteps({ host }: { host: string }) {
  return (
    <Steps>
      <Step n={1} title="Add your documents">
        <AddDocuments />
      </Step>
      <Step n={2} title="Create a publishable key">
        <P>
          Open the group, go to <strong className="font-medium text-neutral-900">Keys</strong> and generate a key of
          type <strong className="font-medium text-neutral-900">Publishable</strong>. It starts with <Code>pk_live_</Code>.
          Copy it now: it is shown only once.
        </P>
      </Step>
      <Step n={3} title="Add the script to your site">
        <P>
          Paste this before the closing <Code>{'</body>'}</Code> tag, with your key.
        </P>
        <div className="mt-3">
          <CodeBlock
            language="markup"
            fileName="index.html"
            code={`<script
  src="${host}/widget.js"
  data-key="pk_live_YOUR_PUBLIC_KEY"
></script>`}
          />
        </div>
      </Step>
      <Step n={4} title="Try it">
        <P>
          Reload the page. A chat button appears in the corner. Ask something your documents answer, then something they
          do not: the second one gets your fallback message instead of a guess.
        </P>
        <P>
          Colors, position and more are covered in the{' '}
          <Link to="/docs" search={docSearch('widget')} className="underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-900">
            widget reference
          </Link>
          .
        </P>
      </Step>
    </Steps>
  );
}

function ApiSteps({ host }: { host: string }) {
  const url = `${host}/api/v1/query`;
  return (
    <Steps>
      <Step n={1} title="Add your documents">
        <AddDocuments />
      </Step>
      <Step n={2} title="Create a secret key">
        <P>
          Open the group, go to <strong className="font-medium text-neutral-900">Keys</strong> and generate a key of
          type <strong className="font-medium text-neutral-900">Secret</strong>. It starts with <Code>sk_live_</Code>.
          Store it as an environment variable such as <Code>DOCKET_API_KEY</Code> and keep it on your server.
        </P>
      </Step>
      <Step n={3} title="Send a question">
        <CodeTabs
          label="Language"
          tabs={[
            {
              id: 'curl',
              label: 'cURL',
              language: 'bash',
              code: `curl ${url} \\
  -H "Authorization: Bearer $DOCKET_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "query": "What is the refund policy?" }'`,
            },
            {
              id: 'js',
              label: 'JavaScript',
              language: 'javascript',
              code: `const res = await fetch("${url}", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.DOCKET_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query: "What is the refund policy?" }),
});

const data = await res.json();
console.log(data.reply, data.citations);`,
            },
            {
              id: 'python',
              label: 'Python',
              language: 'python',
              code: `import os, requests

res = requests.post(
    "${url}",
    headers={"Authorization": f"Bearer {os.environ['DOCKET_API_KEY']}"},
    json={"query": "What is the refund policy?"},
)
data = res.json()
print(data["reply"], data["citations"])`,
            },
          ]}
        />
      </Step>
      <Step n={4} title="Read the answer">
        <div className="mt-3">
          <CodeBlock language="json" code={API_RESPONSE} />
        </div>
        <P>
          Show <Code>reply</Code> to your user. <Code>citations</Code> lists the file and line range behind the answer.
          When <Code>verified</Code> is <Code>false</Code>, <Code>reply</Code> already holds a safe fallback message, so
          you can show it as it is.
        </P>
        <P>
          Every field is described in the{' '}
          <Link to="/docs" search={docSearch('rest-api')} className="underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-900">
            REST API reference
          </Link>
          .
        </P>
      </Step>
    </Steps>
  );
}

export function QuickstartPage({ tab, onTabChange }: { tab: QuickstartTab; onTabChange: (t: QuickstartTab) => void }) {
  const host = useHost();

  return (
    <>
      <PageHeader
        title="Quickstart"
        lead="Get verified answers from your documents in a few minutes. Choose how you want to use Docket."
      />

      <div id="quickstart-steps" className="mt-8 scroll-mt-24">
        <Segmented
          label="Integration"
          value={tab}
          onValueChange={(v) => onTabChange(v as QuickstartTab)}
          items={[
            { value: 'widget', label: 'Website widget' },
            { value: 'api', label: 'REST API' },
          ]}
        />
      </div>

      {tab === 'widget' ? <WidgetSteps host={host} /> : <ApiSteps host={host} />}

      <Callout title="Credits">
        Each answer is billed from your credit balance in Studio. When the balance reaches zero, answers pause until you
        top up.
      </Callout>
    </>
  );
}
