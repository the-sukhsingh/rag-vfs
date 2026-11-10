---
name: hackathon-reviewer
description: Exhaustive UI/UX specification, design system tokens, layout patterns, and component blueprints for the Autonomous Hackathon Reviewer project based on the Homepage, Leaderboard page, and Studio page.
---

# Autonomous Hackathon Reviewer — UI/UX Design System & Experience Specification

## Initial Response

When this skill is first invoked without a specific prompt or question, respond only with:

> I'm ready to help you design, implement, and review interfaces for the Autonomous Hackathon Reviewer. My knowledge covers every UI/UX detail across the Homepage, Leaderboard page, and Studio page.

Do not provide any additional text until the user asks a question.

---

## 1. Design Philosophy: Restrained Technical Craft

The Autonomous Hackathon Reviewer interface is built on **pure utility, editorial typography, and tactile physical feedback**. It discards generic AI clichés (such as floating purple/cyan gradient blobs, exaggerated drop shadows, and noisy pulsing buttons) in favor of **Unslop Graphite restraint**, **translucent hairlines**, and **verifiable AST precision**.

### Core Tenets
1. **True Canvas Discipline**: The background canvas sits on pure `#fafafa` in light mode and `#141415` / `#0c0c0e` in dark mode. Surfaces never use muddy greys.
2. **Royal Blue Brand Inset**: The single signature accent is Royal Blue (`#1E66F5`), elevated by an inset white ambient glow (`shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]`) rather than a heavy outer drop shadow.
3. **No Blurry Drop Shadows**: Depth is constructed exclusively through 1px translucent borders (`border-border/80` or `border-neutral-200/90`), subtle `shadow-2xs` tactile grounding, and vector SVG dotted guidelines.
4. **Editorial Monospace Duality**: Clean geometric sans-serif (`Inter`) handles marketing and executive copy, while tabular monospace (`JetBrains Mono` / `Geist Mono`) carries every verified metric, file coordinate, AST node query, and score.
5. **Tactile Mechanical Motion**: Interactive controls react with instantaneous 120ms–150ms spring feedback, physical button depression (`active:scale-[0.97] active:translate-y-px`), and micro-sliding arrows (`group-hover:translate-x-0.5`).

---

## 2. Design System Tokens & Foundations

### 2.1 Color Tokens & Palette

The color system uses an Unslop Graphite neutral ramp defined via HSL CSS variables with customized isometric hairline tokens:

#### Light Mode Tokens (`:root`)
| Token | HSL Value | Hex Equivalent | Role |
| :--- | :--- | :--- | :--- |
| `--background` | `0 0% 98%` | `#fafafa` | Canvas background |
| `--foreground` | `0 0% 9%` | `#171717` | Primary headline and high-contrast ink |
| `--card` | `0 0% 100%` | `#ffffff` | Elevated card & container surface |
| `--card-foreground` | `0 0% 9%` | `#171717` | Text on card surface |
| `--popover` | `0 0% 100%` | `#ffffff` | Floating dropdown & popover surface |
| `--primary` | `0 0% 9%` | `#171717` | High-contrast primary action fill |
| `--primary-foreground`| `0 0% 100%` | `#ffffff` | Text on primary fill |
| `--secondary` | `240 5% 96%` | `#f4f4f5` | Raised surface / pill backgrounds |
| `--muted` | `240 5% 96%` | `#f4f4f5` | Subdued surface fills |
| `--muted-foreground` | `0 0% 45%` | `#737373` | Secondary labels, captions, and icons |
| `--border` | `0 0% 89%` | `#e4e4e7` | Hairline container border |
| `--input` | `0 0% 89%` | `#e4e4e7` | Input field boundary |
| `--ring` | `0 0% 9% / 0.15` | `rgba(23,23,23,0.15)` | Focus ring |
| `--destructive` | `0 84% 60%` | `#dc2626` | Toned negative status & warnings |

#### Dark Mode Tokens (`.dark`)
| Token | HSL Value | Hex Equivalent | Role |
| :--- | :--- | :--- | :--- |
| `--background` | `240 2% 8%` | `#141415` | Dark canvas background |
| `--foreground` | `0 0% 93%` | `#ededed` | Primary headline and readable text |
| `--card` | `240 4% 10%` | `#19191b` | Elevated dark card surface |
| `--card-foreground` | `0 0% 93%` | `#ededed` | Text on card surface |
| `--popover` | `240 4% 10%` | `#19191b` | Floating dark popover surface |
| `--primary` | `0 0% 93%` | `#ededed` | Inverted action button fill |
| `--primary-foreground`| `240 2% 8%` | `#141415` | Ink on inverted fill |
| `--secondary` | `240 3% 14%` | `#232325` | Raised surface / pill backgrounds |
| `--muted` | `240 3% 14%` | `#232325` | Subdued surface fills |
| `--muted-foreground` | `240 2% 54%` | `#85858b` | Muted labels & timestamps |
| `--border` | `0 0% 100% / 0.08` | `rgba(255,255,255,0.08)` | 8% translucent-white hairline |
| `--input` | `0 0% 100% / 0.10` | `rgba(255,255,255,0.10)` | Input field boundary |
| `--ring` | `0 0% 93% / 0.20` | `rgba(237,237,237,0.20)` | Dark focus ring |
| `--destructive` | `358 75% 59%` | `#e5484d` | Toned negative status & warnings |

#### Accent & Semantic Constants
- **Royal Blue Signature Fill**: `#1E66F5` (`hover:bg-[#1556E8]`) — Used for primary CTAs, active highlights, rank 1 emphasis, and verified line proofs.
- **Emerald Verification**: `text-emerald-600 dark:text-emerald-400`, `bg-emerald-500` (100% verified status, score passing).
- **Amber Warning / Flagged**: `text-amber-600 dark:text-amber-400`, `bg-amber-500` (flagged status, review required).
- **Rose Destructive**: `#F43F5E` / `#dc2626` (evaluation failure, AST violation).
- **Code Well Background**: `#0c0c0e` with `border: 1px solid rgba(255, 255, 255, 0.08)`.

#### Hairline Isometric 3D Engine Tokens
- Light: `--hairline-plate: #ffffff`, `--hairline-hi: #1e66f5`, `--hairline-edge: #334155`, `--hairline-mid: #64748b`, `--hairline-lo: #cbd5e1`, `--hairline-stroke: 1.1`.
- Dark: `--hairline-plate: #161822`, `--hairline-hi: #60a5fa`, `--hairline-edge: #94a3b8`, `--hairline-mid: #64748b`, `--hairline-lo: #334155`, `--hairline-stroke: 1.1`.

---

### 2.2 Typography Stack & Layout Rules

```css
font-family:
  /* Sans (UI & Editorial Headings) */
  Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Mono (Code, Hashes, Coordinates & Scores) */
  "JetBrains Mono", "Geist Mono", ui-monospace, Menlo, Monaco, Consolas, monospace;
```

- **OpenType Font Features**: Always enable `"cv02", "cv03", "cv04", "cv11"` on `html` for clean mathematical numbers, straight apostrophes, and disambiguated letterforms.
- **Headings**: Use `font-extrabold tracking-tight [text-wrap:balance]` for high-impact titles (`h1`, `h2`), and `font-bold text-sm tracking-tight` for card titles.
- **Body & Paragraphs**: Use `text-xs` or `text-sm` with `[text-wrap:pretty]` and `leading-relaxed` for editorial prose.
- **Data & Tables**: Monospace numbers must always specify `tabular-nums` to prevent column jitter when values change or animate.

---

### 2.3 Radius Ladder & Surface Hierarchy
- `rounded-full` (`9999px`): Used for floating navigation header, pill badges, filter toggles, search inputs, and CTA buttons.
- `rounded-3xl` (`24px`–`26px`): Used for hero cards, 2x2 process quadrants container, pricing tier boxes, and project scorecard overview containers.
- `rounded-2xl` (`16px`): Used for interactive process mockup cards, dropdown menus, and rubric article cards.
- `rounded-xl` (`12px`): Standard card container radius (`--radius: 0.75rem`), data table frames, and queue containers.
- `rounded-lg` (`8px`): Input boxes, code wells, secondary button controls, and app squircle icons.
- `rounded-md` / `rounded-sm` (`4px`–`6px`): Small badges, indicator chips, and code line markers.

---

### 2.4 Vector Dotted Guidelines (`DottedGuide`)

The layout structure is bound by vector SVG dotted guidelines rather than standard CSS borders. This guarantees mathematically circular dots without browser-inconsistent rectangular artifacts.

#### Component Specification (`src/components/ui/dotted-guide.tsx`)
```tsx
<DottedGuide
  orientation="horizontal" | "vertical"
  dotSize={1.5}             // Diameter in px (1.5px standard, 2px outer rails)
  gap={8}                   // Spacing between dots in px
  fade="top" | "bottom" | "both" | "none"
  crosshairs="none" | "start" | "end" | "both"
  className="text-slate-300 dark:text-border/70"
/>
```
- **Masking**: Employs `-webkit-mask-image: linear-gradient(...)` to softly fade vertical lines into the hero background or footer.
- **Terminal Crosshairs**: Precise 4px vector crosshair marks (`+`) at start and end intersections anchor section dividers.
- **Canvas Rails**: Two vertical `DottedGuide` rails run down the left and right gutters of the `max-w-6xl` column from hero to footer.

---

### 2.5 Tactile Button System (`ColoredButton`)

All interactive buttons utilize the bespoke `ColoredButton` system (`src/components/ui/colored-button.tsx`) built with `class-variance-authority`:

#### Button Color Variants
1. **`blue`** (Primary Signature):
   - Classes: `text-white bg-[#1E66F5] hover:bg-[#1556E8] border border-blue-400/25 shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]`
   - Visual: Vivid royal blue with an inner ambient white reflection.
2. **`neutral`** (Secondary Bordered Pill):
   - Classes: `text-slate-800 bg-white hover:bg-slate-50 border border-slate-200/90 dark:bg-slate-900/90 dark:hover:bg-slate-800 dark:text-slate-100 dark:border-white/15`
   - Visual: Crisp tactile bordered pill with zero external shadow.
3. **`dark`**: Solid neutral-900 fill with subtle 1px border.
4. **`emerald`**: `bg-emerald-100/90 text-emerald-950 dark:bg-emerald-900/40 dark:text-emerald-200` with subtle green border.
5. **`amber`**: `bg-amber-100/90 text-amber-950 dark:bg-amber-900/40 dark:text-amber-200` with subtle amber border.

#### Tactile Press Mechanics
Every button must have:
- `active:scale-[0.97] active:translate-y-px` for physical click depression.
- Icon accompaniment: `[&_svg]:shrink-0` with `group-hover/button:translate-x-0.5` micro-translation for trailing chevron/arrow icons.
- Font: `font-sans font-semibold tracking-tight`.

---

## 3. Global Floating Navigation Capsule (`Navbar`)

### 3.1 Architectural Layout
- **Positioning**: Fixed top capsule anchored at `fixed top-4 inset-x-0 max-w-5xl mx-auto z-50 px-4 pointer-events-none`.
- **Inner Shell**: `pointer-events-auto w-full rounded-full border border-slate-200/90 dark:border-border/80 bg-white/90 dark:bg-card/90 backdrop-blur-md shadow-sm px-4 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between`.
- **Content Clearance**: All underlying pages must declare `pt-32` (or `pt-36`) so content never collides with the floating capsule.

### 3.2 Anatomy & Subcomponents
1. **Brand Emblem**:
   - 7x7 squircle (`w-7 h-7 rounded-lg bg-[#1E66F5] text-white flex items-center justify-center font-bold text-xs shadow-xs`).
   - "Kiroween" wordmark in `font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100`.
   - Trailing slash delimiter: `<span className="text-slate-300 dark:text-neutral-700 font-mono">/</span>`.
2. **Google Cloud Style Hackathon Switcher (`HackathonSwitcher`)**:
   - Trigger Button: `h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-slate-50/80 dark:bg-neutral-900/80 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5`.
   - Truncated active hackathon name (e.g. `Kiroween Grand-Final 2026`) + `ChevronsUpDown` icon.
   - Dropdown Drawer (`w-80 sm:w-96 rounded-2xl border bg-white dark:bg-neutral-950 backdrop-blur-md shadow-2xl p-3`):
     - Search bar (`h-8 rounded-lg` with `Search` icon).
     - Scrollable list with contender count chips (`100 pts max` or `X contenders`) and active checkmark.
     - Bottom inline form toggle: `+ Create new hackathon` with inline Name & Description input fields.
3. **Pill Navigation Links**:
   - Links: `Leaderboard` (`/leaderboard`), `Studio` (`/evaluate`), `Rubrics` (`/rubrics`), `Settings` (`/settings`).
   - Active Pill Styling: `bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white font-semibold shadow-2xs rounded-full px-3.5 lg:px-4 py-1.5 text-xs`.
   - Inactive Pill Styling: `text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100/70 dark:hover:bg-white/5`.
4. **Utility Cluster**:
   - `ThemeToggle`: Sun/Moon toggle with system theme detection.
   - Divider: `h-4 w-px bg-slate-200 dark:bg-border/60 mx-0.5`.
   - `UserNav`: Avatar trigger with dropdown for active judge profile and audit logs.
   - Mobile Hamburger (`md:hidden`): Animated dropdown menu expanding into a floating rounded-2xl card.

---

## 4. Homepage (`/`) Deep UI/UX Specification

The Homepage is an interactive landing experience showcasing deterministic repository verification through live interactive hardware and IDE mockups.

```
+-------------------------------------------------------------------+
|  [Floating Navbar: Brand / Hackathon Switcher / Nav / Profile]    |
+-------------------------------------------------------------------+
|                                                                   |
|  [HeroBackground: 60fps BoxCanvas Sliced Grid + Ambient Wave]     |
|                                                                   |
|  HERO SECTION:                                                    |
|    Headline: Deterministic code reviews that [earn trust]...      |
|    Subtitle: Mount repositories into an in-memory VFS...          |
|    CTA Row:  [ Launch Studio -> ]  [ Explore our work -> ]        |
|                                                                   |
|  ENGINES STRIP: [ GitHub ]  [ Inngest ]  [ Next.js ]  [ SQLite ]  |
+-------------------------------------------------------------------+
|  ------------------- DottedGuide Divider -----------------------  |
|                                                                   |
|  PROCESS SECTION (2x2 Quadrants on Stippled Canvas):              |
|  +-------------------------------+-----------------------------+  |
|  | 1. VFS Ingest Card            | 2. Rubric Deck Smartphone   |  |
|  |    (Desktop IDE Mockup,       |    (iPhone frame, Island,   |  |
|  |     3D Radar, Live Readout)   |     60-pt 3D Rubric Deck)   |  |
|  +-------------------------------+-----------------------------+  |
|  | 3. Proof Loupe Slider         | 4. Durable Pipeline Chat    |  |
|  |    (Tactile scrub slider,     |    (#daily-audit channel,   |  |
|  |     3D loupe, tick marks)     |     Inngest preview card)   |  |
|  +-------------------------------+-----------------------------+  |
+-------------------------------------------------------------------+
|  ------------------- DottedGuide Divider -----------------------  |
|                                                                   |
|  LIVE AST PROOF EXPLORER (6-Discipline Interactive Code Well)     |
|                                                                   |
|  TESTIMONIALS MASONRY (Royal Blue Hero Card with Inset Glow)      |
|                                                                   |
|  CURRENT STANDINGS (Top 3 Contender Preview Cards)                |
|                                                                   |
|  PRICING TIERS (Community $0 / Enterprise $499 / Ecosystem $999)  |
|                                                                   |
|  FAQ ACCORDION & BOTTOM CTA                                       |
+-------------------------------------------------------------------+
```

### 4.1 Atmospheric Hero & Interactive Canvas (`BoxCanvas`)
- **Container**: `absolute inset-x-0 top-0 h-[480px] sm:h-[540px] z-0 overflow-hidden pointer-events-none`.
- **Canvas Slicing**: Slices an underlying asset (`/image.png`) into a high-DPI tile grid (`cellSize: 46px`).
- **Mouse Inertia & S-Curve Decay**:
  - Global `mousemove` tracking with an 80px boundary padding.
  - Idle detection: If pointer is stable `<100ms`, target intensity is `1.0`. Between `100ms` and `650ms`, intensity eases out via cubic smoothstep `p * p * (3 - 2 * p)` to `0.0`.
  - Asymmetric lerp speed: `0.15` when accelerating, `0.08` when settling organically.
- **Magnification & Dome Falloff**:
  - Distance calculation: `dist = Math.sqrt(dx*dx + dy*dy)`.
  - Hermite smoothstep ease produces an organic spherical dome zoom up to `maxScale = 2.1`.
- **Ambient Grid Shimmer**: A gentle sine wave `Math.sin(time * 1.6 + (c * 0.28) + (r * 0.28))` generates subtle 8% opacity tile border breathing without pulsating zoom.
- **Gradient Overlay**: Soft vertical linear gradient `from-transparent via-white/70 to-white dark:via-background/70 dark:to-background` seamlessly blends the canvas into the page background.

### 4.2 Hero Content & CTAs
- **Headline**: `text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-foreground leading-[1.14] [text-wrap:balance] max-w-3xl`.
- **Accent Badge**: `<span className="bg-[#1E66F5] text-white px-2.5 py-0.5 rounded-md font-extrabold inline-block shadow-xs">earn trust</span>`.
- **Subtitle**: `mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto [text-wrap:pretty]`.
- **CTA Cluster**:
  - Primary: `<ColoredButton color="blue" size="xl">Launch Studio <ChevronRight /></ColoredButton>`.
  - Secondary: `<ColoredButton color="neutral" size="xl">Explore our work <ChevronRight /></ColoredButton>`.

### 4.3 Production Engines & Stacks Strip (`EnginesStrip`)
- **Layout**: Centered 2-line header (`text-xs sm:text-[13px] font-medium text-slate-500`) followed by 4 app-icon squircle badges in a responsive 2x2 grid or horizontal row.
- **Badges**:
  - **GitHub**: White/slate-900 tile, 1px border, subtitle "AST & repo indexing".
  - **Inngest**: Rose-to-orange gradient fill (`from-rose-50 to-orange-50/60`), Inngest coral logo (`#F5385D`), subtitle "Durable workflows".
  - **Next.js**: Pure black tile with white logo, subtitle "Edge runtime & SSR".
  - **SQLite**: Sky-to-blue gradient fill, deep navy SQLite logo (`#003B57`), subtitle "Deterministic records".

### 4.4 Process Section — 2x2 Quadrant Grid (`ProcessSection`)
Framed within `rounded-3xl border border-neutral-200/90 dark:border-neutral-800 bg-[radial-gradient(#d4d4d8_1.25px,transparent_1.25px)] dark:bg-[radial-gradient(#27272a_1.25px,transparent_1.25px)] [background-size:16px_16px]`:

#### Quadrant 1: VFS Traversal (`VfsIngestCard`)
- **OS Window Frame**: `h-[320px] rounded-2xl bg-white dark:bg-neutral-900 border shadow-xl flex flex-col`.
- **Top Window Bar**: Blue logo chip `A`, title `VFS Studio v2.2`, green latency badge `< 210ms`, right-aligned tab hints (`AST Tree`, `VFS Nodes`).
- **Sidebar**: Monospace file listing (`auth.service.ts`, `route.guard.ts`, `booking.tx.ts`, etc.) with active selection indicator `bg-blue-50 dark:bg-blue-950/50 text-[#1E66F5]`.
- **Canvas Stage**:
  - Artboard 1: Wireframe mobile skeleton mockup with card, text bars, and blue CTA button.
  - Artboard 2: Interactive 3D Hairline isometric radar (`figureName="vfs-radar"`) with glowing pulse dot and live line coordinate readout (`// auth.service.ts:54–82`).
  - Designer Cursor: Floating pointer with name tag badge (`Alex // AST Lead`).

#### Quadrant 2: Rubric Evaluation (`RubricDeckCard`)
- **Hardware Smartphone Frame**: `w-56 sm:w-60 h-[320px] sm:h-[340px] rounded-[44px] border-[5px] border-neutral-200 dark:border-neutral-700/80 shadow-2xl`.
- **Hardware Details**: Left volume rocker ridges (`-left-[9px]`), right power button (`-right-[9px]`).
- **Dynamic Island**: Black capsule with camera lens ring and green pulsing sensor dot.
- **Status Bar**: Time `9:41`, carrier `5G`, battery indicator.
- **Screen**: Dark card embedding Hairline 3D 60-point rubric deck (`figureName="rubric-deck"`), points tag `54/100 pts`, and live rubric readout footer.
- **Home Indicator**: Rounded white swipe bar at the bottom.

#### Quadrant 3: Line Proofs (`ProofLoupeCard`)
- **Stage**: Card with explanatory header and blue numbered badge `1`.
- **3D Hairline Loupe**: Isometric magnifying stage (`figureName="proof-loupe"`) with rose verified badge (`verified // jwt.ts:54–82`).
- **Tactile Scrub Slider**:
  - Full pointer-capture drag track (`cursor-ew-resize`).
  - Active fill with glowing white thumb line (`calc(${sliderVal}% - 2px)`).
  - 9 evenly spaced vertical tick marks that brighten as the thumb passes them.
  - Live micro-readout: `motion.scrub(65%)` and `spring: 120ms`.

#### Quadrant 4: Durable Orchestration (`DurablePipelineCard`)
- **Chat Window**: `#daily-audit` channel header with `Mainline` badge and green pulsing `Live` dot.
- **Conversation Thread**:
  - Alex message: *"Can we verify the dual refresh token rotation in booking-api?"*
  - Ava reply in Royal Blue bubble: *"Verified in AST. Line proof extracted at src/auth/auth.service.ts:54–82 with atomic database lock."*
  - Embedded Inngest Link Card: Semi-translucent dark card with uppercase `INNGEST.COM`, title `Preview - audit-run-8f91`, and `ExternalLink` icon.
  - Alex confirmation: *"10/10 points verified. Pushing final score to leaderboard."*
- **Chat Input**: Mock message box with diamond icon and send button.

### 4.5 Live AST Proof Explorer (`ProofExplorerSection` & `RubricExplorer`)
- **6 Discipline Tabs**:
  1. `Authentication` (Dual JWT & Refresh Token Rotation · 10 pts)
  2. `Route Protection` (Role-based Guards & Middleware · 10 pts)
  3. `Concurrency & Booking` (Atomic Database Transactions & Locks · 10 pts)
  4. `TypeScript Architecture` (Strict Types, DTOs & Validation · 10 pts)
  5. `Starter Extension` (Backwards Compatibility & Clean Abstraction · 10 pts)
  6. `UI & State Management` (Optimistic UI & Hydration Safety · 10 pts)
- **Code Well**: Split container featuring highlighted syntax lines (`resend-code-window`), line numbers, AST query signature (e.g. `AST(MethodDefinition[name="generateTokens"])`), SHA-256 digest, and scan latency (`0.24ms`).
- **AST Tree Well**: Formatted JSON representation of parsed AST nodes.

### 4.6 Standings, Pricing & FAQ
- **Current Standings (`StandingsSection`)**: 3-column contender preview cards showing rank badge (`#1 Contender`), total score (`54 / 60 pts`), `@author`, 2-line description clamp, and verified VFS match rate (`100% VFS Match` with emerald dot).
- **Pricing Section (`PricingSection`)**:
  - Community Free ($0): Bordered neutral card for student/local events.
  - Grand-Final Enterprise ($499): Royal Blue hero card with white button, unlimited contenders, and dedicated Inngest pools.
  - Ecosystem Series ($999): Multi-track foundation tier.
- **FAQ Section (`FaqSection`)**: Accordion questions explaining deterministic AST verification, Inngest orchestration, and VFS security.

---

## 5. Leaderboard Page (`/leaderboard`) Deep UI/UX Specification

The Leaderboard page is a high-density, real-time data table allowing organizers and contenders to explore scores, filter by verification status, and audit AST rubric breakdowns.

```
+-------------------------------------------------------------------------------+
|  Submissions Leaderboard                     12 of 12 submissions · 100 pts   |
|  Grand-Final track repositories ranked by deterministic AST verification      |
+-------------------------------------------------------------------------------+
|  [ Search repositories...   ] [ All (12) | Verified (10) | Flagged (2) ]     |
|                                [ ≥ 35 pts ▾ ] [ Rank ▾ ] [ + Evaluate ]      |
+-------------------------------------------------------------------------------+
|  #   REPOSITORY               RUBRIC BREAKDOWN                 SCORE   ACTION |
|  01  StellarCinema / @alex    10 / 8 / 8 / 6 / 6 / 4          42 / 60 Scorecard>|
|      Cinema ticketing engine with dual JWT auth...                            |
|  02  CinemaFlow / @elena      10 / 8 / 6 / 6 / 4 / 4          38 / 60 Scorecard>|
|  03  BoxOffice-API / @marcus  8 / 8 / 6 / 6 / 4 / 2           34 / 60 Scorecard>|
+-------------------------------------------------------------------------------+
```

### 5.1 Page Clearance & Header
- **Container**: `w-full min-h-screen max-w-5xl mx-auto px-4 sm:px-6 pt-32 pb-16 font-sans space-y-6`.
- **Title Block**:
  - `h1`: `text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground`.
  - Subtitle: Dynamic active hackathon description or default track text.
  - Monospace Metric: `text-xs font-mono text-muted-foreground tabular-nums` showing `{filteredAndSorted.length} of {evaluations.length} submissions · 100 pts max`.

### 5.2 Filter & Control Strip
Organized as a responsive control bar with Resumely-style tactile pills:

1. **Search Pill Input**:
   - `relative w-full sm:w-64`.
   - Placed with `Search` icon on left and optional `X` clear button on right.
   - Styling: `text-xs pl-8 pr-7 py-2 rounded-full bg-card/80 border border-border/70 text-foreground placeholder:text-muted-foreground/60 shadow-2xs`.
   - Filters on repository name, author, description, and rubric findings.
2. **Segmented Status Pill**:
   - Shell: `inline-flex items-center p-0.5 bg-muted/40 rounded-full border border-border/60 backdrop-blur-sm`.
   - Tabs: `All`, `Verified` (with emerald dot `size-1.5`), `Flagged` (with amber dot `size-1.5`).
   - Active Tab: `bg-background text-foreground shadow-2xs font-semibold rounded-full px-3 py-1.5 text-xs`.
   - Embedded Count Badges: `font-mono text-[10px] text-muted-foreground px-1.5 py-0.2 rounded-full bg-muted/60`.
3. **Score Threshold Dropdown Pill (`DropdownMenu`)**:
   - Button: `h-8 px-3 rounded-full text-xs font-medium border border-border/70 bg-card/80 shadow-2xs`.
   - Label: `All scores` or `≥ X pts` with count badge.
   - Active filter highlight: `border-foreground/30 bg-muted/70 ring-1 ring-foreground/10`.
   - Options: `All scores`, `Score ≥ 25`, `Score ≥ 30`, `Score ≥ 35`, `Score ≥ 40`.
   - Inline Reset: Small `X` icon inside the trigger resets score threshold to 0.
4. **Sort Dropdown Pill (`DropdownMenu`)**:
   - Trigger with `ArrowUpDown` icon: `Rank (Default)`, `Score ↓`, `Score ↑`, `Name A–Z`.
   - Displays checkmark next to active sort option.
5. **New Evaluation CTA Button**:
   - `<ColoredButton color="blue" size="sm" className="h-8 px-4 rounded-full font-semibold gap-1.5">` with `UploadCloud` icon.

### 5.3 Monospaced Data Grid (`LeaderboardTable`)
Framed inside `rounded-xl border border-border/80 bg-card/60 shadow-2xs overflow-hidden`:

- **Column 1: Rank (`w-14 text-center`)**:
  - Monospace leading zero format (`01`, `02`, `03...`).
  - Rank 1 Leader receives bold Royal Blue styling: `<span className="font-bold text-[#1E66F5]">01</span>`.
  - Other ranks render in `text-muted-foreground`.
- **Column 2: Repository & Contender (`min-w-[280px] py-3.5`)**:
  - Name link: `font-semibold text-sm text-foreground hover:text-[#1E66F5] transition-colors`.
  - Author handle: `text-xs text-muted-foreground font-mono` (`@username`).
  - Summary: Sanitized 1-line clean description (`line-clamp-1 max-w-[360px] text-xs text-muted-foreground/90`).
- **Column 3: Rubric Breakdown (`min-w-[240px] py-3.5`)**:
  - Inline slashed monospace points: `10 / 8 / 8 / 6 / 6 / 4`.
  - Perfect 10 scores render in `font-bold text-foreground`.
  - Slashes render in subdued border color: `<span className="text-border/70 ml-1">/</span>`.
  - Native browser tooltip (`title`) details each discipline's awarded vs max points.
- **Column 4: Total Score (`w-24 text-right pr-4 py-3.5`)**:
  - Monospace tabular figures: `<span className="text-sm font-bold text-foreground">{project.totalScore}</span>`.
  - Subdued denominator: `<span className="text-xs text-muted-foreground font-sans"> / 60</span>`.
- **Column 5: Action (`w-28 text-right pr-6 py-3.5`)**:
  - Quiet text link: `inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-[#1E66F5] font-medium`.
  - Icon: `ArrowRight` with `group-hover:translate-x-0.5` micro-translation on row hover.

### 5.4 Empty & Zero States
- **No Repositories Evaluated**: Friendly onboarding card with `UploadCloud` button and a 6-rubric reference guide.
- **Filters Yield Zero Results**: Centered message with `Clear active filters` text button calling `handleResetFilters()`.

---

## 6. Studio Page (`/evaluate`) & Scorecard (`/project/[id]`) Deep UI/UX Specification

The Studio is the evaluation control room where repositories are submitted, batched, mounted into the in-memory Virtual File System (VFS), and verified against the AST engine.

```
+-------------------------------------------------------------------+
|  Evaluate Engine                                                  |
|  Submit Github repos to be evaluated by the engine                |
+-------------------------------------------------------------------+
|  Repositories to evaluate                 [Import file] · [Clear] |
|  +-------------------------------------------------------------+  |
|  | https://github.com/organization/candidate-repo-1            |  |
|  | https://github.com/organization/candidate-repo-2            |  |
|  +-------------------------------------------------------------+  |
|  [Key] GitHub Personal Access Token (optional)                    |
|  [ ghp_xxxxxxxxxxxxxxxxxxxx                                  ]    |
|                                                                   |
|  2 repositories entered                    [ (>) Start evaluation ]|
+-------------------------------------------------------------------+
|  Evaluation queue (2)                 1 queued · 1 completed · Clear
|  +-------------------------------------------------------------+  |
|  | organization / candidate-repo-1              (*) Evaluating |  |
|  | Traversing AST method definitions...                    45% |  |
|  | [======================>                                  ] |  |
|  +-------------------------------------------------------------+  |
|  | organization / candidate-repo-2                (v) Done     |  |
|  |                                                 Scorecard ->|  |
|  +-------------------------------------------------------------+  |
+-------------------------------------------------------------------+
```

### 6.1 Studio Input Workspace (`/evaluate`)
- **Container**: `max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8`.
- **Header**:
  - `h1`: `Evaluate Engine` in `text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground`.
  - Subtitle: `Submit Github repos to be evaluated by the engine`.
- **Batch Repository Textarea**:
  - Monospace font `font-mono text-xs leading-relaxed`.
  - Card background with hairline: `p-3.5 rounded-xl border border-border/70 bg-card/60 text-foreground placeholder:text-muted-foreground/50 focus:ring-1 focus:ring-foreground/20`.
  - Header Utility: "Import file" shortcut supporting `.txt` and `.csv` uploads with automatic regex parsing of GitHub URLs (`https?:\/\/github\.com\/[a-zA-Z0-9_\-\.]+\/[a-zA-Z0-9_\-\.]+`), plus an inline "Clear" button.
- **GitHub PAT Field**:
  - Prefixed with `Key` icon (`size-3`).
  - Secure password field for high-concurrency API indexing (`w-full sm:max-w-md text-xs font-mono h-8 px-3 rounded-lg border bg-card/60`).
- **Action Row**:
  - Live repository counter: `font-mono text-xs text-muted-foreground tabular-nums` (e.g. `3 repositories entered`).
  - Start Action: `h-8 px-4 rounded-lg bg-[#1E66F5] hover:bg-[#1556E8] text-white text-xs font-semibold shadow-2xs active:scale-[0.98]`.
  - Loading State: Swaps `Play` icon for `Loader2 className="animate-spin"` and displays `Queueing…`.

### 6.2 Real-Time Queue & Pipeline Monitor
Polled every 1500ms against `/api/queue` with optimistic local updates:

- **Section Header**:
  - Queue count badge: `Evaluation queue ({queue.length})`.
  - Status summary chips: `X queued`, `Y completed`.
  - Action: `Clear` queue button.
- **Queue Item Cards**:
  - Shell: `rounded-xl border border-border/70 bg-card/60 divide-y divide-border/50 overflow-hidden shadow-2xs`.
  - Item Row: `p-3.5 space-y-1.5 hover:bg-muted/15 transition-colors`.
  - Owner / Repo title: `font-medium text-xs sm:text-sm text-foreground`.
  - Status Indicators:
    - `evaluating` / `fetching`: `<Loader2 className="size-2.5 animate-spin text-[#1E66F5]" /> Evaluating`.
    - `completed`: `<span className="size-1.5 rounded-full bg-emerald-500" /> Done`.
    - `pending`: `<span className="size-1.5 rounded-full bg-muted-foreground/50" /> Queued`.
    - `failed`: `<span className="size-1.5 rounded-full bg-destructive" /> Failed`.
- **Active Progress Bar**:
  - Step label & percentage: `flex items-center justify-between text-[11px] font-mono text-muted-foreground tabular-nums`.
  - Micro progress bar: `Progress value={item.progress} className="h-1 bg-muted" indicatorClassName="bg-[#1E66F5]"`.
  - Scorecard Navigation: When completed, displays `Scorecard ->` link pointing to `/project/[id]`.

---

### 6.3 Project Scorecard & Proof Inspector (`/project/[id]`)

The scorecard presents verifiable evidence for a single repository's evaluation.

```
+-------------------------------------------------------------------+
|  <- Leaderboard                     [ Copy ]  [ Export ]  [ GitHub -> ]
+-------------------------------------------------------------------+
|  #1 Contender · Evaluated Nov 10, 2026 · (v) Verified             |
|                                                                   |
|  StellarCinema                                       TOTAL SCORE  |
|  @alex                                               42 / 60 pts  |
|                                                                   |
|  Executive Summary:                                               |
|  Cinema ticketing engine implementing dual JWT authentication,     |
|  atomic SQLite booking transactions, and responsive Next.js SPA.  |
+-------------------------------------------------------------------+
|  RUBRIC EVALUATIONS (6 Tracks · 60 Points Total)                  |
|  +--------------------------------+-----------------------------+  |
|  | Authentication       10/10 pts | Route Protection   8/10 pts |  |
|  | Criteria description...        | Criteria description...     |  |
|  | AST line citation findings...  | AST line citation findings..|  |
|  +--------------------------------+-----------------------------+  |
|  | Concurrency & Tx     8/10 pts | TS Architecture    6/10 pts |  |
|  +--------------------------------+-----------------------------+  |
|  | Starter Extension    6/10 pts | UI & State Mgmt    4/10 pts |  |
|  +--------------------------------+-----------------------------+  |
+-------------------------------------------------------------------+
```

#### Utility Navigation Strip
- Left: `<- Leaderboard` text link with `ArrowLeft`.
- Right Button Group:
  1. `Copy`: Copies formatted markdown scorecard to clipboard with green checkmark confirmation (`Copied` for 2000ms).
  2. `Export`: Downloads `${project.id}-scorecard.md` as a local Markdown file.
  3. `GitHub`: Opens repository in a new tab with `ExternalLink` icon.

#### Hero Overview Card
- Container: `rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-8 space-y-6 shadow-xs`.
- Header Badges:
  - Rank: `<span className="text-[#1E66F5] font-bold">#{project.rank} Contender</span>`.
  - Timestamp: Formatted date (e.g. `Nov 10, 2026`).
  - Status Chip: `Verified` (emerald with `CheckCircle2`) or `Flagged` (amber with `AlertTriangle`).
- Total Score Display: Large tabular typography (`text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-foreground`) with `/ {maxScore} pts`.
- Executive Summary Block: Border-top delimited callout summarizing architectural findings.

#### 2-Column Rubric Breakdown Grid
- Grid: `grid grid-cols-1 md:grid-cols-2 gap-4`.
- Card Architecture (`article`):
  - Shell: `rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-2.5 shadow-xs hover:border-[#1E66F5] transition-all duration-150`.
  - Header: Rubric title (`text-sm font-bold`) + points fraction (`font-mono text-xs font-extrabold text-[#1E66F5] tabular-nums`).
  - Description: Criteria overview in `text-xs text-slate-500 dark:text-slate-400`.
  - Verified Findings: AST citations and line proof analysis separated by `border-t border-slate-100 dark:border-neutral-800`.

---

## 7. Micro-Interactions, Motion & Accessibility Specs

### 7.1 Timing Curves & Spring Physics
- Standard transition duration: `150ms` (`duration-150`).
- Ease curve: `cubic-bezier(0.2, 0, 0, 1)` for clean mechanical settling without overshoot.
- Accordion transitions: `0.2s cubic-bezier(0.2, 0, 0, 1)`.
- Canvas mouse lerp: `0.15` entry speed, `0.08` settle speed.

### 7.2 Micro-Interactions
- **Button Click**: `active:scale-[0.97] active:translate-y-px`.
- **Card Hover**: `hover:-translate-y-0.5 hover:shadow-md transition-all duration-200`.
- **Arrow Slide**: `group-hover:translate-x-0.5 transition-transform duration-150`.
- **Pulsing Status Dots**: `w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse`.

### 7.3 Accessibility & Reduced Motion
The application strictly enforces reduced-motion preferences via `@media (prefers-reduced-motion: reduce)` in `globals.css`:
```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```
All interactive controls feature visible focus outlines (`focus-visible:ring-1 focus-visible:ring-foreground/20`) and complete ARIA attributes (`aria-expanded`, `aria-haspopup`, `aria-label`).

---

## 8. Implementation Quick Reference & Component Checklist

When building or updating pages for this project, verify every item against this checklist:

- [ ] **Canvas**: Page background sits on pure `#fafafa` (light) or `#141415` (dark).
- [ ] **Clearance**: Page content has `pt-32` top clearance beneath the fixed floating navbar.
- [ ] **Rails**: Page container (`max-w-6xl` or `max-w-5xl`) is framed by `DottedGuide` guidelines.
- [ ] **Buttons**: All buttons use `ColoredButton` with `blue`, `neutral`, `emerald`, or `amber` variants and `active:scale-[0.97]` tactile press.
- [ ] **Primary Fill**: Primary CTA uses `#1E66F5` with `shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]`.
- [ ] **Borders**: All card borders are subtle 1px hairlines (`border-border/80` or `border-neutral-200/90`). No heavy dark drop shadows.
- [ ] **Typography**: Headings use `[text-wrap:balance]` with `font-extrabold tracking-tight`. Numbers in tables and metric readouts use `font-mono tabular-nums`.
- [ ] **Status Badges**: Verified states use emerald (`text-emerald-600`, `bg-emerald-500`), flagged states use amber (`text-amber-600`, `bg-amber-500`), and errors use rose (`text-destructive`).
- [ ] **Tooltips & Labels**: Every monospaced score or hash includes a readable label or native `title` tooltip.
- [ ] **Copy & Export**: Scorecards provide one-click Markdown clipboard copy with visual `Copied` feedback and file download.
