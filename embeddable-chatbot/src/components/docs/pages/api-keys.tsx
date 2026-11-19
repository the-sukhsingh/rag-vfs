import { Callout, Code, DocTable, H2, List, P, PageHeader } from '../docs-ui';
import type { DocHeading } from '../docs-nav';

export const headings: DocHeading[] = [
  { id: 'key-types', title: 'Key types' },
  { id: 'create', title: 'Create and revoke' },
  { id: 'allowed-origins', title: 'Allowed origins' },
];

export function ApiKeysPage() {
  return (
    <>
      <PageHeader
        title="API keys"
        lead="Every request carries a key. Each key belongs to one knowledge group and can only read that group’s documents."
      />

      <H2 id="key-types">Key types</H2>
      <DocTable
        head={['', 'Publishable', 'Secret']}
        rows={[
          ['Prefix', <Code>pk_live_</Code>, <Code>sk_live_</Code>],
          ['Use it for', 'The website widget, in the browser.', 'The REST API, from your server.'],
          ['Safe to expose', 'Yes. It is meant to be public.', 'No. Keep it in an environment variable.'],
          ['Origin check', 'Yes, against the allowed origins.', 'No.'],
        ]}
      />
      <Callout>
        The widget refuses to start with a secret key, and the widget configuration endpoint rejects it, so a leaked
        script tag cannot expose one by accident.
      </Callout>

      <H2 id="create">Create and revoke</H2>
      <P>
        In Studio, open a group, go to <strong className="font-medium text-neutral-900">Keys</strong> and generate a key.
        The full key is shown once. Docket stores only a hash of it, so a lost key cannot be recovered: generate a new
        one and delete the old one.
      </P>
      <P>
        Deleting a key in Studio revokes it. Docket caches successful key checks for up to 30 seconds, so a revoked key
        can keep working for that long.
      </P>

      <H2 id="allowed-origins">Allowed origins</H2>
      <P>
        A publishable key is only accepted from sites on its allowed list. The browser sends the site’s origin with each
        request and Docket compares it with the list. Each entry can be:
      </P>
      <List>
        <li>
          A host, such as <Code>example.com</Code> or <Code>localhost:3000</Code>.
        </li>
        <li>
          A wildcard for subdomains, such as <Code>*.example.com</Code>.
        </li>
        <li>
          <Code>*</Code> to allow any site.
        </li>
      </List>
      <P>An empty list also allows any site, which is convenient while developing.</P>
      <Callout title="Keys made in Studio allow any origin">
        A key created in Studio is saved with <Code>*</Code> as its allowed origins. That list is checked before the
        group’s own setting, so for now the group’s allowed origins do not narrow it.
      </Callout>
    </>
  );
}
