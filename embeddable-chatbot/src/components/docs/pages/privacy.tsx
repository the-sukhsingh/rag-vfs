import { Callout, Code, DocTable, H2, List, P, PageHeader } from '../docs-ui';
import type { DocHeading } from '../docs-nav';

export const headings: DocHeading[] = [
  { id: 'overview', title: 'Overview' },
  { id: 'information-we-collect', title: 'Information we collect' },
  { id: 'how-we-use-data', title: 'How we use your data' },
  { id: 'knowledge-documents', title: 'Knowledge documents & AI' },
  { id: 'retention', title: 'Data retention' },
  { id: 'security', title: 'Security' },
  { id: 'your-rights', title: 'Your rights' },
  { id: 'contact', title: 'Contact' },
];

export function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy Policy"
        lead="How Docket Technologies Inc. collects, processes, and protects account data, uploaded knowledge documents, and end-user queries."
      />

      <Callout title="Plain-English summary">
        We only collect what is needed to run Docket Studio, serve verified answers from your knowledge groups, and bill
        for token usage. We never sell your data or use your private documents to train third-party foundation models.
      </Callout>

      <H2 id="overview">Overview</H2>
      <P>
        This Privacy Policy explains how Docket Technologies Inc. (“Docket”, “we”, “us”) handles personal information
        when you visit our website, sign in to Docket Studio, integrate our SDK or website widget, or send requests to
        the Docket REST API.
      </P>

      <H2 id="information-we-collect">Information we collect</H2>
      <DocTable
        head={['Category', 'Examples', 'Purpose']}
        rows={[
          [
            'Account details',
            'Name, email address, and hashed password credentials.',
            'Authenticate you in Docket Studio and manage workspace ownership.',
          ],
          [
            'Knowledge content',
            'Markdown, text, PDF, JSON, and CSV files uploaded to knowledge groups.',
            'Index passages, generate embeddings, and verify line-level citations.',
          ],
          [
            'Query & widget logs',
            'Visitor questions, retrieved citations, confidence status, and origin headers.',
            'Deliver answers, enforce allowed-origin checks, and display audit logs.',
          ],
          [
            'Billing records',
            'Credit top-ups, USD balance, and per-query token usage ledger entries.',
            'Process payments and prevent service interruption when balances reach $0.',
          ],
        ]}
      />

      <H2 id="how-we-use-data">How we use your data</H2>
      <List>
        <li>Provide, maintain, and operate Docket Studio, the embeddable widget, and the REST API.</li>
        <li>Verify publishable (<Code>pk_live_</Code>) and secret (<Code>sk_live_</Code>) API keys and enforce origin restrictions.</li>
        <li>Calculate token consumption, deduct credits, and maintain your transaction ledger.</li>
        <li>Detect abuse, rate-limit anomalous traffic, and debug service errors.</li>
      </List>

      <H2 id="knowledge-documents">Knowledge documents &amp; AI</H2>
      <P>
        Documents you upload to a knowledge group remain yours. During a query, Docket retrieves relevant passages from
        your virtual filesystem and sends only the necessary context to our inference providers to synthesize an answer
        and verify its citations.
      </P>
      <P>
        We do not sell your knowledge base or query logs, and we do not permit your uploaded documents to be used to
        train public AI models.
      </P>

      <H2 id="retention">Data retention</H2>
      <P>
        We retain your account information and knowledge documents for as long as your account is active. When you delete
        a document or knowledge group in Studio, its stored passages and vector embeddings are scheduled for removal from
        active indexes. Billing ledger entries are retained as required for accounting and tax compliance.
      </P>

      <H2 id="security">Security</H2>
      <P>
        Secret API keys (<Code>sk_live_</Code>) are stored exclusively as cryptographic hashes and cannot be recovered
        after creation. Publishable keys (<Code>pk_live_</Code>) are scoped to specific knowledge groups and validated
        against configured allowed origins. All API and widget traffic is encrypted in transit over HTTPS/TLS.
      </P>

      <H2 id="your-rights">Your rights</H2>
      <P>
        Depending on your jurisdiction, you may request access to, correction of, export of, or deletion of your personal
        information. You can update or delete documents and revoke API keys directly inside Docket Studio at any time.
      </P>

      <H2 id="contact">Contact</H2>
      <P>
        For privacy questions or data deletion requests, reach out to our team at{' '}
        <a href="mailto:sukhaji65@gmail.com" className="text-neutral-900 underline underline-offset-4 hover:text-[#d95829]">
          sukhaji65@gmail.com
        </a>.
      </P>
    </>
  );
}
