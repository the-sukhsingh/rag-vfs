// Generates plan.json from one timing table. Narration is laid out back to back from the TTS durations,
// shots follow the narration, and sound cues are placed against cue times, so nothing can drift apart.
import fs from 'node:fs';
import {CUES} from './script.mjs';

const vo = JSON.parse(fs.readFileSync('assets/vo/manifest.json', 'utf8'));
const GAP = 0.5, LEAD = 0.6, TAIL = 3.4;
const EXTRA = {c04: 2.2, c05: 0.8, c17: 1.6}; // silence after a cue so a short line still gets time on screen
export const VO_START = {};
let t = LEAD;
for (const c of CUES) { VO_START[c.id] = +t.toFixed(3); t += vo[c.id] + GAP + (EXTRA[c.id] || 0); }
const S = id => VO_START[id], E = id => VO_START[id] + vo[id];

// Sound landmarks measured with scripts/sfx_landmarks.py (seconds into the file).
const SFX = {
  whoosh: {file: 'assets/sfx/whoosh.wav', off: 0.202, gain: 1.6},
  pop: {file: 'assets/sfx/pop.wav', off: 0.001, gain: 1.4},
  click: {file: 'assets/sfx/click.wav', off: 0.001, gain: 1.4},
  success: {file: 'assets/sfx/success.wav', off: 0.003, gain: 1.1},
  sweep: {file: 'assets/sfx/sweep.wav', off: 0.135, gain: 1.4},
  typing: {file: 'assets/sfx/typing.wav', off: 0.001, gain: 3.0},
  dingdong: {file: 'assets/sfx/ding-dong.wav', off: 0.002, gain: 0.9, kind: 'ding-dong'},
};
// 'c02+3.2' = 3.2 s after cue c02 starts, 'c02e-0.5' = 0.5 s before it ends, a number = seconds into the shot
const when = (spec, shotStart) => {
  if (typeof spec === 'number') return shotStart + spec;
  const m = /^(c\d+)(e?)([+-][\d.]+)$/.exec(spec);
  if (!m) throw new Error('bad time ' + spec);
  return (m[2] ? E(m[1]) : S(m[1])) + parseFloat(m[3]);
};
const R = 'repo:';
// {id, say:[cues], until:cue (end of shot = end of that cue + half gap) | len:seconds | tail}
const SHOTS = [
  {id: 'hook', type: 'title', title: 'Every answer, with a receipt', say: ['c01', 'c02'], until: 'c02',
   actions: [['user-bubble', 0.9, 'pop'], ['ai-bubble', 2.0, 'pop'], ['doubt', 'c02+0.5', 'pop'], ['receipt', 'c02e-1.7', 'pop'], ['hook-stamp', 'c02e-0.9', 'success']]},
  {id: 'engine', type: 'explainer', title: 'The engine opens the file and checks the line', say: ['c03'], until: 'c03', claim: true,
   source: [R + 'rag-vfs-core/src/verification.ts', R + 'rag-vfs-core/src/agent-tools.ts'],
   actions: [['engine-question', 'c03+0.2', 'pop'], ['tool-ls', 'c03+1.9', 'click'], ['tool-grep', 'c03+2.9', 'click'], ['tool-cat', 'c03+3.9', 'click'], ['engine-highlight', 'c03+5.6', 'sweep'], ['engine-receipt', 'c03e-2.2', 'pop'], ['engine-stamp', 'c03e-1.3', 'success']]},
  {id: 'd_home', type: 'product', title: 'Docket', say: ['c04'], until: 'c04', claim: true, source: [R + 'embeddable-chatbot/src/routes/index.tsx'],
   actions: [['d-home-tag', 'c04+0.5', 'pop']]},
  {id: 'd_docs', type: 'product', title: 'Documents and groups', say: ['c05'], until: 'c05', claim: true, source: [R + 'embeddable-chatbot/src/routes/knowledge.tsx'],
   actions: [['d-docs-tag', 'c05+1.2', 'pop']]},
  {id: 'd_chat1', type: 'product', title: 'Verified answer', say: ['c06'], until: 'c06', claim: true, source: [R + 'embeddable-chatbot/src/lib/storage/convex-adapter.ts'],
   actions: [['d-verified', 'c06+4.3', 'success']]},
  {id: 'd_chat2', type: 'product', title: 'Honest refusal', say: ['c07'], until: 'c07', claim: true, source: [R + 'embeddable-chatbot/src/lib/storage/convex-adapter.ts'],
   actions: [['d-honest', 'c07+2.6', 'pop']]},
  {id: 'd_dash', type: 'product', title: 'Live dashboard', say: ['c08'], len: 4.3, claim: true, source: [R + 'embeddable-chatbot/src/routes/knowledge.tsx'],
   actions: [['d-dash-tag', 1.6, 'pop']]},
  {id: 'd_logs', type: 'product', title: 'Conversation logs', say: ['c08'], until: 'c08', claim: true, source: [R + 'embeddable-chatbot/src/routes/knowledge.tsx'],
   actions: [['d-logs-tag', 1.2, 'pop']]},
  {id: 'd_embed', type: 'explainer', title: 'One line of code', say: ['c09'], until: 'c09', claim: true, source: [R + 'embeddable-chatbot/public/docket-sdk.js'],
   actions: [['embed-type', 0.5, 'typing'], ['embed-widget', 'c09+2.4', 'pop'], ['embed-tag', 'c09+3.0', 'success']]},
  {id: 'q_title', type: 'title', title: 'Meet Quorum', say: ['c10'], until: 'c10',
   actions: [['q-judge-1', 'c10+0.5', 'pop'], ['q-judge-2', 'c10+0.75', 'pop'], ['q-judge-3', 'c10+1.0', 'pop'], ['q-judge-4', 'c10+1.25', 'pop'], ['q-judge-5', 'c10+1.5', 'pop']]},
  {id: 'q_create', type: 'product', title: 'Create a hackathon', say: ['c11'], len: 3.0, claim: true, source: [R + 'hackathon-reviewer/src/components/open-innovation/create-hackathon-form.tsx'],
   actions: [['q-create-tag', 1.6, 'pop']]},
  {id: 'q_settings', type: 'product', title: 'Settings and organizers', say: ['c11'], until: 'c11', claim: true, source: [R + 'hackathon-reviewer/src/components/open-innovation/organizer-console.tsx'],
   actions: [['q-settings-tag', 1.4, 'pop']]},
  {id: 'q_judging', type: 'product', title: 'Judges and weights', say: ['c12'], until: 'c12', claim: true, source: [R + 'hackathon-reviewer/src/components/open-innovation/judges-settings.tsx'],
   actions: [['q-judging-tag', 'c12+2.4', 'pop']]},
  {id: 'q_people', type: 'product', title: 'Participants', say: ['c13'], until: 'c13', claim: true, source: [R + 'hackathon-reviewer/src/components/open-innovation/join-requests.tsx'],
   actions: [['q-people-tag', 'c13+1.8', 'pop']]},
  {id: 'q_subs', type: 'product', title: 'Submissions and reviews', say: ['c14'], until: 'c14', claim: true, source: [R + 'hackathon-reviewer/src/components/open-innovation/submissions-board.tsx'],
   actions: [['q-subs-tag', 'c14+2.2', 'pop']]},
  {id: 'q_score', type: 'product', title: 'Scorecard with reasons', say: ['c15'], until: 'c15', claim: true, source: [R + 'hackathon-reviewer/src/app/submissions/[id]/page.tsx'],
   actions: [['q-score-tag', 'c15+1.5', 'pop']]},
  {id: 'q_arena', type: 'product', title: 'The Arena', say: ['c16'], until: 'c16', claim: true, source: [R + 'hackathon-reviewer/src/components/open-innovation/arena-board.tsx'],
   actions: [['q-arena-tag', 'c16+1.6', 'pop']]},
  {id: 'q_board', type: 'product', title: 'Live leaderboard', say: ['c17'], until: 'c17', claim: true, source: [R + 'hackathon-reviewer/src/app/hackathons/[id]/page.tsx'],
   actions: [['q-board-tag', 'c17+0.6', 'pop']]},
  {id: 'kiro', type: 'explainer', title: 'Built with Kiro', say: ['c18', 'c19', 'c20', 'c21'], until: 'c21', claim: true, source: ['file:../KIRO_USAGE.md'],
   actions: [['kiro-title', 'c18+0.3', 'pop'], ['kiro-terminal', 'c18+1.2', 'typing'], ['kiro-steer', 'c19+0.4', 'pop'], ['kiro-hook', 'c19+3.0', 'pop'], ['kiro-skills', 'c20+0.4', 'pop'], ['kiro-agent', 'c20+2.6', 'pop'], ['kiro-specs', 'c21+0.4', 'pop'], ['kiro-tests', 'c21+4.2', 'pop'], ['kiro-proof', 'c21e-1.5', 'success']]},
  {id: 'outro', type: 'end', title: 'Answers you can check', say: ['c22', 'c23'], tail: TAIL,
   actions: [['outro-docket', 'c22+0.7', 'pop'], ['outro-quorum', 'c22+1.4', 'pop'], ['outro-end', 'c23+0.3', 'dingdong']]},
];

let cursor = 0;
for (const s of SHOTS) {
  s.start = +cursor.toFixed(3);
  s.end = +(s.len ? s.start + s.len : s.tail ? E(s.say.at(-1)) + s.tail : E(s.until) + (EXTRA[s.until] || 0) + GAP / 2).toFixed(3);
  cursor = s.end;
}
const DURATION = Math.ceil(cursor * 30) / 30;
SHOTS.at(-1).end = DURATION;

const cues = [];
const shots = SHOTS.map((s, i) => {
  const cue = CUES.filter(c => s.say.includes(c.id));
  const actions = [];
  if (i > 0) actions.push({id: `${s.id}-enter`, at: 0, action: 'iris transition into the shot', soundRequired: true, kind: 'whoosh'});
  for (const [id, spec, kind] of s.actions) actions.push({id, at: +(when(spec, s.start) - s.start).toFixed(3), action: id.replace(/-/g, ' '), soundRequired: true, kind});
  for (const a of actions) {
    const f = SFX[a.kind], abs = s.start + a.at - f.off;
    cues.push({at: +abs.toFixed(3), actionId: a.id, file: f.file, gain: f.gain, role: 'sfx', kind: f.kind || a.kind, syncOffset: f.off});
    delete a.kind;
  }
  const text = cue.map(c => c.text).join(' ');
  return {
    id: s.id, start: s.start, end: s.end, type: s.type, headlineEn: s.title, headline: s.title,
    plainExplanation: text, description: text, descriptionAt: Math.max(0, Math.min(...s.say.map(c => S(c))) - s.start),
    claim: !!s.claim, source: s.source || [], component: s.type === 'product' ? 'live screen recording of the running app' : null, actions,
  };
});
cues.sort((a, b) => a.at - b.at);
for (const c of cues) if (c.at < 0) { c.syncOffset = +(c.syncOffset + c.at).toFixed(3); c.at = 0; }

const plan = {
  demo: false, product: 'RAG-VFS Core · Docket · Quorum', style: 'default', width: 1920, height: 1080, fps: 30, duration: DURATION,
  repo: '..', audioRequired: true, sfxRequired: true,
  typography: {mode: 'monolingual', enFont: 'Fraunces (headlines) + Plus Jakarta Sans (text)', zhFont: null, zhStyle: 'sans-serif', exceptionReason: 'English-only video, requested by the user.'},
  audio: {
    ducking: {enabled: false, reason: 'UI sound effects are soft and placed between narration phrases; the narration bed is already ducked under music.'},
    music: {file: 'assets/bed.wav', gain: 1},
    beatGrid: {bpm: 120, offset: 0},
    cues,
  },
  voice: Object.fromEntries(CUES.map(c => [c.id, {start: S(c.id), end: +E(c.id).toFixed(3), text: c.text}])),
  shots,
};
fs.writeFileSync('plan.json', JSON.stringify(plan, null, 2));
console.log(`plan.json: ${shots.length} shots, ${cues.length} sfx cues, ${DURATION.toFixed(2)} s (${Math.floor(DURATION / 60)}:${String(Math.round(DURATION % 60)).padStart(2, '0')})`);
for (const s of shots) console.log(s.id.padEnd(11), s.start.toFixed(1).padStart(6), s.end.toFixed(1).padStart(6));

