import { Link } from '@tanstack/react-router';
import { CodeBlock } from '../code-block';
import { Callout, Code, CodeTabs, DocTable, H2, List, P, PageHeader, useHost } from '../docs-ui';
import { docSearch, type DocHeading } from '../docs-nav';
import { AgentPrompt } from '../agent-prompt';
import { sdkPrompt } from '../agent-prompts';

export const headings: DocHeading[] = [
  { id: 'choose', title: 'Choose an integration' },
  { id: 'script-tag', title: 'Script tag' },
  { id: 'install', title: 'Install from npm' },
  { id: 'options', title: 'Options' },
  { id: 'controller', title: 'Controller' },
  { id: 'react', title: 'React' },
  { id: 'headless', title: 'Headless client' },
  { id: 'streaming', title: 'Streaming' },
  { id: 'conversations', title: 'Conversations' },
  { id: 'identity', title: 'Signed-in users' },
  { id: 'limits', title: 'Limits' },
  { id: 'errors', title: 'Errors' },
];

const LINK = 'underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-900';

const TOKEN_NODE = `import { createHash, createHmac } from "node:crypto";

// The signing key is the SHA-256 (lowercase hex) of one of this bot's secret keys.
const signingKey = createHash("sha256")
  .update(process.env.DOCKET_SECRET_KEY!)
  .digest("hex");

const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");

export function docketToken(userId: string) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: "HS256", typ: "JWT" });
  const body = b64({ sub: userId, iat: now, exp: now + 3600 });
  const sig = createHmac("sha256", signingKey).update(\`\${head}.\${body}\`).digest("base64url");
  return \`\${head}.\${body}.\${sig}\`;
}`;

const TOKEN_PYTHON = `import base64, hashlib, hmac, json, os, time

signing_key = hashlib.sha256(os.environ["DOCKET_SECRET_KEY"].encode()).hexdigest().encode()

def b64(obj):
    raw = json.dumps(obj, separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()

def docket_token(user_id: str) -> str:
    now = int(time.time())
    head = b64({"alg": "HS256", "typ": "JWT"})
    body = b64({"sub": user_id, "iat": now, "exp": now + 3600})
    sig = hmac.new(signing_key, f"{head}.{body}".encode(), hashlib.sha256).digest()
    return f"{head}.{body}." + base64.urlsafe_b64encode(sig).rstrip(b"=").decode()`;

const SSE = `event: meta
data: {"verified":true,"score":100,"blockedByGuardrail":false}

event: delta
data: {"text":"Pro plans can be "}

event: delta
data: {"text":"refunded within 30 days."}

event: done
data: {"reply":"Pro plans can be refunded within 30 days.","verified":true,"score":100,
       "citations":[{"file":"billing/refunds.md","startLine":12,"endLine":14,"verified":true}],
       "latencyMs":948}`;

export function SdkPage() {
  const host = useHost();

  return (
    <>
      <PageHeader
        title="SDK"
        lead={
          <>
            <Code>@docket/sdk</Code> adds a chat to your site with streamed, markdown-formatted answers and their
            sources. Use the ready-made widget, the React component, or the headless client with your own UI.
          </>
        }
      />

      <AgentPrompt prompt={sdkPrompt(host)} />

      <H2 id="choose">Choose an integration</H2>
      <P>Each step down gives you more control and asks for a little more code.</P>
      <DocTable
        head={['Integration', 'What you write', 'What you control']}
        rows={[
          ['Script tag', 'One <script> tag', 'Theme, corner, color, open on load'],
          [
            <>
              <Code>createWidget</Code> or <Code>{'<DocketChat />'}</Code>
            </>,
            'A few lines of JavaScript',
            'All of the above, plus callbacks, history storage, signed-in users and inline layout',
          ],
          [<Code>createClient</Code>, 'Your own chat UI', 'Everything. Also runs on your server, in Node, Deno or edge runtimes'],
        ]}
      />
      <Callout title="What the SDK cannot change">
        The bot’s persona, rules, documents, fallback message and allowed sites are set in Studio and enforced on the
        server. The SDK only changes how the chat looks and behaves on your page. Each publishable key belongs to one
        bot: to show a different bot on another page, use that bot’s key.
      </Callout>

      <H2 id="script-tag">Script tag</H2>
      <P>
        Paste this before <Code>{'</body>'}</Code>. The widget mounts itself in a shadow root, so your page’s CSS and
        its CSS never affect each other.
      </P>
      <div className="mt-3">
        <CodeBlock
          language="markup"
          fileName="index.html"
          code={`<script
  src="${host}/docket-sdk.js"
  data-key="pk_live_YOUR_PUBLIC_KEY"
  async
></script>`}
        />
      </div>
      <DocTable
        head={['Attribute', 'Values', 'Description']}
        rows={[
          [<Code>data-key</Code>, 'pk_live_…', 'Required. Your publishable key.'],
          [<Code>data-theme</Code>, 'light, dark, auto', 'auto follows the visitor’s system setting.'],
          [<Code>data-position</Code>, 'bottom-right, bottom-left', 'Overrides the corner set in Studio.'],
          [<Code>data-accent-color</Code>, 'Hex color', 'Overrides the color set in Studio.'],
          [<Code>data-open</Code>, 'true', 'Open the chat as soon as the page loads.'],
          [<Code>data-api-base</Code>, 'URL', 'Your Docket origin. Defaults to where the script was loaded from.'],
        ]}
      />
      <P>
        The script adds <Code>window.Docket</Code>. For callbacks or signed-in users, leave out <Code>data-key</Code>{' '}
        and call <Code>Docket.init()</Code> with the same options as <Code>createWidget</Code>.
      </P>
      <div className="mt-3">
        <CodeBlock
          language="markup"
          code={`<script src="${host}/docket-sdk.js"></script>
<script>
  Docket.init({
    publishableKey: "pk_live_YOUR_PUBLIC_KEY",
    theme: "auto",
    onMessage: (m) => console.log(m.role, m.content),
  });
</script>
<button onclick="Docket.open()">Ask our docs</button>`}
        />
      </div>

      <H2 id="install">Install from npm</H2>
      <div className="mt-3">
        <CodeBlock language="bash" code="npm install @docket/sdk" />
      </div>
      <div className="mt-3">
        <CodeBlock
          language="tsx"
          fileName="chat.ts"
          code={`import { createWidget } from "@docket/sdk";

const chat = createWidget({
  publishableKey: "pk_live_YOUR_PUBLIC_KEY",
  apiBase: "${host}",
  theme: "auto",
  onError: (err) => console.warn(err.code, err.message),
});

chat.open();
await chat.send("How do refunds work?");`}
        />
      </div>

      <H2 id="options">Options</H2>
      <P>Branding options default to the values in Studio, so set them only to override.</P>
      <DocTable
        head={['Option', 'Default', 'Description']}
        rows={[
          [<Code>publishableKey</Code>, 'Required', 'Your pk_ key. It decides which bot answers.'],
          [<Code>apiBase</Code>, 'Required on npm', 'Origin of your Docket app.'],
          [<Code>mode</Code>, <Code>floating</Code>, 'floating shows a chat button and panel. inline fills container.'],
          [<Code>container</Code>, '–', 'Element to render into. Required for inline mode.'],
          [<Code>theme</Code>, <Code>light</Code>, 'light, dark or auto.'],
          [<Code>accentColor</Code>, 'From Studio', 'Hex color for the button, header and your visitor’s messages.'],
          [<Code>position</Code>, 'From Studio', 'bottom-right or bottom-left.'],
          [<Code>botName</Code>, 'From Studio', 'Name in the header.'],
          [<Code>subtitle</Code>, '“Answers cite verified documentation”', 'Line under the name.'],
          [<Code>welcomeMessage</Code>, 'From Studio', 'First message in an empty chat.'],
          [<Code>quickPrompts</Code>, 'From Studio', 'Suggested questions, shown until the visitor asks one.'],
          [<Code>open</Code>, <Code>false</Code>, 'Open the panel on load.'],
          [<Code>persist</Code>, <Code>local</Code>, 'local keeps history in localStorage. none keeps it in memory only.'],
          [<Code>identityToken</Code>, '–', 'A signed token, or a function that returns one. See Signed-in users.'],
          [<Code>onRestore()</Code>, '–', 'Return earlier messages from your own store.'],
          [<Code>onSave(messages)</Code>, '–', 'Called after each reply and on reset, with the whole conversation.'],
          [<Code>onReady(config)</Code>, '–', 'Called once the bot’s settings have loaded.'],
          [<Code>onOpen()</Code>, '–', 'The panel opened.'],
          [<Code>onClose()</Code>, '–', 'The panel closed.'],
          [<Code>onMessage(message)</Code>, '–', 'A message finished: the visitor’s, the bot’s, or a failed reply.'],
          [<Code>onError(error)</Code>, '–', 'A request failed. See Errors.'],
        ]}
      />

      <H2 id="controller">Controller</H2>
      <P>
        <Code>createWidget</Code> and <Code>Docket.init</Code> return an object for your own buttons and flows.
      </P>
      <DocTable
        head={['Member', 'Description']}
        rows={[
          [<Code>open()</Code>, 'Open the panel (floating mode).'],
          [<Code>close()</Code>, 'Close it.'],
          [<Code>toggle()</Code>, 'Open if closed, close if open.'],
          [<Code>send(text)</Code>, 'Ask a question as if the visitor typed it. Resolves when the reply has finished.'],
          [<Code>reset()</Code>, 'Clear the conversation and its stored history, and start a new session.'],
          [<Code>setIdentityToken(token)</Code>, 'Set or replace the signed-in user’s token, for example after login.'],
          [<Code>destroy()</Code>, 'Remove the widget and its listeners from the page.'],
          [<Code>isOpen</Code>, 'Whether the panel is open.'],
          [<Code>messages</Code>, 'A copy of the conversation, without the welcome message.'],
        ]}
      />

      <H2 id="react">React</H2>
      <P>
        <Code>{'<DocketChat />'}</Code> takes the same options as props. Callbacks are read on every call, so passing
        new functions on each render does not rebuild the widget. Pass <Code>widgetRef</Code> to get the controller.
      </P>
      <div className="mt-3">
        <CodeBlock
          language="tsx"
          fileName="Support.tsx"
          code={`"use client";
import { useRef } from "react";
import { DocketChat, type DocketWidget } from "@docket/sdk/react";

export function Support() {
  const chat = useRef<DocketWidget | null>(null);

  return (
    <>
      <button onClick={() => chat.current?.open()}>Ask our docs</button>
      <DocketChat
        widgetRef={chat}
        publishableKey="pk_live_YOUR_PUBLIC_KEY"
        apiBase="${host}"
        theme="auto"
      />
    </>
  );
}`}
        />
      </div>
      <P>
        For a chat inside your layout, set <Code>mode="inline"</Code> and give it a height:
      </P>
      <div className="mt-3">
        <CodeBlock
          language="tsx"
          code={`<DocketChat mode="inline" style={{ height: 560 }} publishableKey="pk_live_…" apiBase="${host}" />`}
        />
      </div>

      <H2 id="headless">Headless client</H2>
      <P>
        Build your own interface on <Code>createClient</Code>. <Code>stream()</Code> hands you the reply as it arrives;{' '}
        <Code>chat()</Code> waits for the whole reply.
      </P>
      <div className="mt-3">
        <CodeBlock
          language="tsx"
          code={`import { createClient } from "@docket/sdk";

const docket = createClient({ apiKey: "pk_live_YOUR_PUBLIC_KEY", apiBase: "${host}" });

for await (const event of docket.stream("How do refunds work?", { history })) {
  if (event.type === "delta") appendText(event.text);
  if (event.type === "done") showSources(event.citations);
}

const { reply, verified, citations } = await docket.chat("And for annual plans?", { history });`}
        />
      </div>
      <P>
        On your server, use a secret key (<Code>sk_live_…</Code>). The SDK refuses a secret key in a browser, and the
        API refuses one on any request that comes from a web page.{' '}
        <Code>renderMarkdown(text)</Code> and <Code>StreamingMarkdown</Code> are exported too, if you want the widget’s
        safe markdown rendering in your own UI.
      </P>

      <H2 id="streaming">Streaming</H2>
      <P>
        Every reply is checked against your documents before any of it is sent. If the check fails, the visitor sees
        your fallback message, so they never watch an answer appear and then get taken back. The checked reply then
        arrives in small pieces and takes under a second to appear in full.
      </P>
      <P>
        The widget formats markdown as it arrives. Each message gets one element, and only the paragraph or list that is
        still growing is redrawn, so the rest of the chat stays still and scrolling isn’t interrupted. A reply looks
        exactly the same whether it streamed in or was reloaded from history. Links open in a new tab, only{' '}
        <Code>http</Code>, <Code>https</Code> and <Code>mailto</Code> links are allowed, and HTML in a reply is shown as
        text.
      </P>
      <P>
        Under the hood the SDK calls <Code>POST /api/v1/chat</Code>, which answers with server-sent events:
      </P>
      <div className="mt-3">
        <CodeBlock language="bash" code={SSE} />
      </div>
      <DocTable
        head={['Event', 'Data']}
        rows={[
          [<Code>meta</Code>, 'Sent first: verified, score, blockedByGuardrail.'],
          [<Code>delta</Code>, 'A piece of the reply. Joined together, the pieces equal done.reply.'],
          [<Code>done</Code>, 'The full reply with citations, latencyMs and remainingBalanceUSD.'],
          [<Code>error</Code>, 'Only if the stream fails partway: code and error.'],
        ]}
      />
      <P>
        Request body: <Code>message</Code> (required), <Code>history</Code> (earlier turns as{' '}
        <Code>{'{ role, content }'}</Code>), <Code>sessionId</Code> and <Code>identityToken</Code>. Send the key in the{' '}
        <Code>Authorization</Code> header, as for the{' '}
        <Link to="/docs" search={docSearch('rest-api')} className={LINK}>
          REST API
        </Link>
        .
      </P>

      <H2 id="conversations">Conversations</H2>
      <P>Docket does not store conversations. The widget keeps them in the visitor’s browser:</P>
      <List>
        <li>The last 50 messages are saved in localStorage and restored on the next visit.</li>
        <li>The last 20 are sent with each question so follow-ups make sense. The server uses only the most recent few.</li>
        <li>Each browser gets a session id, used for the per-session limits. The clear button and reset() start a new one.</li>
        <li>
          To keep history in your own database, implement <Code>onRestore</Code> and <Code>onSave</Code>, and set{' '}
          <Code>persist: "none"</Code> if nothing should stay in the browser.
        </li>
      </List>

      <H2 id="identity">Signed-in users</H2>
      <P>
        If your visitors log in, your server can sign a short-lived token that says who they are. Docket then applies
        per-user limits across tabs and devices. It is optional: without a token, visitors are anonymous and the session
        and IP limits apply.
      </P>
      <DocTable
        head={['Part', 'Value']}
        rows={[
          ['Format', 'JWT signed with HS256'],
          ['Signing key', 'The lowercase hex SHA-256 of one of this bot’s secret keys, used as a UTF-8 string'],
          [<Code>sub</Code>, 'Required. Your id for the user'],
          [<Code>exp</Code>, 'Required. At most 24 hours after iat'],
          [<Code>iat</Code>, 'Recommended. Issue time, in seconds'],
        ]}
      />
      <CodeTabs
        label="Token example language"
        tabs={[
          { id: 'node', label: 'Node.js', language: 'tsx', code: TOKEN_NODE },
          { id: 'python', label: 'Python', language: 'python', code: TOKEN_PYTHON },
        ]}
      />
      <P>
        Serve the token from an endpoint only your signed-in users can reach, and pass a function so the SDK fetches a
        fresh one when it needs it:
      </P>
      <div className="mt-3">
        <CodeBlock
          language="tsx"
          code={`createWidget({
  publishableKey: "pk_live_YOUR_PUBLIC_KEY",
  apiBase: "${host}",
  identityToken: () => fetch("/api/docket-token").then((r) => r.text()),
});`}
        />
      </div>
      <Callout title="Bad tokens are refused">
        An invalid or expired token gets <Code>401</Code> with code <Code>INVALID_IDENTITY</Code>; it is not quietly
        ignored. Deleting the secret key in Studio invalidates every token signed with it.
      </Callout>

      <H2 id="limits">Limits</H2>
      <DocTable
        head={['Scope', 'Limit']}
        rows={[
          ['Per session', '10 messages a minute, 100 a day'],
          ['Per signed-in user', '200 messages a day'],
          ['Per key, all visitors together', '120 a minute, 5,000 a day'],
          ['Per visitor IP address', '30 a minute on one key, 60 a minute across keys'],
          ['Message length', '2,000 characters'],
        ]}
      />
      <P>
        Over a limit, the API answers <Code>429</Code> with a <Code>Retry-After</Code> header. The widget tells the
        visitor how long to wait and offers a retry button.
      </P>

      <H2 id="errors">Errors</H2>
      <P>
        Failed requests reject with a <Code>DocketError</Code> that has <Code>code</Code>, <Code>status</Code> and, when
        rate limited, <Code>retryAfterSeconds</Code>.
      </P>
      <DocTable
        head={['Code', 'Status', 'Meaning']}
        rows={[
          [<Code>RATE_LIMITED</Code>, '429', 'A limit was reached. Wait retryAfterSeconds, then retry.'],
          [<Code>UNAUTHORIZED</Code>, '401', 'The key is missing, invalid, deactivated, or not allowed on this site.'],
          [<Code>INVALID_IDENTITY</Code>, '401', 'The identity token is malformed, expired or wrongly signed.'],
          [<Code>SECRET_KEY_IN_BROWSER</Code>, '401', 'A secret key was used from a web page. Use a publishable key.'],
          [<Code>MESSAGE_TOO_LONG</Code>, '400', 'The message is over 2,000 characters.'],
          [<Code>BAD_REQUEST</Code>, '400', 'The message is empty, or sessionId or identityToken is malformed.'],
          [<Code>STREAM_INTERRUPTED</Code>, '–', 'The connection dropped before the reply finished.'],
          [<Code>NETWORK</Code>, '–', 'Docket could not be reached.'],
        ]}
      />
      <P>
        For allowed sites and key types, see{' '}
        <Link to="/docs" search={docSearch('api-keys')} className={LINK}>
          API keys
        </Link>
        .
      </P>
    </>
  );
}
