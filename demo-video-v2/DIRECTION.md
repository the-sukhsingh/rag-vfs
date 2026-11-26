# Direction: "Every answer, with a receipt"

Film: product demo for RAG-VFS Core, Docket and Quorum. English only, 1920x1080, 30 fps, about 2:25 (limit: under 3 minutes). Platform: hackathon submission page.
Narration: Sarvam `bulbul:v4-flash`, speaker `kalpit_en_edtech` (the Kalpit voice, a clear male explainer voice), pace 1.0. Captions are burned in. Timings come from the generated narration (`assets/vo/manifest.json`), and `make-plan.mjs` lays shots and sound cues out from them.

## 1. What changed from the first cut
| First cut | Problem | This film |
|---|---|---|
| Voiceover and badges said "port 3001 / port 3002" | Local dev detail, meaningless to a viewer | No ports anywhere. Recordings also rewrite `localhost:3002` in page text to `docket.example` and mask other people's email addresses |
| "256-dimensional vectors", "Two-Pass Verification Harness" | Jargon with no picture | One plain idea: the answer comes with a receipt that names the file and the lines |
| Full-page scroll recordings at small text | UI text under 12 px | Recorded at 1.5x page zoom, framed in a window, camera pushes in |
| Only two app screens per product | Most features never shown | Every organizer-facing feature of both apps gets its own shot (see section 7) |
| No account of how it was built | Judges ask how Kiro was used | A dedicated "Built with Kiro" chapter before the outro, matching `KIRO_USAGE.md` |
| Arena stayed on "Loading the bracket" | The first request to a dev route can take a minute, and the board hid the wait | Routes are warmed before recording, and the board now says when it can't reach the bracket |

## 2. Product feel
- Who: support teams (Docket), hackathon organizers and participants (Quorum). They want to trust an AI's answer.
- Feel: friendly, quick, a little cheeky. The engine is serious; the film is not.
- Design language: Docket (`embeddable-chatbot`) warm off-white, orange `#d95a2b`, serif display type. Quorum (`hackathon-reviewer`) white, blue `#2f6bff`.
- Motifs from the product: the **receipt** (answer + source file + line range + Verified), the **highlighted line range** (`acme-support-policy.md:3-5`), the **Verified** pill, the five **judges** (Product, Engineering, Investor, Design, Innovation).

## 3. Direction
Receipt Pop: cream, peach, sky and sun yellow; ink outlines and hard offset shadows; soft high-contrast serif headlines with a rounded sans for text; product in a sticker window with push-in camera moves; iris-wipe transitions that grow from the side the next product lives on; marimba, plucks and a light kit at 120 BPM.
Rejected: "Terminal Night" (dark, mono, calm) and "Paper Editorial" (thin rules, slow). The audience watches many entries; bright and quick reads as confident, and the receipt is one image that explains the product without jargon.

## 4. Signature devices
1. **Receipt that gets stamped** in the hook, the engine explainer and as stickers on product shots.
2. **Wrong answer drops away.** A confident "90 days" falls out and the real "30 days" receipt takes its place. The "90 days" answer is an illustration, not a model's output.
3. **Highlighter sweep over the real policy text.** The engine shot uses the actual lines of the demo document.
4. **Real recordings.** Every product shot is a screen recording of the running apps, with real typing, clicks and answers. Stickers point at what to look at.
5. **Iris wipes** between shots, with a whoosh.
6. **Built-with-Kiro cards** that appear in step with the narration: real commit subjects in a terminal card, the steering rule, the hook, skills and agent, specs, property tests. Items added late are tagged "added in final polish".

## 5. Frame design system
- 1920x1080, 30 fps. Captions at y 930-1046. Product window 1500x840 at (210, 78). Important content stays above y 930.
- Type: headlines Fraunces 800 (70-210 px), text Plus Jakarta Sans 500-800, code JetBrains Mono. Captions 35 px.
- Product UI scale: recorded at 1.5x, window at 0.78, camera 1.0-1.45x. Body text on screen is about 20 px or more when the camera is pushed in.
- Motion: back-out bounce for entrances (0.45-0.8 s), power3 for wipes (0.75 s), `steps()` for typed code. Not used: fade-only slides, rainbow gradients.
- Palette: cream `#fff6e6`, ink `#1b1712`, orange `#e8561f`, blue `#2f6bff`, sun `#ffc83d`, mint `#2cc08c`, peach `#ffe0cb`, sky `#d9e6ff`, lilac `#ece3ff`, pink `#ff8fb1`.

## 6. Shot table
| # | Shot | Hero | Picture and action | Narration | Sound |
|---|---|---|---|---|---|
| 1 | hook | Wrong answer, then receipt | "Totally confident." chat; the "90 days" answer gets a "?" and falls; the receipt is stamped | "Ask an AI a question... every answer came with a receipt?" | pops, success at the stamp |
| 2 | engine | Policy text with highlighter | Question, `ls / grep / cat` pills, file card, marker on lines 3-5, receipt + stamp | "So we built an engine that reads your files like a developer..." | clicks, sweep, success |
| 3 | d_home | Docket landing page | Push in on the headline, scroll to the mock-up | "Meet Docket..." | whoosh, pop |
| 4 | d_docs | Groups and documents | Group page with the document list, queries and accuracy | "Add your help docs, group them by product..." | pop |
| 5 | d_chat1 | Verified answer | Typed refund question, Verified badge with `acme-support-policy.md:3-5` | "Ask about refunds... Verified, with the exact lines..." | success |
| 6 | d_chat2 | Honest refusal | Free-trial question, "no official policy covers that", contact support | "Ask about something your docs never mention..." | pop |
| 7 | d_dash | Dashboard | Queries, spend, verified answers | "Every question is logged..." (first half) | pop |
| 8 | d_logs | Conversation logs | Chats table: prompt, channel, time, duration, tokens, cost | (second half) | pop |
| 9 | d_embed | One line | The script tag types in, a chat button appears on a mock site | "Create a key, paste one line..." | typing, pop, success |
| 10 | q_title | Quorum + five judges | Logo, five judge avatars pop in | "Now, the same engine, judging hackathons. Meet Quorum." | pops |
| 11 | q_create | New hackathon form | Name and one-line brief | "Organizers create a hackathon, invite co-organizers, and share one link." | pop |
| 12 | q_settings | Settings and organizers | Details, status, copy participant link, organizers list | (same cue) | pop |
| 13 | q_judging | Judges and weights | Five judges with equal weight, arena result split 70/30 | "They choose the judges, what each one looks at..." | pop |
| 14 | q_people | Participants | Filter by pending, approved, declined; approve or remove | "Participants ask to join, and organizers approve them with a click." | pop |
| 15 | q_subs | Submissions | Projects with status and score, re-run a review | "Each submitted repo is reviewed step by step..." | pop |
| 16 | q_score | Scorecard | Points by judge, where points were lost, plain-words summary | "Every score comes with reasons..." | pop |
| 17 | q_arena | The Arena | Leaderboard, bracket, the final with judge and vote split | "Then the Arena: a knockout bracket..." | pop |
| 18 | q_board | Leaderboard | Ranking with champion | "Winners land on a live leaderboard." | pop |
| 19 | kiro | Built with Kiro | Six cards pop in step with the narration | "We built all of this with Kiro, mostly in the command line..." | typing, pops, success |
| 20 | outro | Two cards | "One engine. Two products." Docket and Quorum cards, "Answers you can check." | "One engine. Two products. Answers you can check. RAG-VFS Core. Docket. Quorum." | pops, ding-dong |

## 7. Feature coverage
Docket: landing page, document groups and uploads, verified answers with line citations, honest refusal, usage dashboard (queries, spend, verified rate), conversation logs, keys and the one-line embed.
Quorum (organizer side): create a hackathon, settings and co-organizers, judges and weights, arena result split, participant approvals, submissions and re-runs, scorecards with reasons, the Arena bracket, the leaderboard.
Left out on purpose, at your request: billing and top-ups, pricing, login and the docs pages.

## 8. Facts used on screen
All numbers and text come from the running apps or the repo: the refund policy (`embeddable-chatbot/demo-video/capture/acme-support-policy.md`), the Verified and "No sources found" answers, dashboard figures, the five judge names, and the Plann 74 / Resumely 70.2 scores (demo data in Quorum). The commit subjects on the Kiro card are real (`git log`). Participant emails are masked in the recordings.
