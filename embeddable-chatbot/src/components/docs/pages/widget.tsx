import { Link } from '@tanstack/react-router';
import { CodeBlock } from '../code-block';
import { Callout, Code, DocTable, H2, List, P, PageHeader, useHost } from '../docs-ui';
import { docSearch, type DocHeading } from '../docs-nav';
import { AgentPrompt } from '../agent-prompt';
import { widgetPrompt } from '../agent-prompts';

export const headings: DocHeading[] = [
  { id: 'install', title: 'Install' },
  { id: 'options', title: 'Options' },
  { id: 'javascript-api', title: 'JavaScript API' },
  { id: 'react', title: 'React and Next.js' },
  { id: 'troubleshooting', title: 'Troubleshooting' },
];

export function WidgetPage() {
  const host = useHost();

  return (
    <>
      <PageHeader
        title="Widget"
        lead="A chat button and panel you add to any website with one script tag. It runs in an iframe, so it never touches your page’s styles or scripts."
      />
      <Callout title="Starting a new integration?">
        The{' '}
        <Link to="/docs" search={docSearch('sdk')} className="underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-900">
          SDK
        </Link>{' '}
        streams answers, formats them as markdown, and adds callbacks, a React component and a headless client. This
        widget keeps working for existing sites.
      </Callout>

      <AgentPrompt prompt={widgetPrompt(host)} />

      <H2 id="install">Install</H2>
      <P>
        Add the script before the closing <Code>{'</body>'}</Code> tag. The key must be a publishable key
        (<Code>pk_live_…</Code>).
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

      <H2 id="options">Options</H2>
      <P>
        Set options as <Code>data-</Code> attributes on the script tag. Color and position default to the values in your
        group’s settings, so you only set them to override.
      </P>
      <DocTable
        head={['Attribute', 'Values', 'Description']}
        rows={[
          [<Code>data-key</Code>, 'pk_live_…', 'Required. Your publishable key.'],
          [<Code>data-accent-color</Code>, 'Hex color', 'Color of the chat button.'],
          [<Code>data-position</Code>, 'bottom-right, bottom-left', 'Corner of the page.'],
          [<Code>data-theme</Code>, 'light, dark, auto', 'Defaults to auto, which follows the visitor’s system.'],
          [<Code>data-open</Code>, 'true', 'Open the chat as soon as the page loads.'],
          [<Code>data-title</Code>, 'Text', 'Label for the chat button, used by screen readers. Defaults to “Open chat”.'],
          [
            <Code>data-host</Code>,
            'URL',
            'Origin of your Docket app. Only needed when widget.js is served from somewhere else.',
          ],
        ]}
      />

      <H2 id="javascript-api">JavaScript API</H2>
      <P>
        The script adds <Code>window.DocketWidget</Code> so your own buttons can control the chat.
      </P>
      <DocTable
        head={['Method', 'Description']}
        rows={[
          [<Code>open()</Code>, 'Open the chat panel.'],
          [<Code>close()</Code>, 'Close it.'],
          [<Code>toggle()</Code>, 'Open it if closed, close it if open.'],
          [<Code>clear()</Code>, 'Clear the conversation.'],
          [<Code>destroy()</Code>, 'Remove the widget from the page.'],
        ]}
      />
      <div className="mt-4">
        <CodeBlock
          language="markup"
          code={`<button onclick="DocketWidget.open()">Ask our docs</button>`}
        />
      </div>

      <H2 id="react">React and Next.js</H2>
      <P>Load the script once from an effect, and remove the widget when the component unmounts.</P>
      <div className="mt-3">
        <CodeBlock
          language="tsx"
          fileName="DocketWidget.tsx"
          code={`"use client";
import { useEffect } from "react";

export function DocketWidget() {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "${host}/widget.js";
    script.dataset.key = "pk_live_YOUR_PUBLIC_KEY";
    document.body.appendChild(script);

    return () => {
      (window as any).DocketWidget?.destroy();
      script.remove();
    };
  }, []);

  return null;
}`}
        />
      </div>

      <H2 id="troubleshooting">Troubleshooting</H2>
      <P>Open the browser console. The widget logs the reason when it cannot start.</P>
      <List>
        <li>
          <strong className="font-medium text-neutral-900">Missing data-key</strong>: the script tag has no key, or it is
          empty.
        </li>
        <li>
          <strong className="font-medium text-neutral-900">Secret keys must never be used in the browser</strong>: you
          passed an <Code>sk_</Code> key. Use a publishable <Code>pk_</Code> key instead.
        </li>
        <li>
          <strong className="font-medium text-neutral-900">Origin is not authorized</strong>: the key only allows
          certain sites and yours is not one of them. See{' '}
          <Link to="/docs" search={docSearch('api-keys')} className="underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-900">
            API keys
          </Link>
          .
        </li>
        <li>
          <strong className="font-medium text-neutral-900">404 from /api/widget-config</strong>: the script was loaded
          from a different server than your Docket app. Load it from the app, or set <Code>data-host</Code>.
        </li>
      </List>

    </>
  );
}
