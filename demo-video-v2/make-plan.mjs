// Generates plan.json from one timing table, so shots, narration and sound cues cannot drift apart.
import fs from 'node:fs';
import {CUES} from './script.mjs';

const vo = JSON.parse(fs.readFileSync('assets/vo/manifest.json', 'utf8'));
export const VO_START = {c01: .6, c02: 5.7, c03: 11.9, c04: 22.3, c05: 30.9, c06: 38.7, c07: 47.5, c08: 57.6, c09: 62.7, c10: 72.9, c11: 79.6, c12: 85.9, c13: 89.8};
const DURATION = 97;

// Sound landmarks measured with scripts/sfx_landmarks.py (seconds into the file).
const SFX = {
  whoosh: {file: 'assets/sfx/whoosh.wav', off: 0.202, gain: 1.6},
  pop: {file: 'assets/sfx/pop.wav', off: 0.001, gain: 1.4},
  click: {file: 'assets/sfx/click.wav', off: 0.001, gain: 1.4},
  success: {file: 'assets/sfx/success.wav', off: 0.003, gain: 1.1},
  sweep: {file: 'assets/sfx/sweep.wav', off: 0.135, gain: 1.4},
  typing: {file: 'assets/sfx/typing.wav', off: 0.001, gain: 3.0},
  dingdong: {file: 'assets/sfx/ding-dong.wav', off: 0.002, gain: 0.9, kind: 'ding-dong'},
  resolve: {file: 'assets/sfx/resolve.wav', off: 0.003, gain: 0.9},
};

// id, start, end, type, headlineEn (short title), claim source
const SHOTS = [
  {id: 'hook', start: 0, end: 11.4, type: 'title', title: 'Every answer, with a receipt', say: ['c01', 'c02'],
   actions: [['user-bubble', .9, 'pop'], ['ai-bubble', 2.1, 'pop'], ['doubt', 6.1, 'pop'], ['receipt', 9.3, 'pop'], ['hook-stamp', 10.1, 'success']]},
  {id: 'engine', start: 11.4, end: 22.0, type: 'explainer', title: 'The engine opens the file and checks the line', say: ['c03'], claim: true,
   source: ['repo:rag-vfs-core/src/verification.ts', 'repo:rag-vfs-core/src/agent-tools.ts'],
   actions: [['engine-question', 1.0, 'pop'], ['tool-ls', 2.6, 'click'], ['tool-grep', 3.6, 'click'], ['tool-cat', 4.6, 'click'], ['engine-highlight', 6.7, 'sweep'], ['engine-receipt', 8.6, 'pop'], ['engine-stamp', 9.5, 'success']]},
  {id: 'd_home', start: 22.0, end: 30.6, type: 'product', title: 'Docket', say: ['c04'], claim: true, source: ['repo:embeddable-chatbot/src/routes/index.tsx'],
   actions: [['d-home-tag', 1.2, 'pop']]},
  {id: 'd_chat1', start: 30.6, end: 38.4, type: 'product', title: 'Verified answer', say: ['c05'], claim: true, source: ['repo:embeddable-chatbot/src/lib/storage/convex-adapter.ts'],
   actions: [['d-verified', 5.1, 'success']]},
  {id: 'd_chat2', start: 38.4, end: 47.2, type: 'product', title: 'Honest refusal', say: ['c06'], claim: true, source: ['repo:embeddable-chatbot/src/lib/storage/convex-adapter.ts'],
   actions: [['d-honest', 5.2, 'pop']]},
  {id: 'd_dash', start: 47.2, end: 52.4, type: 'product', title: 'Live dashboard', say: ['c07'], claim: true, source: ['repo:embeddable-chatbot/src/routes/knowledge.tsx'],
   actions: [['d-dash-tag', 1.6, 'pop']]},
  {id: 'd_embed', start: 52.4, end: 57.4, type: 'explainer', title: 'One line of code', say: ['c07'], claim: true, source: ['repo:embeddable-chatbot/public/docket-sdk.js'],
   actions: [['embed-type', .5, 'typing'], ['embed-widget', 3.0, 'pop'], ['embed-tag', 3.6, 'success']]},
  {id: 'q_title', start: 57.4, end: 62.4, type: 'title', title: 'Meet Quorum', say: ['c08'],
   actions: [['q-judge-1', 1.0, 'pop'], ['q-judge-2', 1.25, 'pop'], ['q-judge-3', 1.5, 'pop'], ['q-judge-4', 1.75, 'pop'], ['q-judge-5', 2.0, 'pop']]},
  {id: 'q_hacks', start: 62.4, end: 72.6, type: 'product', title: 'Hackathons and judges', say: ['c09'], claim: true, source: ['repo:hackathon-reviewer/src/app/hackathons/page.tsx'],
   actions: [['q-hacks-tag', 5.5, 'pop']]},
  {id: 'q_score', start: 72.6, end: 79.3, type: 'product', title: 'Scorecard with reasons', say: ['c10'], claim: true, source: ['repo:hackathon-reviewer/src/app/submissions/[id]/page.tsx'],
   actions: [['q-score-tag', 2.6, 'pop']]},
  {id: 'q_board', start: 79.3, end: 85.6, type: 'product', title: 'Live leaderboard', say: ['c11'], claim: true, source: ['repo:hackathon-reviewer/src/app/hackathons/[id]/page.tsx'],
   actions: [['q-board-tag', 2.2, 'pop']]},
  {id: 'outro', start: 85.6, end: 97, type: 'end', title: 'Answers you can check', say: ['c12', 'c13'],
   actions: [['outro-docket', 2.0, 'pop'], ['outro-quorum', 2.6, 'pop'], ['outro-end', 5.0, 'dingdong']]},
];

const cues = [];
const shots = SHOTS.map((s, i) => {
  const cue = CUES.filter(c => s.say.includes(c.id));
  const actions = [];
  if (i > 0) actions.push({id: `${s.id}-enter`, at: 0, action: 'iris transition into the shot', soundRequired: true});
  for (const [id, at, kind] of s.actions) actions.push({id, at, action: id.replace(/-/g, ' '), soundRequired: true, kind});
  actions.forEach(a => {
    if (a.kind || a.id.endsWith('-enter')) {
      const k = a.kind || 'whoosh', f = SFX[k];
      cues.push({at: +(s.start + a.at - f.off).toFixed(3), actionId: a.id, file: f.file, gain: f.gain, role: 'sfx', kind: f.kind || k, syncOffset: f.off});
      delete a.kind;
    }
  });
  const text = cue.map(c => c.text).join(' ');
  return {
    id: s.id, start: s.start, end: s.end, type: s.type, headlineEn: s.title, headline: s.title,
    plainExplanation: text, description: text, descriptionAt: Math.max(0, Math.min(...s.say.map(c => VO_START[c])) - s.start),
    claim: !!s.claim, source: s.source || [], component: s.type === 'product' ? 'live screen recording of the running app' : null, actions,
  };
});
cues.sort((a, b) => a.at - b.at);
for (const c of cues) if (c.at < 0) { c.syncOffset = +(c.syncOffset + c.at).toFixed(3); c.at = 0; }

const plan = {
  demo: false, product: 'RAG-VFS Core ? Docket ? Quorum', style: 'default', width: 1920, height: 1080, fps: 30, duration: DURATION,
  repo: '..', audioRequired: true, sfxRequired: true,
  typography: {mode: 'monolingual', enFont: 'Fraunces (headlines) + Plus Jakarta Sans (text)', zhFont: null, zhStyle: 'sans-serif', exceptionReason: 'English-only video, requested by the user.'},
  audio: {
    ducking: {enabled: false, reason: 'UI sound effects are soft and placed between narration phrases; the narration bed is already ducked under music.'},
    music: {file: 'assets/bed.wav', gain: 1},
    beatGrid: {bpm: 120, offset: 0},
    cues,
  },
  voice: Object.fromEntries(CUES.map(c => [c.id, {start: VO_START[c.id], end: +(VO_START[c.id] + vo[c.id]).toFixed(3), text: c.text}])),
  shots,
};
fs.writeFileSync('plan.json', JSON.stringify(plan, null, 2));
console.log('plan.json:', shots.length, 'shots,', cues.length, 'sfx cues, voice ends', Math.max(...Object.values(plan.voice).map(v => v.end)));




