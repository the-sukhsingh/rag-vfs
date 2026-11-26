# How Kiro was used

This write-up separates what shaped the build from what was added while preparing the submission. The dates are in the git history (646 commits, 6 to 26 November 2026).

## Short version

| Area | Used during the build | Added in submission prep |
|---|---|---|
| Kiro CLI | The main way of working. Most of the 646 commits were written in CLI sessions | Used to remake the demo video and write this document |
| IDE, Web, Crew | Not used | n/a |
| Steering | A global rule, `git-commit-after-each-task`, and the Convex `AGENTS.md` in `embeddable-chatbot/` | Four project steering docs in `.kiro/steering/` |
| Skills | 35 project skills in `.agents/skills/`, including a `hackathon-reviewer` design-system skill | The `guizang-product-video-skill` for the demo video |
| Hooks | None | `commit-after-each-task`, a Stop hook |
| Custom agents | None | `demo-video-producer` |
| Specs | None. The app was built by conversation | Two specs written from the shipped code |
| Property-based tests | None | Six `fast-check` properties for the citation harness |
| MCP | Not used | Not used |
| Powers | Not used | Not used |

## Kiro CLI

The CLI was the only Kiro surface used. It fit the work: three packages in one repo, long refactors across files, and a terminal needed for the two dev servers and the test runner. I did not try the IDE, Web or Crew, so I can't compare them.

The commit history shows how it was used. 623 of 646 commit subjects are in Conventional Commits form (`feat(organize): add Plan & top-ups billing tab ...`), in small commits, which comes from the commit steering rule below.

## Steering

- **Global rule `git-commit-after-each-task`** (in `~/.kiro/steering/`): commit after each finished prompt, once its checks pass, with small logical commits, explicit paths, and Conventional Commits. The history reads as a sequence of small, reviewable steps.
- **`embeddable-chatbot/AGENTS.md`**: tells the agent to read the Convex guidelines before writing Convex code. Its purpose is to make the agent follow Convex's own current guidance.
- **Project steering in `.kiro/steering/`** (`product.md`, `tech.md`, `structure.md`, `workflow.md`): added in submission prep. They record the product promise ("answers you can check"), the stack, the layout, the verification rule, and two lessons learned the hard way: dev routes compile on first request, and several files use CRLF line endings.

## Skills

`.agents/skills/` holds 35 skills. The ones that mattered most:

- `hackathon-reviewer`: the design system for Quorum (colours, spacing, component patterns), so new screens matched the existing ones.
- `better-ui`, `better-typography`, `better-motion`, `unslop` and similar: review passes on interface work.
- `guizang-product-video-skill`: the demo video pipeline (direction document, shot table, audio mix, delivery check).

## Hooks

`.kiro/hooks/commit-after-each-task.json` is a `Stop` hook. When the agent tries to end a turn while tracked files still have uncommitted changes, the hook keeps it working and prints the changed files. It turns the steering rule into something enforced. It was added in submission prep. Before that, the rule worked as an instruction only.

## Custom agent

`.kiro/agents/demo-video-producer.json` is a CLI agent for the demo video: it reads facts from the running apps, avoids invented numbers, bans port numbers and jargon from narration, keeps the video under three minutes, warms each dev route before recording, and commits after each task. It was written once the first demo video needed a rework, so it shaped the second pass of the video, not the app.

## Specs

The apps were built by conversation, not from specs. Writing specs afterwards turned out to be useful anyway. Two specs in `.kiro/specs/` were written from the shipped code and say so in their first lines:

- `line-verified-citations`: the citation parser, the verification states (`verified`, `auto_corrected`, `hallucinated`, `file_not_found`) and the auto-correction flow.
- `arena-bracket`: bracket building with byes, one vote per person, hidden tallies, and the sudden-death re-vote.

Writing the arena spec found a gap. While recording the demo, the Arena section stayed on "Loading the bracket" because the first request to a dev route took over a minute, and the board swallowed the wait without saying anything. The spec now requires the board to say when it can't reach the bracket, and the board does (`fix(arena)` commit).

A spec makes the invariants explicit (for example, who may vote), and each invariant becomes something to check. Conversation is quicker for exploring; this project did not use specs while building, so there is no side-by-side comparison to report.

## Property-based tests

`rag-vfs-core/src/__tests__/properties.test.ts` has six `fast-check` properties, run with a fixed seed:

1. A citation like `[file:10-25]` parses back to the same file and numbers.
2. For any text, every parsed range has `1 <= start <= end`.
3. A line quoted verbatim and cited at its own line number is verified.
4. A claim sharing no content words with the document is never verified.
5. A citation to a file that isn't mounted is never verified.
6. A citation pointing at the wrong lines is auto-corrected to lines that contain the claim.

The claim-support rules ("enough content terms and all the numbers") are an obvious fit for properties, since the right behavior holds for every document, not for a few hand-picked ones. All six passed on the first run, so they found no bug. They do guard the rule that matters most for this product: nothing is marked verified unless the lines support it.

## MCP and powers

Neither was used. The work needed the file system, the shell and two local servers, which the CLI already provides.
