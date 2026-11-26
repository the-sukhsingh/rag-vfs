# Product Demo Video Skill File: "Editorial Tactile SaaS" Style

This document is a complete design, motion, and narrative specification based on the **Stickytray** launch video. Use this as a reusable blueprint (or as a skill file for video tools like Remotion, After Effects, Jitter, or Screen Studio) to recreate this exact high-polish, indie-app aesthetic for any software product.

---

## 1. Core Aesthetic & Philosophy

* **Vibe:** Warm, airy, tactile, and Apple-native. It feels like an editorial magazine meets a modern macOS utility.
* **Key Principle — Abstract the Noise, Highlight the Signal:** Background apps (email, spreadsheets, docs, analytics) are **skeletonized**—real text is replaced with soft gray bars and simplified charts. Only your product's UI has crisp text, color, and high contrast. This prevents viewer fatigue and forces instant focus.
* **Pacing:** Fast, rhythmic, and zero-fluff. Total runtime is **~30 seconds**, with a new visual beat every **2.5 to 4 seconds**.

---

## 2. Color Palette & Surface System

Avoid harsh `#000000` blacks and sterile `#FFFFFF` backgrounds. Everything sits on a warm, softly lit canvas.

### Canvas & Ambient Lighting
* **Base Background:** Warm off-white / cream (`#FAF8F4` or `#F8F7F2`).
* **Ambient Corner Gradients:** Place two massive, ultra-low-opacity radial blurs in opposite corners of the canvas to give subtle warmth and depth:
  * **Top-Left:** Soft warm peach/gold (`rgba(255, 224, 178, 0.25)` blurred heavily).
  * **Bottom-Right:** Soft cool periwinkle/lavender (`rgba(197, 212, 255, 0.25)` blurred heavily).

### Typography Colors
* **Primary Headline / Logo:** Deep Charcoal (`#1A1A1A` or `#1D1D1F`).
* **Secondary / Contrast Headline Text:** Muted Warm Gray (`#8E8E93` or `#9A9A9E`).
* **UI Skeleton Placeholders:** Light Neutral Gray (`#E5E5E5` and `#F0F0F0`).

### UI & Accent Colors
* **Mockup Window Surfaces:** Pure White (`#FFFFFF`) with a hairline border (`1px solid rgba(0, 0, 0, 0.06)`).
* **Window Controls:** Classic macOS traffic lights (`#FF5F56`, `#FFBD2E`, `#27C93F`).
* **Product Accents (Pastel Palette):** Use soft, desaturated pastels with a slightly darker top bar/header for tactile separation:
  * *Butter Yellow:* `#FDF2A4` (Header: `#F5E582`)
  * *Mint Green:* `#D7F5C7` (Header: `#C2EAB0`)
  * *Sky Blue:* `#D5E9FD` (Header: `#BBD9FA`)
  * *Blush Pink:* `#FFD6E7` (Header: `#F7BFD6`)
* **CTA Button:** Solid Deep Charcoal (`#1A1A1A`) pill with Pure White (`#FFFFFF`) text.

---

## 3. Typography System

The signature look of this video comes from pairing a **high-contrast editorial serif** for storytelling with a **clean grotesque sans-serif** for UI and branding.

| Role | Font Style | Recommended Fonts | Styling Details |
| :--- | :--- | :--- | :--- |
| **Narrative Headlines** | Condensed Editorial Serif | *Instrument Serif*, *Newsreader*, *Playfair Display* | Regular weight, tight letter-spacing (`-0.02em`), centered at top of frame. |
| **Brand / Logo** | Bold Geometric Sans | *Inter Bold*, *SF Pro Display Bold*, *Plus Jakarta Sans* | Heavy weight (`700`), tight tracking (`-0.03em`). |
| **UI & Mockups** | System Sans-Serif | *SF Pro Text*, *Inter* | Regular/Medium (`400`/`500`), crisp legibility. |
| **Outro Subtext** | Clean Sans-Serif | *Inter*, *SF Pro Text* | Small size, muted gray (`#6E6E73`), separated by middots (`·`). |

### The "Two-Tone Headline" Technique
To keep headlines punchy without changing font sizes, split sentences into two color values:
* **First Clause (Primary):** `#1A1A1A`
* **Second Clause (Qualifier/Twist):** `#8E8E93`
* *Examples:*
  * `On top of every app.` (Dark) `Even full screen.` (Gray)
  * `Hidden from screen sharing` (Dark) `in most apps.` (Gray)
  * `Put your notes` (Dark) `where you can see them.` (Gray)

---

## 4. Layout, Framing & Depth

### Composition Rules
* **Generous Margins:** Keep at least 10–15% breathing room around the edges of the 16:9 canvas.
* **Top-Centered Captions:** Narrative headlines always occupy the top ~15% of the frame, leaving the center and lower thirds for the UI showcase.
* **Slight Organic Tilt:** Floating elements (like the intro note or the 4 corner elements in the outro) are rotated slightly (`-3deg` to `+3deg`) to feel physical and playful rather than rigidly corporate.
* **The Outro Frame:** Position 4 product cards/screenshots peeking in at slight angles from the 4 corners of the screen, framing a clean central stack: `[App Icon] -> [Logo] -> [Tagline] -> [CTA Pill] -> [Meta Info]`.

### Shadows & Elevation
Never use harsh, dark drop shadows. Use **multi-layered ambient shadows**:
* **Background Windows (Low Elevation):**
  `box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.03);`
* **Foreground Product UI (High Elevation):**
  `box-shadow: 0 20px 50px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.06);`
* **Tactile Keycaps:** Soft outer shadow + subtle bottom 3D bevel (`border-bottom: 3px solid #E2E2E2`) so they look pressable.

---

## 5. Animation & Motion Language

### Easing & Physics
* **No Linear Motion:** Every movement uses snappy spring physics or an exponential ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`).
* **Micro-Overshoot:** Pop-in elements (icons, notes, keycaps) scale from `0.9` to `1.02` and settle at `1.0`.

### Signature Motion Patterns
1. **Masked Text Reveals:** Headlines and logos slide upward (`translateY(100%) -> 0`) out of an invisible clipping mask, often word-by-word with a `40ms` stagger and subtle opacity/blur fade.
2. **Staggered Clutter Pile-Up (Hook):** Windows enter from alternating edges (left, right, bottom) every `200ms` to visually create a sense of overwhelm, burying the hero element underneath.
3. **Purposeful Camera Zooms:** When demonstrating typing or a small UI detail, smoothly zoom the entire viewport (`scale(1.0) -> scale(1.25)`) toward the active element, hold for the action, then smoothly pull back out.
4. **Tactile Keycap Presses:** When showing a shortcut, pop up oversized, clean white keycaps at the bottom-center of the screen. Animate them depressing (`translateY(3px) scale(0.96)`) right before the UI reacts.
5. **Rapid Context Switching:** Keep your product UI 100% stationary in the foreground while rapidly swapping the background app every `1.0s` (e.g., Docs → Analytics → Presentation) using quick crossfades/slides.
6. **Split-Screen Comparison:** Smoothly scale the main desktop down to `45%` width and slide it left (labeled `What you see`), while sliding a synchronized second screen in on the right (labeled `● What they see`).
7. **Speed-Blur Toggle:** When hiding/showing elements via a shortcut, apply a brief vertical motion blur (`100ms`) and scale-down fade so it feels instantaneous and snappy.

---

## 6. Video Narrative Structure (30-Second Blueprint)

Adapt this 8-beat structure to your own project:

| Timestamp | Section | Visual Action | Copy / Voiceover Formula |
| :--- | :--- | :--- | :--- |
| **0:00–0:03** | **1. The Hook (Pain)** | Hero item gets buried by 3–4 staggered skeleton windows. | *"Your [thing] keeps getting [pain point]."* |
| **0:03–0:06** | **2. The Reveal** | Clutter vanishes. App icon pops in, logo slides out of mask, 1-line subtitle appears. | *"Meet [Product]. [One-sentence value prop]."* |
| **0:07–0:11** | **3. Core Action** | Desktop view. Keycaps press → new item spawns → camera zooms in → live typing. | *"Press a shortcut, and [core action] happens right where you're working."* |
| **0:11–0:15** | **4. Context / Power** | Product stays locked on top while 3 different background apps swap behind it. | *"It works across [context A], [context B], even [edge case]."* |
| **0:15–0:19** | **5. Killer Feature** | Cursor clicks a trigger → screen splits into "Before/After" or "You/Them" comparison. | *"[Trigger action], and [magical differentiator]."* |
| **0:20–0:23** | **6. Control / Polish** | Keycaps press → elements vanish with motion blur → press again → they snap back. | *"One keystroke [controls it] and [brings it back]."* |
| **0:23–0:26** | **7. Integration** | Background blurs/fades. Two cards sit side-by-side; clicking checkboxes on one updates the other live. | *"[Feature] syncs with [ecosystem app] both ways."* |
| **0:27–0:30** | **8. Outro & CTA** | 4 tilted cards frame the edges. Center stack: Icon, Logo, Tagline, Black Pill URL, Pricing/OS info. | *"[Product]. [Pricing hook / final CTA]."* |

---

## 7. Audio & Sound Design

* **Music:** Upbeat, clean, rhythmic indie-electronic or modern corporate-pop track (110–120 BPM) with a crisp percussive beat. Avoid heavy vocals or aggressive drops.
* **Voiceover:** Warm, conversational, human-paced. Keep sentences under 10 words so there is breathing room between beats.
* **Sound Effects (SFX) — Crucial for Tactility:**
  * Soft, muted **whooshes** on window entrances and screen splits.
  * Crisp **mechanical key clicks** synced to the on-screen keycaps.
  * Subtle **pop / tick** sounds when checkboxes are clicked or the app icon reveals.
  * Soft **keyboard typing** foley during live text entry.

---

## 8. Implementation Checklist for Your Project

- [ ] **Canvas:** Set up a `1920x1080` (60fps) composition with a `#FAF8F4` background and subtle corner radial gradients.
- [ ] **Skeletonize:** Build 2–3 simplified, low-contrast mockup windows representing the apps your users work in.
- [ ] **Typography:** Load a condensed serif (*Instrument Serif*) for headlines and a clean sans (*Inter*) for UI.
- [ ] **Script:** Write 7–8 ultra-short sentences (max 65–75 words total for a 30s video).
- [ ] **Micro-Interactions:** Add cursor movement, keycap presses, and at least one "zoom-in" moment to break up static framing.
- [ ] **Sound Pass:** Layer subtle UI pops and whooshes underneath your voiceover and music bed.