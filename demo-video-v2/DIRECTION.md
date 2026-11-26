# Direction: "Every answer, with a receipt"

Film: product demo for RAG-VFS Core, Docket and Quorum. English only, 1920x1080, 30 fps, 97 s (limit: under 3 min). Platform: hackathon submission page.
Narration: Sarvam `bulbul:v4-flash`, speaker `shubh_en_narration` (the voice used in the first cut). Captions are burned in.

## 1. Reference teardown
None supplied. The first cut (`demo-video/`) was reviewed instead. What went wrong and what replaces it:

| First cut | Problem | This film |
|---|---|---|
| Voiceover and badges said "port 3001 / port 3002" | Local dev detail, meaningless to a viewer | No ports anywhere, including on-screen. Recordings also rewrite `localhost:3002` in the page text to `docket.example` |
| "256-dimensional vectors", "Two-Pass Verification Harness", "micro VFS tools" | Jargon read aloud, no picture to carry it | One plain idea: the answer comes with a receipt that names the file and the lines |
| Full-page scroll recordings at small text | UI text under 12 px in the final frame | Recorded at 1.5x page zoom, framed in a window, camera pushes in so body text is 20 px or more |
| Flat, dark, slide-like | No personality | Warm, bright, bouncy, sticker style |

## 2. Product feel
- Who: support teams (Docket) and hackathon organizers and participants (Quorum). They want to trust an AI's answer, not admire it.
- Feel: friendly, quick, a little cheeky. The engine is serious; the film is not.
- Design language source: Docket (`embeddable-chatbot`): warm off-white, orange `#d95a2b`, serif display type. Quorum (`hackathon-reviewer`): white, blue `#2f6bff`.
- Motif candidates from the product itself: the **receipt** (answer + source file + line range + Verified), the **highlighted line range** (`acme-support-policy.md:3-5`), the **Verified** pill, the five **judges** (Product, Engineering, Investor, Design, Innovation).

## 3. Three directions
| | Base and light | Type voice | Motif | Camera | Rhythm | Music |
|---|---|---|---|---|---|---|
| A. Receipt Pop (chosen) | Cream, peach, sky, sun yellow; ink outlines and hard offset shadows | Soft high-contrast serif headlines, rounded sans body | Receipt, highlighted lines, stamps | Product in a sticker window, push-ins, iris wipes | Bouncy, 120 BPM | Marimba, plucks, light kit |
| B. Terminal Night | Near-black, green glow | Mono | `ls / grep / cat` output | Full-screen terminal | Calm | Pads |
| C. Paper Editorial | Off-white, thin rules | Light serif | Footnotes and citations | Flat layout, crossfades | Slow | Piano |

## 4. Choice and signature devices
Choice: A. The audience is judges and developers watching many entries; bright and quick reads as confident, and the receipt idea is one image that explains the whole product without jargon.

Devices (each follows from something the product has):
1. **Receipt that gets stamped.** Docket and Quorum both end in a checkable answer with a source and line range. The receipt card with a bouncing "Verified" stamp and confetti is that moment. Used in the hook, the engine explainer, and echoed as stickers on product shots.
2. **Wrong answer drops away.** The hook shows a confident wrong answer ("90 days") falling out of frame, replaced by the receipt ("30 days", from `acme-support-policy.md`, lines 3-5). It shows the problem and the fix in two seconds.
3. **Highlighter sweep over the real policy text.** The engine shot uses the actual lines of the demo document, so what the viewer sees is what the product cites.
4. **Real recordings, not mock-ups.** Every product shot is a screen recording of the running apps, with the cursor, typing and real answers. Stickers point at what to look at.
5. **Iris wipe transitions** that grow from the side the next product lives on (Docket from the right, Quorum from the left).

Difference from earlier work in this workspace: the first cut used a dark deck with dense text slides, one transition type, and a TTS-only soundtrack. This film uses a bright sticker style, narration with captions, original music, and sound effects on the actions.

## 5. Frame design system
- 1920x1080, 30 fps. Captions sit at the bottom (y 930-1046); product window 1500x840 at (210, 78). Important content stays above y 930.
- Type: headlines Fraunces 800 (92-210 px), body Plus Jakarta Sans 500-800 (24-46 px), code JetBrains Mono. Captions 35 px.
- Product UI scale: recorded at 1.5x page zoom, window at 0.78, camera 1.2-1.45x. Body text in the final frame is at least about 20 px.
- Motion: back-out bounce for entrances (0.45-0.8 s), power3 for wipes (0.75 s), steps() for typed code. Not used: fades-only slides, rainbow gradients, parallax noise.
- Palette: cream `#fff6e6`, ink `#1b1712`, orange `#e8561f`, blue `#2f6bff`, sun `#ffc83d`, mint `#2cc08c`, peach `#ffe0cb`, sky `#d9e6ff`, pink `#ff8fb1`.

## 6. Shot table
| # | Time | Shot | Hero | Picture and action | Copy (narration = captions) | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0-11.4 | hook | Wrong answer, then receipt | "Totally confident." + chat bubbles; the "90 days" answer gets a "?" and falls; headline becomes "Every answer, with a receipt."; receipt pops, stamp, confetti | "Ask an AI a question, and it answers with total confidence. But is it actually right? Wouldn't it be nice if every answer came with a receipt?" | pop x4, success at the stamp |
| 2 | 11.4-22.0 | engine | Policy text with highlighter | Question bubble, `ls / grep / cat` pills, file card with lines 1-6, marker lands on lines 3-5, receipt + stamp | "So we built an engine that reads your files the way a developer does. It opens the file, finds the exact line, and checks the quote before it speaks." | click x3, sweep, pop, success |
| 3 | 22.0-30.6 | d_home | Docket landing page | Recording; push in on headline, scroll to the product mock-up; "Docket" sticker | "Meet Docket. Drop in your help docs, and your customers get a support chatbot that shows its work." | whoosh, pop |
| 4 | 30.6-38.4 | d_chat1 | Verified answer | Recording: question typed, answer with Verified and `acme-support-policy.md:3-5`; Verified sticker + confetti | "Ask about refunds, and the answer comes back with a Verified badge, pointing to the exact lines in your policy." | whoosh, success |
| 5 | 38.4-47.2 | d_chat2 | Honest refusal | Recording: free-trial question, "no official policy covers that", contact support; "No guessing" sticker | "Ask about something your docs never mention, like a free trial? Docket doesn't guess. It says so, and points to a real person." | whoosh, pop |
| 6 | 47.2-52.4 | d_dash | Dashboard | Recording: overview (queries, spend, verified answers), then the document list with accuracy | "Your team gets a live dashboard for questions, spend, and verified answers." | whoosh, pop |
| 7 | 52.4-57.4 | d_embed | One line | "One line." sticker, script tag types in, mini site gets a chat button and greeting | "And adding the chatbot to your site takes one line of code." | typing, pop, success |
| 8 | 57.4-62.4 | q_title | Quorum + five judges | Logo and name, five judge avatars pop in one by one | "Now, the same engine, judging hackathons. Meet Quorum." | whoosh, pop x5 |
| 9 | 62.4-72.6 | q_hacks | Hackathon list and detail | Recording: list, open "Hack for weeks", leaderboard; "5 AI judges" sticker | "Organizers set the rules. Participants submit a GitHub repo. Then five AI judges read the real code, and score it." | whoosh, pop |
| 10 | 72.6-79.3 | q_score | Scorecard | Recording: points by judge, where points were lost, plain-words explanation; "Reasons included" sticker | "Every score comes with reasons. You can see exactly where points were lost, and why." | whoosh, pop |
| 11 | 79.3-85.6 | q_board | Leaderboard | Recording: ranking and arena section; "Fair & live" sticker | "Scores roll up into a live leaderboard, so everyone sees a fair result." | whoosh, pop |
| 12 | 85.6-97.0 | outro | Two cards | "One engine. Two products." Docket and Quorum cards pop, "Answers you can check.", "Powered by RAG-VFS Core", confetti | "One engine. Two products. Answers you can check. RAG-VFS Core. Docket. Quorum." | whoosh, pop x2, ding-dong |

## 7. Facts used on screen
All numbers and text come from the running apps or the repo: refund policy text (`embeddable-chatbot/demo-video/capture/acme-support-policy.md`), the Verified/"No sources found" answers, dashboard figures, the five judge names and the Plann 74 / Resumely 70.2 scores (seeded demo data in Quorum). The wrong "90 days" answer in the hook is an illustration of the problem and is not attributed to any model.
