# Keys empty state: rehearsal

`keys-empty-illustration.tsx`, a Stageshow still (kit in `src/components/stageshow/kit`).

- **Gold copied:** `static-card` (pinned window, one satellite straddling its left edge).
- **Changed:** the window is a customer site (`acme.com`) with Docket's chat widget open; the
  satellite is the key card. Six real strings, filler bars elsewhere. Docket tokens: Plus
  Jakarta Sans, accent `#d95829`.
- **Sizes:** 520 Ã— 280, and a compact design at 358 Ã— 280 (shorter key, "Widget key",
  narrower bars, widget title on the URL text's line).
- **Checked:** `film.mjs --still --gate` at 900 and 390 wide, `--reduced` and `--dark`:
  `rehearsal passed`, no findings. Seen in the app's Keys tab with keys stubbed empty, at
  1280 wide.
- **Not checked:** motion (it is a still), touch devices, browsers other than Chrome.

# Workspace loading state: rehearsal

`workspace-loading-illustration.tsx`, a Stageshow still with a CSS shimmer (kit in `src/components/stageshow/kit`).

- **Gold copied:** `loading` (a skeleton in the content's own geometry; only the data is skeleton, the chrome is real).
- **Changed:** no rows resolve, because this page is still loading and must not show content it doesn't have. The window is pinned to the foot of the page and runs off it; the page is the ground. Real words: Docket, Home, Overview, Group, Docs, Spend.
- **Sizes:** 720 × 280 and a compact 358 × 280 (no sidebar, window whole across with a gutter each side). `fill` grows it to about 1.44x in the page; the wrapper reserves its height, and it fades in once the client has picked its layout.
- **Checked:** `film.mjs --gate` at 900 and 390 wide and with `--reduced`: `rehearsal passed`. Seen in the app at 1920, 1366 and 390 wide with the session check delayed.
- **Not checked:** the shimmer's frame-by-frame motion (the headless run was `inconclusive` on sampling gaps), browsers other than Chrome.
