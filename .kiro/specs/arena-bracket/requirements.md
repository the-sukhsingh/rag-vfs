# Requirements: Arena bracket

> Provenance: written during submission prep from `hackathon-reviewer/src/lib/open-innovation/arena.ts`, `arena-board.tsx` and the arena API routes. It documents existing behavior.

## Introduction
After AI judges score the projects, organizers can run a knockout Arena. Each battle combines the judges' scores with a crowd vote.

## Requirements

### 1. Build the bracket
**User story:** As an organizer, I want a fair bracket from the scores.
1. WHEN at least two judged projects exist THEN the organizer SHALL be able to generate a bracket of `ceil(log2(n))` rounds.
2. WHEN the project count is not a power of two THEN the strongest seeds SHALL receive byes in round 1.
3. WHEN fewer than two judged projects exist THEN the API SHALL answer with a clear error.
4. WHEN a battle has started THEN the bracket SHALL no longer change (HTTP 409).
5. Only organizers of that hackathon SHALL build the bracket (HTTP 403 otherwise).

### 2. Run a battle
1. WHEN an organizer starts a battle THEN the board SHALL show it live, head to head, and everyone's screen SHALL follow it (polling every 3 s while the tab is visible).
2. Each signed-in person SHALL get one vote per battle, final on the first click. People on the two teams in a match SHALL NOT vote in it, and nobody SHALL vote after it closes.
3. The running tally SHALL be hidden from people who could be swayed by it. Organizers, people who voted and the teams can see it.
4. WHEN an organizer closes a battle THEN the result SHALL combine the AI judges' score and the crowd vote, weighted by the match's judge weight (taken from the hackathon's arena setting when the bracket is built; the page says 70% judges and 30% votes by default).
5. Judge scores SHALL stay hidden until the battle ends.

### 3. Near ties
1. WHEN the two sides are fewer than `OI_TIEBREAK_MARGIN` (default 5) points apart THEN a sudden-death re-vote SHALL open for `OI_TIEBREAK_MINUTES` (default 10).
2. WHEN the re-vote window ends THEN the match SHALL close automatically the next time matches are listed.

### 4. Show the result
1. WHEN the final closes THEN the champion SHALL be shown and each judge's own scores SHALL be revealed.
2. WHEN the bracket cannot load THEN the board SHALL say so and keep retrying, not stay on a silent spinner.
