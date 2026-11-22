/**
 * Prompts a reader pastes into an AI coding agent (Cursor, Claude Code, Kiro and the like) so the
 * agent sets Docket up in their project. One per integration. Keep them in step with the pages
 * they sit on: if an option, header or error code changes there, change it here too.
 *
 * Written as plain lines so the text stays easy to read and diff.
 */

const lines = (...rows: string[]) => rows.join('\n');

const FINISH = 'When you finish, list the files you changed. Do not change anything unrelated.';

/** Website widget: one script tag. */
export function widgetPrompt(host: string): string {
  return lines(
    'Set up the Docket website widget in this project.',
    '',
    `Docket answers questions from my own documents and checks every answer against them. It is hosted at ${host}. Docs: ${host}/docs?page=widget`,
    '',
    'My publishable key: pk_live_PASTE_YOUR_KEY_HERE',
    'If that still says PASTE, ask me for the key. Never invent one.',
    '',
    'What to do',
    '1. Look at the project first: the framework, where the shared layout or index.html lives, and how scripts are loaded. If something important is unclear, ask me one short question before you change anything.',
    '2. Add the widget script once, site-wide, before the closing </body> tag:',
    `   <script src="${host}/widget.js" data-key="MY_PUBLISHABLE_KEY"></script>`,
    '   In React or Next.js, load it once from an effect in a client component and clean up when it unmounts:',
    '   const script = document.createElement("script");',
    `   script.src = "${host}/widget.js";`,
    '   script.dataset.key = "MY_PUBLISHABLE_KEY";',
    '   document.body.appendChild(script);',
    '   return () => { window.DocketWidget?.destroy(); script.remove(); };',
    '3. Set only the options I ask for. Available data- attributes: data-theme (light, dark or auto), data-position (bottom-right or bottom-left), data-accent-color (a hex color), data-open (true), data-title (label for the chat button).',
    '4. Check it works: start the dev server, load a page, and confirm a chat button appears and the browser console shows no Docket errors.',
    '',
    'The key',
    '- It must be a publishable key. It starts with pk_live_ and is safe to put in a web page. I create it in Studio: open the group, go to Keys, choose Publishable.',
    '- Never use a key that starts with sk_ in the browser.',
    '',
    'If the widget does not load',
    '- "Missing data-key": the key is empty.',
    '- "Origin is not authorized": add this site\'s address to the group\'s allowed domains in Studio.',
    `- 404 from /api/widget-config: the script was loaded from a different server than the Docket app. Load it from ${host}.`,
    '',
    FINISH
  );
}

/** SDK: npm package with the widget, the React component, or the headless client. */
export function sdkPrompt(host: string): string {
  return lines(
    'Set up the Docket SDK (@docket/sdk) in this project.',
    '',
    `Docket answers questions from my own documents, streams the answer, and checks it against them before showing it. It is hosted at ${host}. Docs: ${host}/docs?page=sdk`,
    '',
    'My publishable key: pk_live_PASTE_YOUR_KEY_HERE',
    'If that still says PASTE, ask me for the key. Never invent one.',
    '',
    'What to do',
    '1. Look at the project first: the framework, the package manager, and where the app\'s root layout or entry file is. If something important is unclear, ask me one short question before you change anything.',
    '2. Install the package with the project\'s package manager: npm install @docket/sdk',
    '3. Add the chat once, at the app root. Pick what fits the project:',
    '   - React or Next.js (in Next.js, put it in a client component with "use client"):',
    '       import { DocketChat } from "@docket/sdk/react";',
    `       <DocketChat publishableKey="MY_PUBLISHABLE_KEY" apiBase="${host}" theme="auto" />`,
    '   - Any other JavaScript app:',
    '       import { createWidget } from "@docket/sdk";',
    `       const chat = createWidget({ publishableKey: "MY_PUBLISHABLE_KEY", apiBase: "${host}", theme: "auto", onError: (err) => console.warn(err.code, err.message) });`,
    '   - Only if I ask for my own chat interface:',
    `       import { createClient } from "@docket/sdk"; const docket = createClient({ apiKey: "MY_PUBLISHABLE_KEY", apiBase: "${host}" });`,
    '       for await (const event of docket.stream(question)) { ... }  // "delta" events carry text, the "done" event carries the full reply and citations',
    '   apiBase is required when the SDK comes from npm.',
    '4. If the project uses env files, keep the key in its public variable (for example NEXT_PUBLIC_DOCKET_KEY or VITE_DOCKET_KEY) instead of hard-coding it.',
    '5. Check it works: start the dev server, open the page, ask a question my documents answer and one they do not (the second should get my fallback message), and confirm the console shows no Docket errors.',
    '',
    'Rules',
    '- Browser code uses a publishable key (pk_live_...). Never put a secret key (sk_live_...) in browser code. The SDK refuses it.',
    '- Do not render the chat on the server.',
    '- Set other options only if I ask: mode ("floating", or "inline" with a container), position, accentColor, botName, welcomeMessage, quickPrompts, open, persist, identityToken, onMessage.',
    '- If a request fails, read the error code. UNAUTHORIZED: the key is wrong, or this site is not allowed, so add its address to the group\'s allowed domains in Studio. RATE_LIMITED: wait retryAfterSeconds. SECRET_KEY_IN_BROWSER: the wrong key type.',
    '',
    FINISH
  );
}

/** REST API: one server-side endpoint. The secret key never goes through the chat. */
export function apiPrompt(host: string): string {
  return lines(
    "Add Docket's REST API to this project's server code.",
    '',
    `Docket answers questions from my own documents and returns the answer with the lines it came from. It is hosted at ${host}. Docs: ${host}/docs?page=rest-api`,
    '',
    'What to do',
    '1. Look at the project first: the language, the framework, and where server code and HTTP calls live. If something important is unclear, ask me one short question before you change anything.',
    '2. Write one server-side function, for example askDocket(question), that sends:',
    `     POST ${host}/api/v1/query`,
    '     Authorization: Bearer <secret key>',
    '     Content-Type: application/json',
    '     { "query": "<the question>" }',
    '   and returns reply, verified and citations from the JSON response. Each citation has file, startLine, endLine and verified.',
    '3. Read the key from an environment variable named DOCKET_API_KEY. Add DOCKET_API_KEY= (empty) to .env.example and make sure .env is listed in .gitignore. Do not ask me to paste the key into this chat: I will add it to my .env file myself.',
    '4. If the app has a user interface, expose the function through the app\'s own server endpoint and have the frontend call that. The key must stay on the server.',
    '5. Show reply to the user. When verified is false, reply already holds a safe fallback message, so it can be shown as it is.',
    '6. Handle errors. 401 with code UNAUTHORIZED means the key is wrong or revoked. 429 means a rate limit: wait the number of seconds in the Retry-After header and retry once. For any other failure, show a short message, not a stack trace.',
    '7. Check it works once the key is set: call the function with a question my documents answer (for example "What is the refund policy?") and print reply and citations. If I have not set the key yet, tell me what to add and stop there.',
    '',
    'Rules',
    '- Use a secret key. It starts with sk_live_ and I create it in Studio: open the group, go to Keys, choose Secret.',
    '- Never put the secret key in code, in a browser bundle, in a log or in a commit.',
    '- Each request is independent: the endpoint does not remember earlier questions, and it returns the answer in one piece, not streamed.',
    '',
    FINISH
  );
}
