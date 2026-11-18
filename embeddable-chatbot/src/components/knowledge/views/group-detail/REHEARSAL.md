# Keys empty state: rehearsal

`keys-empty-illustration.tsx`, a Stageshow still (kit in `src/components/stageshow/kit`).

- **Gold copied:** `static-card` (pinned window, one satellite straddling its left edge).
- **Changed:** the window is a customer site (`acme.com`) with Docket's chat widget open; the
  satellite is the key card. Six real strings, filler bars elsewhere. Docket tokens: Plus
  Jakarta Sans, accent `#d95829`.
- **Sizes:** 520 × 280, and a compact design at 358 × 280 (shorter key, "Widget key",
  narrower bars, widget title on the URL text's line).
- **Checked:** `film.mjs --still --gate` at 900 and 390 wide, `--reduced` and `--dark`:
  `rehearsal passed`, no findings. Seen in the app's Keys tab with keys stubbed empty, at
  1280 wide.
- **Not checked:** motion (it is a still), touch devices, browsers other than Chrome.
