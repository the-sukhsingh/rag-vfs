---
inclusion: always
---

# Workflow

## Commits

- Commit after each completed task, when its checks pass. Small, logical commits, two or three related files each. Stage files by explicit path.
- Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`). Summary under 72 characters, imperative mood. Add a short body when the reason is not obvious.
- Never commit secrets, `.env`, `node_modules` or build output. Never push unless asked.
- The `commit-after-each-task` hook in `.kiro/hooks/` blocks the end of a turn while tracked files are modified and uncommitted.

## Verification before "done"

- Run the real check: `npm run test:core` for the engine, `npx tsc --noEmit` in the app you changed, and open the page for UI work.
- A command that exits without error is not proof. Re-read the request and confirm each criterion against the real result.
- If something could not be verified, say so.

## Honesty in write-ups

- Documentation about how a feature was built must match the commit history. Describe added-later work as added later.
