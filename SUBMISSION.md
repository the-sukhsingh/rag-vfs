# RAG-VFS Core: Answers You Can Check

> RAG-VFS Core reads your files like a developer and checks every citation against the exact lines. It powers Docket, a support chatbot with verified answers, and Quorum, AI judging for hackathons.

## Inspiration

AI answers sound sure of themselves whether or not they're right. Worse, when a model adds a citation like "see policy.md, lines 40–45", it often points at lines that don't say that. A citation that looks like proof but isn't is more dangerous than no citation.

We wanted an answer to come with a receipt: the file, the exact lines, and a check that those lines really support the claim. Then we asked where that matters most. Two places stood out: customer support, where a wrong refund policy costs money, and hackathon judging, where a score has to be defended to the teams who received it.

## What it does

**RAG-VFS Core** is the engine. It mounts files in memory, uses a small vector index to find the right file, then reads exact lines with `ls`, `grep`, `cat` and `stat`. A verification harness then checks every citation in an answer against the real file. Each citation ends up as verified, auto-corrected to the right lines, flagged as hallucinated, or flagged as pointing to a missing file.

**Docket** is an embeddable support chatbot built on the engine.

- Teams add help documents, group them by product, and get answers with a Verified badge and exact line citations.
- When the docs don't cover a question, Docket says so and points to a person instead of guessing.
- A dashboard shows queries, spend and the verified rate, and every conversation is logged.
- Keys and a one-line script tag put the chatbot on any site.

**Quorum** is hackathon judging built on the same engine.

- Organizers create a hackathon, invite co-organizers and share one link.
- They choose the AI judges (Product, Engineering, Investor, Design, Innovation), their criteria and their weights, and approve participants.
- Each submitted repo is reviewed step by step, and a review can be re-run.
- Scorecards show points by judge, where points were lost and why.
- An Arena runs knockout battles: AI judges and the crowd decide each one (70% judges, 30% votes by default), with a sudden-death re-vote for near ties.
- A live leaderboard shows the standings.

## How we built it

- **Engine:** TypeScript with an in-memory virtual file system, a small local vector index for routing, and a citation parser that handles many citation forms. Support is judged by shared content words and numbers. Wrong ranges are auto-corrected.
- **Docket:** TanStack Start and Vite on a Convex backend, with a one-line script tag and an SDK.
- **Quorum:** Next.js with Drizzle ORM on libSQL, Google's Gemini API for the judges, and Dodo Payments for billing.
- **Testing:** example suites with real documents, plus six `fast-check` property-based tests added at the end for the rule that matters most: nothing is verified without support.
- **Kiro:** we worked mostly in the Kiro CLI.
  - A global steering rule made it commit small, clear changes after every task: 623 of 646 commit subjects follow Conventional Commits.
  - Project skills guided interface work.
  - While preparing this submission we added a `Stop` hook that enforces the commit rule, a custom agent for the demo video, project steering docs, two specs written from the shipped code, and the property tests. The specs, hook, agent and tests came after the build, not before. Details are in [`KIRO_USAGE.md`](KIRO_USAGE.md).
- **Demo video:** recorded from the running apps with Playwright, built as a deterministic scene timeline, narrated with Sarvam text-to-speech, with an original score and sound effects.

## Challenges we ran into

- **Citations look right but aren't.** Models cite in many formats, mangle file names, and point near the right lines but not at them. We had to parse many citation forms, match files despite case and punctuation differences, and decide when lines "support" a claim. A claim needs enough of its content words and all of its numbers, or it isn't verified.
- **Real documents are messy.** Windows line endings broke line numbers until the line splitting handled them.
- **Fairness in the Arena.** Voting had to be one vote per person, with no votes from the teams in a match, a hidden tally for people who could be swayed, judge scores hidden until a battle ends, and a re-vote for near ties.
- **The Arena looked stuck.** While recording the demo, the Arena sat on "Loading the bracket". The first request to a dev route had taken over a minute, and the board swallowed the wait silently. We now say when the bracket can't be reached, and warm routes before recording.
- **Plain language.** Our first demo video was full of jargon and port numbers. We rewrote the script so someone new to the project understands it on the first listen.

## Accomplishments that we're proud of

- One engine, two products that look nothing alike, both built on the same promise: answers you can check.
- A verification harness that doesn't just flag wrong citations but fixes them when the right lines exist.
- Honest behavior: Docket refuses instead of inventing, and Quorum shows where every point was lost.
- A demo made entirely from the real running apps, with no mock-ups.
- Property-based tests that guard the central rule across many generated inputs. They found no bug, which is also information.

## What we learned

- A product's promise can be a single image. "A receipt" explained the whole project faster than any architecture diagram.
- Rules a model must hold for all inputs fit property tests better than hand-picked examples.
- A short steering rule changes a project's history more than a long one. Small commits made every later fix easy to find and review.
- Specs are useful even when written afterwards. Writing the Arena spec made its invariants explicit and led directly to the retry fix. We didn't build with specs, so we can't compare the two approaches properly.
- When anything is slow, show that. A silent spinner reads as a bug.

## What's next for RAG-VFS Core

These are plans, not shipped features:

- More file types and formats, with persistent indexes so large document sets load faster.
- Highlighting the exact cited lines inside the chat, so a reader can see the proof in one click.
- A public API for the verification harness, so any app can check its own citations.
- Organizer exports and notifications for Quorum, and helpdesk and chat integrations for Docket.
- Spec-first development for new features, now that the existing specs give us a baseline.

## Built with

**Languages and frameworks:** TypeScript, React, Next.js, TanStack Start, TanStack Router, Vite

**Backend and data:** Convex, Drizzle ORM, libSQL (SQLite), npm workspaces

**AI:** Google Gemini API (`@google/genai`), a local vector index for retrieval

**UI:** Tailwind CSS, Radix UI, Motion

**Payments:** Dodo Payments

**Testing and tooling:** fast-check (property-based tests), Playwright, jiti, zod

**Built with Kiro:** Kiro CLI, steering docs, a Stop hook, a custom agent, specs, and project skills

**Demo video:** GSAP, FFmpeg, esbuild, Sarvam text-to-speech (voice: `kalpit_en_edtech`), an original code-synthesised score
