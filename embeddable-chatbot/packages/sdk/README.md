# @docket/sdk

Chat with a Docket bot from any website. Answers stream in, render as markdown and come with
verified citations. One publishable key = one bot; to show a different bot on another page,
use that bot's key.

Three ways in, from least to most control:

| | What you write | You control |
|---|---|---|
| Script tag | one `<script>` | theme, position, accent, auto-open |
| `createWidget` / `<DocketChat />` | a few lines of JS | everything above + callbacks, history, identity, inline mode |
| `createClient` (headless) | your own UI | everything; works in Node, Deno and edge runtimes |

What the bot says (persona, rules, documents, fallback message, allowed origins) is set in the
Docket dashboard and enforced on the server. The SDK cannot change it.

## Script tag (CDN)

```html
<script src="https://YOUR_DOCKET_HOST/docket-sdk.js" data-key="pk_live_..." async></script>
```

Optional attributes: `data-theme="light|dark|auto"`, `data-position="bottom-left|bottom-right"`,
`data-accent-color="#4f46e5"`, `data-open="true"`, `data-api-base` (defaults to the script's
origin). Control it later with `window.Docket.open()`, `.close()`, `.send(text)`, `.reset()`.

For callbacks or identity tokens, leave out `data-key` and call `Docket.init({...})` with the
same options as `createWidget` below.

## npm

```sh
npm i @docket/sdk
```

```ts
import { createWidget } from '@docket/sdk';

const chat = createWidget({
  publishableKey: 'pk_live_...',
  apiBase: 'https://YOUR_DOCKET_HOST',
  theme: 'auto',
  identityToken: () => fetch('/api/docket-token').then((r) => r.text()), // optional
  onMessage: (m) => analytics.track('docket_message', { role: m.role, verified: m.verified }),
  onError: (e) => console.warn(e.code, e.message),
});

chat.open();
await chat.send('How do refunds work?');
```

### React

```tsx
import { DocketChat } from '@docket/sdk/react';

<DocketChat publishableKey="pk_live_..." apiBase="https://YOUR_DOCKET_HOST" />

// Inline, inside your layout:
<DocketChat mode="inline" style={{ height: 560 }} publishableKey="pk_live_..." apiBase="..." />
```

Callbacks are read live, so inline arrow functions don't rebuild the widget. Pass `widgetRef`
to get the controller.

### Options

| Option | Default | |
|---|---|---|
| `publishableKey` | required | `pk_...` key; picks the bot |
| `apiBase` | required (npm) | your Docket origin |
| `mode` | `'floating'` | or `'inline'` with `container` |
| `theme` | `'light'` | `'dark'`, `'auto'` |
| `accentColor`, `position`, `botName`, `subtitle`, `welcomeMessage`, `quickPrompts` | dashboard values | local overrides |
| `open` | `false` | open on load |
| `persist` | `'local'` | `'none'` keeps history in memory only |
| `identityToken` | none | string or function returning one; see below |
| `onRestore()` / `onSave(messages)` | | keep history in your own store |
| `onReady`, `onOpen`, `onClose`, `onMessage`, `onError` | | |

Controller: `open()`, `close()`, `toggle()`, `send(text)`, `reset()`, `setIdentityToken(t)`,
`destroy()`, `isOpen`, `messages`.

### Headless

```ts
import { createClient } from '@docket/sdk';

const docket = createClient({ apiKey: 'pk_live_...', apiBase: 'https://YOUR_DOCKET_HOST' });

for await (const ev of docket.stream('How do refunds work?', { history })) {
  if (ev.type === 'delta') appendToUi(ev.text);
  if (ev.type === 'done') showSources(ev.citations);
}

// or: const { reply, citations, verified } = await docket.chat('...');
```

On your server, use a secret key (`sk_...`). The SDK refuses secret keys in a browser, and the
API rejects them on requests that carry a browser `Origin`.

## Conversations

Docket does not store conversations. The widget keeps them in `localStorage` (last 50
messages), sends the last 20 with each question (the server uses the most recent few), and
gives each browser a session id so the per-session limits work. `reset()` clears both. Use
`onRestore`/`onSave` to keep history in your own database instead.

## Streaming

Each reply is checked against your documents before any of it is sent. If the check fails, the
visitor sees your fallback message, never a half-shown answer that gets taken back. The checked
reply then streams in small chunks (the whole reply takes under a second to appear).

The widget renders markdown as it arrives. It creates one DOM node per message and only
re-renders the paragraph or list that is still growing, so the rest of the chat is untouched.
A streamed reply and a reloaded one produce the same markup.

Wire format (`POST /api/v1/chat`, `text/event-stream`): `meta`, then `delta { text }` events,
then `done { reply, verified, score, citations, latencyMs }`. Errors before the stream starts
are plain HTTP errors with `{ success: false, code, error }`.

## Identity tokens (optional)

If your visitors are signed in, sign a short-lived token on your server so Docket can apply
per-user limits across tabs and devices. It is an HS256 JWT:

- claims: `sub` (your user id, required), `exp` (required, at most 24 hours after `iat`), `iat`, `name`
- signing key: the lowercase hex SHA-256 of one of this bot's **secret** keys, as a UTF-8 string

```ts
// Node, on your server only
import { createHash, createHmac } from 'node:crypto';

const signingKey = createHash('sha256').update(process.env.DOCKET_SECRET_KEY!).digest('hex');
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');

export function docketToken(userId: string) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: 'HS256', typ: 'JWT' });
  const body = b64({ sub: userId, iat: now, exp: now + 3600 });
  const sig = createHmac('sha256', signingKey).update(`${head}.${body}`).digest('base64url');
  return `${head}.${body}.${sig}`;
}
```

An invalid or expired token gets a `401 INVALID_IDENTITY`; it is not silently ignored.
Revoking the secret key invalidates every token signed with it.

## Limits

| Scope | Limit |
|---|---|
| Session | 10 messages/minute, 100/day |
| Signed-in user (identity token) | 200 messages/day |
| Key | 120 messages/minute, 5,000/day |
| Visitor IP | 30/minute per key, 60/minute across keys |
| Message length | 2,000 characters |

Over a limit, the API answers `429` with `Retry-After`, and the error has
`code: 'RATE_LIMITED'` and `retryAfterSeconds`. The widget shows that to the visitor with a
retry button.

## Building

```sh
npm run build          # in packages/sdk: dist/index.js, dist/react.js, dist/docket-sdk.js, types
npm run build:sdk      # in the app: also copies the CDN file to public/docket-sdk.js
```
