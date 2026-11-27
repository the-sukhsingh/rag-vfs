import { Callout, Code, DocTable, H2, List, P, PageHeader } from '../docs-ui';
import type { DocHeading } from '../docs-nav';

export const headings: DocHeading[] = [
  { id: 'what-we-use', title: 'What we use' },
  { id: 'storage-table', title: 'Storage & cookies inventory' },
  { id: 'embeddable-widget', title: 'Embeddable widget behavior' },
  { id: 'managing-preferences', title: 'Managing your preferences' },
];

export function CookiesPage() {
  return (
    <>
      <PageHeader
        title="Cookie Policy"
        lead="How Docket uses essential browser storage and cookies—and what we intentionally leave out."
      />

      <Callout title="No ad trackers">
        Docket does not use third-party advertising cookies, behavioral retargeting pixels, or cross-site tracking scripts
        on our marketing site, in Studio, or inside the embeddable widget.
      </Callout>

      <H2 id="what-we-use">What we use</H2>
      <P>
        To keep Docket fast and secure, we rely primarily on strictly necessary browser storage (<Code>localStorage</Code> and
        essential HTTP session data) rather than invasive tracking cookies.
      </P>

      <H2 id="storage-table">Storage &amp; cookies inventory</H2>
      <DocTable
        head={['Key / Mechanism', 'Type', 'Purpose', 'Duration']}
        rows={[
          [
            <Code>dkt_auth_token</Code>,
            'Local storage (Essential)',
            'Keeps you signed in to Docket Studio and authenticates API requests.',
            'Until sign-out or expiration',
          ],
          [
            <Code>theme</Code>,
            'Local storage (Preference)',
            'Remembers your interface appearance preference.',
            'Persistent until cleared',
          ],
          [
            'Widget session state',
            'In-memory / Session',
            'Maintains the active conversation thread while a visitor chats on your site.',
            'Current page or session',
          ],
        ]}
      />

      <H2 id="embeddable-widget">Embeddable widget behavior</H2>
      <P>
        When you embed the Docket widget on your own website using a publishable key (<Code>pk_live_</Code>), the widget
        sends the visitor’s question and your site’s <Code>Origin</Code> header to Docket’s API so we can verify your
        allowed-origins list and return a cited answer. The widget does not drop third-party marketing cookies on your
        visitors’ browsers.
      </P>

      <H2 id="managing-preferences">Managing your preferences</H2>
      <P>You remain in control of browser storage at all times:</P>
      <List>
        <li>Signing out of Docket Studio clears your active authentication token from <Code>localStorage</Code>.</li>
        <li>You can clear cookies and site storage anytime through your browser’s privacy or developer settings.</li>
        <li>Blocking strictly necessary storage may prevent you from staying signed in to Docket Studio.</li>
      </List>
    </>
  );
}
