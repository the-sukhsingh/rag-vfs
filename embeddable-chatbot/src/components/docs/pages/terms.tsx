import { Callout, Code, H2, List, P, PageHeader } from '../docs-ui';
import type { DocHeading } from '../docs-nav';

export const headings: DocHeading[] = [
  { id: 'acceptance', title: 'Acceptance of terms' },
  { id: 'accounts-and-keys', title: 'Accounts & API keys' },
  { id: 'your-content', title: 'Your content & citations' },
  { id: 'billing-and-credits', title: 'Billing & credits' },
  { id: 'acceptable-use', title: 'Acceptable use' },
  { id: 'availability', title: 'Service availability' },
  { id: 'liability', title: 'Limitation of liability' },
  { id: 'changes', title: 'Changes to these terms' },
];

export function TermsPage() {
  return (
    <>
      <PageHeader
        title="Terms of Service"
        lead="The terms governing your access to Docket Studio, the embeddable widget, the JavaScript SDK, and the REST API."
      />

      <Callout title="Summary">
        You retain full ownership of the documents you upload to Docket. Keep your secret API keys confidential, fund
        your credit balance to keep queries active, and do not use Docket for unlawful or abusive workloads.
      </Callout>

      <H2 id="acceptance">Acceptance of terms</H2>
      <P>
        By creating an account, accessing Docket Studio, or embedding the Docket widget or API into your application,
        you agree to be bound by these Terms of Service on behalf of yourself or the organization you represent.
      </P>

      <H2 id="accounts-and-keys">Accounts &amp; API keys</H2>
      <P>
        You are responsible for maintaining the confidentiality of your Studio credentials and your secret API keys
        (<Code>sk_live_</Code>). Never expose secret keys in client-side code or public repositories.
      </P>
      <List>
        <li>Use publishable keys (<Code>pk_live_</Code>) for browser widgets and configure allowed origins for production sites.</li>
        <li>Revoke compromised keys immediately in Docket Studio; key verification caches clear within 30 seconds.</li>
        <li>You are responsible for all queries and token usage billed to your API keys.</li>
      </List>

      <H2 id="your-content">Your content &amp; citations</H2>
      <P>
        You retain all intellectual property rights in the documents, schemas, and data you upload to Docket. You grant
        Docket Technologies Inc. a limited license to host, index, chunk, embed, and retrieve that content solely to
        provide answers and line-verified citations to you and your authorized end users.
      </P>
      <P>
        While Docket verifies citations against the original lines of your source documents and falls back when an answer
        cannot be proven, you remain responsible for the accuracy of your underlying documents and how answers are used
        in your product.
      </P>

      <H2 id="billing-and-credits">Billing &amp; credits</H2>
      <P>
        Docket operates on a prepaid credit model. Queries are metered in USD based on input and output tokens processed.
        When your credit balance reaches <Code>$0.00</Code>, query endpoints pause until additional credits are added.
        Unless required by law, purchased credits are non-refundable once consumed.
      </P>

      <H2 id="acceptable-use">Acceptable use</H2>
      <P>You agree not to use Docket to:</P>
      <List>
        <li>Upload unlawful, infringing, or malicious content, or attempt to extract data from other customers’ knowledge groups.</li>
        <li>Bypass rate limits, origin checks, or authentication controls.</li>
        <li>Reverse-engineer, disrupt, or overload Docket’s infrastructure.</li>
      </List>

      <H2 id="availability">Service availability</H2>
      <P>
        We strive to keep Docket fast and reliable, but we do not guarantee uninterrupted availability. We may perform
        scheduled maintenance or update models, SDKs, and APIs over time.
      </P>

      <H2 id="liability">Limitation of liability</H2>
      <P>
        To the fullest extent permitted by law, Docket Technologies Inc. is provided “as is” without warranties of any
        kind. In no event will Docket be liable for indirect, incidental, or consequential damages, or for aggregate
        liability exceeding the credits you paid to Docket in the twelve months preceding a claim.
      </P>

      <H2 id="changes">Changes to these terms</H2>
      <P>
        We may update these Terms of Service as Docket evolves. Continued use of the platform after updated terms take
        effect constitutes acceptance of the revised terms. Questions can be sent to{' '}
        <a href="mailto:legal@docket.dev" className="text-neutral-900 underline underline-offset-4 hover:text-[#d95829]">
          legal@docket.dev
        </a>.
      </P>
    </>
  );
}
