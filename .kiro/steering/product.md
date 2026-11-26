---
inclusion: always
---

# Product

One monorepo, one engine, two products.

- **RAG-VFS Core** (`rag-vfs-core/`): mounts files in memory, finds the right file with vector search, reads exact lines with `ls`, `grep`, `cat` and `stat`, then checks every citation in a model answer against the real file. A citation that points at the wrong lines is corrected, or flagged.
- **Docket** (`embeddable-chatbot/`): an embeddable support chatbot. Customers get answers with a Verified badge and a line citation, or an honest "no official policy covers that" with a path to a person.
- **Quorum** (`hackathon-reviewer/`): hackathon judging. Organizers set up judges and rules, participants submit a GitHub repo, AI judges read the code, and every score comes with reasons. Scores feed a leaderboard and a knockout Arena.

## Rules that apply to every change

- The promise is "answers you can check". Never add a feature that shows an answer or score without a source the user can open.
- Plain language in the UI and in docs. No internal port numbers, build jargon or model names in user-facing copy.
- Demo data is seeded and real in the app. Never label seeded data as customer results.
