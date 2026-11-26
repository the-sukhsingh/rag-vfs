---
inclusion: always
---

# Tech stack

npm workspaces at the repo root: `rag-vfs-core`, `hackathon-reviewer`, `embeddable-chatbot`.

| Package | Stack | Dev command |
|---|---|---|
| `rag-vfs-core` | TypeScript library, run with `jiti`, no build step | `npm run test:core` |
| `hackathon-reviewer` | Next.js (app router), Drizzle ORM on libSQL, `@google/genai`, Dodo Payments, Tailwind, `motion` | `npm run dev:reviewer` |
| `embeddable-chatbot` | TanStack Start + Vite, Convex backend, Tailwind, `motion`, zod, an SDK in `packages/sdk` | `npm run dev:chatbot` |

## Conventions

- Tests for the engine live in `rag-vfs-core/src/__tests__/`. Example suites use hand-written documents. `properties.test.ts` uses `fast-check` for invariants of the citation harness. Add a property when a rule must hold for all inputs, for example "never verify a claim with no support".
- `embeddable-chatbot` uses Convex. Read `embeddable-chatbot/convex/_generated/ai/guidelines.md` before touching Convex code.
- Several source files use CRLF line endings. Edit them without changing line endings, or the diff becomes the whole file.
- Dev servers compile routes on first request. The first call to a route can take a minute. Warm a route before recording or timing it.
