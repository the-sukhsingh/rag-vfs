---
inclusion: always
---

# Structure

```
rag-vfs-core/src/            vfs.ts, verification.ts, vector-store.ts, embeddings.ts, agent-tools.ts, text.ts
rag-vfs-core/src/__tests__/  core.test.ts, grounding.test.ts, properties.test.ts
hackathon-reviewer/src/app/  pages: hackathons, hackathons/[id], submissions/[id], organize, organize/[id], arena, leaderboard
hackathon-reviewer/src/components/open-innovation/   organizer-console, judges-settings, submissions-board,
                                                       join-requests, pipeline-view, arena-board, submit-form
hackathon-reviewer/src/lib/open-innovation/          arena.ts (bracket, votes, tie-break), reviews and pipeline
embeddable-chatbot/src/routes/   index, knowledge (dashboard, groups, keys, chats), documents, docs, embed, billing
embeddable-chatbot/convex/       backend functions and schema
embeddable-chatbot/packages/sdk  the one-line script tag and React SDK
.agents/skills/                  project skills, including `hackathon-reviewer` (the UI design system)
demo-video-v2/                   the submission demo video (plan.json, scenes, narration, score)
.kiro/                           steering, hooks, agents and specs for Kiro
```
