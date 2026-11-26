# Design: Arena bracket

> Provenance: written during submission prep from the shipped code.

- **Data:** `matches` and `votes` tables (Drizzle on libSQL). A match has `round`, `slot`, `aId`, `bId`, `status` (`pending`, `ready`, `open`, `closed`), a result JSON and a comparison card JSON.
- **Bracket layout:** leaves on the left, final on the right, each parent centred between its children (`layout()` in `arena-board.tsx`).
- **API:** `GET /api/arena?hackathonId=` lists matches for the viewer. `POST /api/arena` builds the bracket. `POST /api/arena/matches/[id]/start`, `/vote`, `/close`, `/comparison` run a battle.
- **Visibility:** `listMatches(hackathonId, userId, canManage)` hides the running tally and judge breakdowns until it is safe. Projects in an open match are hidden elsewhere (`openMatchSubmissionIds`).
- **Tie-break:** margin and window come from `OI_TIEBREAK_MARGIN` and `OI_TIEBREAK_MINUTES`. `settleExpiredTiebreaks` closes expired matches on read.
- **Failure handling:** `ArenaBoard.load()` records a failed fetch; while no data exists the board shows "Couldn't reach the bracket yet. Trying again…".
