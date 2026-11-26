import React from 'react';
import plan from '../../plan.json';
import {shot, onDrive, master} from '../engine.js';
import {pop, fade, hide, confetti, camera, seekVideo, videoReady, gsap} from '../kit/fx.js';

const sec = id => document.querySelector(`section[data-shot="${id}"]`);
const q = (id, k) => sec(id).querySelector(`[data-k="${k}"]`);
const qa = (id, sel) => [...sec(id).querySelectorAll(sel)];
const at = (id, a) => shot(id).actions.find(x => x.id === a) && shot(id).start + shot(id).actions.find(x => x.id === a).at;

/* ---------- shared bits ---------- */
export const DocketMark = ({size = 40, color = '#1b1712'}) => <svg width={size} height={size} viewBox="0 0 24 24"><path d="M3 10.5 21 3l-7.5 18-2.6-7.9z" fill={color} /></svg>;
export const QuorumMark = ({size = 56}) => <div style={{width: size, height: size, borderRadius: size * .28, background: '#2f6bff', border: '4px solid #1b1712', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
  <svg width={size * .6} height={size * .6} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg></div>;
const Receipt = ({style, answer = 'Full refund within 30 days.', k = 'receipt', stamp = true}) => <div className="receipt" data-k={k} style={style}>
  <div className="rh"><span>RECEIPT</span><span>#1</span></div>
  <div className="ra">{answer}</div>
  <div className="rr"><span>Source</span><b>acme-support-policy.md</b></div>
  <div className="rr"><span>Lines</span><b>3–5</b></div>
  {stamp && <div className="stamp" data-k="stamp">✓ Verified</div>}
</div>;
const Blobs = ({a = '#ffc83d', b = '#e8561f', c = '#fff'}) => <>
  <div className="blob" data-k="b1" style={{width: 760, height: 760, right: -250, bottom: -330, background: b}} />
  <div className="blob" data-k="b2" style={{width: 260, height: 260, left: -80, top: -90, background: a}} />
</>;
function bobBlobs(tl, id, s) {
  const dur = s.end - s.start;
  qa(id, '.blob').forEach((b, i) => tl.fromTo(b, {y: 0}, {y: i % 2 ? -26 : 24, duration: dur, ease: 'sine.inOut'}, s.start));
}
/** Colour-wipe entrance: the new scene grows from a point over 0.7s, ending just after the cut. */
function iris(tl, id, s, origin = '50% 60%') {
  const el = sec(id);
  tl.set(el, {opacity: 1}, s.start - 0.4);
  tl.fromTo(el, {clipPath: `circle(0% at ${origin})`}, {clipPath: `circle(150% at ${origin})`, duration: 0.75, ease: 'power3.inOut'}, s.start - 0.4);
}
const Sticker = ({k, cls = '', style, children, sub}) => <div className={'sticker ' + cls} data-k={k} style={style}>{children}{sub && <small>{sub}</small>}</div>;

/* ================= 1. HOOK ================= */
export function HookView() {
  return <div className="scene t-cream">
    <div className="blob" data-k="b1" style={{width: 640, height: 640, left: -240, bottom: -300, background: '#ffe0cb'}} />
    <div className="blob" data-k="b2" style={{width: 360, height: 360, right: -120, top: -150, background: '#ffc83d'}} />
    <div style={{position: 'absolute', left: 130, top: 270, width: 900}}>
      <div className="h1" data-k="ha" style={{position: 'absolute'}}>Totally<br />confident.</div>
      <div className="h1" data-k="hb" style={{position: 'absolute'}}>But is it<br /><em>right</em>?</div>
      <div className="h1" data-k="hc" style={{position: 'absolute', fontSize: 128}}>Every answer,<br />with a <em>receipt</em>.</div>
    </div>
    <div className="bubble user" data-k="user" style={{left: 1130, top: 190, width: 640}}>What’s the refund policy?</div>
    <div className="bubble ai" data-k="ai" style={{left: 1010, top: 420, width: 720}}>Refunds are available for 90 days. Easy!</div>
    <div data-k="qm" style={{position: 'absolute', left: 1600, top: 340, width: 150, height: 150, borderRadius: '50%', background: '#ffc83d', border: '5px solid #1b1712', boxShadow: '6px 6px 0 #1b1712', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--head)', fontWeight: 800, fontSize: 110, zIndex: 5}}>?</div>
    <Receipt style={{left: 1130, top: 330, width: 620}} />
    <div data-k="fx" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} />
  </div>;
}
export function buildHook(tl) {
  const id = 'hook', s = shot(id), c2 = plan.voice.c02;
  tl.set(sec(id), {opacity: 1}, 0);
  tl.fromTo('#poster', {opacity: 1}, {opacity: 0, duration: 0.3, ease: 'none'}, 0.3);
  bobBlobs(tl, id, s);
  const A = q(id, 'ha'), B = q(id, 'hb'), C = q(id, 'hc');
  tl.fromTo(A, {opacity: 0, y: 60, scale: .92}, {opacity: 1, y: 0, scale: 1, duration: .8, ease: 'back.out(1.8)'}, .35);
  pop(tl, q(id, 'user'), at(id, 'user-bubble'), {rot: 0, y: 30});
  pop(tl, q(id, 'ai'), at(id, 'ai-bubble'), {rot: 0, y: 30});
  tl.to(q(id, 'ai'), {rotation: -1.5, duration: .12, yoyo: true, repeat: 5, ease: 'sine.inOut'}, c2.start - 1.4);
  hide(tl, A, c2.start - .5, .35);
  tl.fromTo(B, {opacity: 0, y: 60}, {opacity: 1, y: 0, duration: .7, ease: 'back.out(1.8)'}, c2.start);
  pop(tl, q(id, 'qm'), at(id, 'doubt'), {rot: 10, from: .1, dur: .7});
  tl.to(q(id, 'qm'), {rotation: -8, duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut'}, at(id, 'doubt') + .8);
  hide(tl, B, c2.end - 2.3, .3);
  tl.to(q(id, 'ai'), {y: 520, rotation: 14, opacity: 0, duration: .6, ease: 'power3.in'}, c2.end - 2.2);
  hide(tl, q(id, 'qm'), c2.end - 2.2, .25);
  tl.fromTo(C, {opacity: 0, y: 60}, {opacity: 1, y: 0, duration: .8, ease: 'back.out(1.8)'}, c2.end - 2.0);
  pop(tl, q(id, 'receipt'), at(id, 'receipt'), {from: .5, rot: 2, y: 80, dur: .7});
  tl.fromTo(q(id, 'stamp'), {scale: 2.6, opacity: 0, rotation: -14}, {scale: 1, opacity: 1, rotation: -6, duration: .35, ease: 'back.out(2)'}, at(id, 'hook-stamp'));
  confetti(tl, q(id, 'fx'), at(id, 'hook-stamp') + .05, 1650, 560, {seed: 3});
}
/* ================= 2. ENGINE ================= */
const POLICY = [[1, '# Acme Cloud SaaS Support Policy'], [2, ''], [3, '## Refunds'], [4, 'Customers may request a full refund within 30 days of purchase.'], [5, 'After 30 days, refunds are issued as account credit only.'], [6, 'Annual plans are refunded pro rata if cancelled within the first 60 days.']];
export function EngineView() {
  return <div className="scene t-sky">
    <Blobs a="#ffc83d" b="#2f6bff" />
    <div style={{position: 'absolute', left: 110, top: 70}}>
      <div className="kicker" data-k="k" style={{color: '#2f6bff'}}>The engine</div>
      <div className="h2" data-k="t" style={{marginTop: 10}}>RAG-VFS Core</div>
    </div>
    <div className="bubble user" data-k="q" style={{left: 110, top: 330, width: 540, fontSize: 36}}>How long do I have to request a refund?</div>
    <div className="pill" data-k="p1" style={{left: 110, top: 600}}><i />ls /docs</div>
    <div className="pill" data-k="p2" style={{left: 110, top: 680}}><i />grep “refund”</div>
    <div className="pill" data-k="p3" style={{left: 110, top: 760}}><i />cat lines 3–5</div>
    <div className="filecard" data-k="file" style={{left: 720, top: 250, width: 640}}>
      <div className="fh"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1b1712" strokeWidth="2.4"><path d="M6 2h8l5 5v15H6z" /><path d="M14 2v5h5" /></svg>acme-support-policy.md</div>
      <div style={{padding: '14px 0 18px'}}>
        {POLICY.map(([n, t]) => <div className="ln" key={n} data-n={n}>{n >= 3 && n <= 5 && <div className="hl" data-k={'hl' + n} />}<s>{n}</s><span style={{whiteSpace: 'pre-wrap'}}>{t || ' '}</span></div>)}
      </div>
    </div>
    <div data-k="arrow" style={{position: 'absolute', left: 1368, top: 470, fontFamily: 'var(--head)', fontWeight: 800, fontSize: 90, color: '#e8561f'}}>→</div>
    <Receipt k="receipt" style={{left: 1450, top: 300, width: 400}} />
    <div data-k="fx" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} />
  </div>;
}
export function buildEngine(tl) {
  const id = 'engine', s = shot(id), c3 = plan.voice.c03;
  iris(tl, id, s, '30% 50%'); bobBlobs(tl, id, s);
  tl.fromTo([q(id, 'k'), q(id, 't')], {opacity: 0, y: -30}, {opacity: 1, y: 0, duration: .6, ease: 'back.out(2)', stagger: .12}, s.start + .45);
  pop(tl, q(id, 'q'), at(id, 'engine-question'), {from: .4, y: 40});
  pop(tl, q(id, 'file'), c3.start + 1.2, {from: .7, y: 80, dur: .7});
  ['tool-ls', 'tool-grep', 'tool-cat'].forEach((a, i) => pop(tl, q(id, 'p' + (i + 1)), at(id, a), {from: .3, dur: .45}));
  // lines read top to bottom, then the marker lands on lines 3-5
  qa(id, '.ln').forEach((l, i) => tl.fromTo(l, {opacity: 0, x: -30}, {opacity: 1, x: 0, duration: .35, ease: 'power2.out'}, c3.start + 1.9 + i * .12));
  [3, 4, 5].forEach((n, i) => tl.fromTo(q(id, 'hl' + n), {scaleX: 0}, {scaleX: 1, duration: .4, ease: 'power2.out'}, at(id, 'engine-highlight') + i * .22));
  tl.fromTo(q(id, 'arrow'), {opacity: 0, x: -30}, {opacity: 1, x: 0, duration: .5, ease: 'back.out(2)'}, at(id, 'engine-receipt') - .15);
  pop(tl, q(id, 'receipt'), at(id, 'engine-receipt'), {from: .5, rot: 2, y: 80, dur: .7});
  tl.fromTo(q(id, 'stamp'), {scale: 2.6, opacity: 0, rotation: -14}, {scale: 1, opacity: 1, rotation: -6, duration: .35, ease: 'back.out(2)'}, at(id, 'engine-stamp'));
  confetti(tl, q(id, 'fx'), at(id, 'engine-stamp') + .05, 1650, 560, {seed: 8});
}
/* ================= video scenes ================= */
const TAG = (a, text, sub, cls, style, rot, extra = {}) => ({a, text, sub, cls, style, rot, ...extra});
const V = {
  d_home: {clip: 'd_home', theme: 't-peach', app: 'docket', title: 'Docket', from: 0, rate: 1.0,
    cam: [{t: 0, z: 1, x: 960, y: 540}, {t: 1.4, z: 1.45, x: 960, y: 300}, {t: 3.8, z: 1.45, x: 960, y: 420}, {t: 5.4, z: 1.0, x: 960, y: 540}, {t: 9, z: 1.0, x: 960, y: 540}],
    tags: [TAG('d-home-tag', 'Docket', 'a support chatbot that shows its work', 'orange', {right: 40, top: 560}, 3)]},
  d_docs: {clip: 'd_dash', theme: 't-peach', app: 'docket', title: 'Docket · Documents', from: 5.4, rate: 1.0,
    cam: [{t: 0, z: 1.0, x: 960, y: 540}, {t: 2.4, z: 1.25, x: 1020, y: 470}, {t: 6, z: 1.3, x: 1020, y: 500}],
    tags: [TAG('d-docs-tag', 'Groups & docs', 'every line is indexed', 'sun', {right: 30, top: 640}, -3)]},
  d_chat1: {clip: 'd_chat', theme: 't-peach', app: 'docket', title: 'Docket · Try it', from: 2.3, rate: 1.0,
    cam: [{t: 0, z: 1.25, x: 1150, y: 700}, {t: 4.6, z: 1.3, x: 1150, y: 720}, {t: 7.2, z: 1.4, x: 1100, y: 740}],
    tags: [TAG('d-verified', '✓ Verified', 'with the exact lines', 'mint', {right: 30, top: 640}, -4, {confetti: [1470, 620]})]},
  d_chat2: {clip: 'd_chat', theme: 't-peach', app: 'docket', title: 'Docket · Try it', from: 9.6, rate: 1.0,
    cam: [{t: 0, z: 1.25, x: 1150, y: 700}, {t: 4.2, z: 1.3, x: 1150, y: 720}, {t: 6, z: 1.45, x: 1100, y: 750}],
    tags: [TAG('d-honest', 'No guessing', 'it points you to a person', 'sun', {right: 30, top: 640}, 3)]},
  d_dash: {clip: 'd_dash', theme: 't-peach', app: 'docket', title: 'Docket · Dashboard', from: 3.0, rate: 1.0,
    cam: [{t: 0, z: 1, x: 960, y: 540}, {t: 4.3, z: 1.05, x: 960, y: 500}],
    tags: [TAG('d-dash-tag', '100% verified', 'questions, spend, answers', 'mint', {right: 30, top: 700}, -3)]},
  d_logs: {clip: 'd_logs', theme: 't-peach', app: 'docket', title: 'Docket · Chats', from: 0.2, rate: 1.0,
    cam: [{t: 0, z: 1.0, x: 960, y: 540}, {t: 4.2, z: 1.1, x: 1000, y: 540}],
    tags: [TAG('d-logs-tag', 'Every chat logged', 'prompt, time, cost', 'sun', {right: 30, top: 700}, 3)]},
  q_create: {clip: 'q_create', theme: 't-sky', app: 'quorum', title: 'Quorum · Organize', from: 8.0, rate: 1.0,
    cam: [{t: 0, z: 1.1, x: 960, y: 420}, {t: 3.2, z: 1.3, x: 960, y: 520}],
    tags: [TAG('q-create-tag', 'New hackathon', 'a name and a one-line brief', 'blue', {right: 30, top: 640}, 3)]},
  q_settings: {clip: 'q_settings', theme: 't-sky', app: 'quorum', title: 'Quorum · Settings', from: 0.8, rate: 1.0,
    cam: [{t: 0, z: 1.15, x: 960, y: 330}, {t: 3.2, z: 1.3, x: 960, y: 420}],
    tags: [TAG('q-settings-tag', 'Share one link', 'invite co-organizers too', 'mint', {right: 30, top: 700}, -3)]},
  q_judging: {clip: 'q_judging', theme: 't-sky', app: 'quorum', title: 'Quorum · Judging', from: 25.5, rate: 1.0,
    cam: [{t: 0, z: 1.15, x: 960, y: 520}, {t: 3.2, z: 1.2, x: 960, y: 640}, {t: 6.3, z: 1.2, x: 960, y: 700}],
    tags: [TAG('q-judging-tag', 'Pick the judges', 'criteria and weights', 'blue', {right: 30, top: 700}, 3)]},
  q_people: {clip: 'q_people', theme: 't-sky', app: 'quorum', title: 'Quorum · Participants', from: 0.3, rate: 1.0,
    cam: [{t: 0, z: 1.15, x: 960, y: 520}, {t: 5.4, z: 1.25, x: 960, y: 560}],
    tags: [TAG('q-people-tag', 'Approve in a click', 'only approved teams submit', 'mint', {right: 30, top: 700}, -3)]},
  q_subs: {clip: 'q_subs', theme: 't-sky', app: 'quorum', title: 'Quorum · Submissions', from: 0.8, rate: 1.0,
    cam: [{t: 0, z: 1.15, x: 960, y: 420}, {t: 7.6, z: 1.25, x: 960, y: 470}],
    tags: [TAG('q-subs-tag', 'Re-run any review', 'scores update live', 'sun', {right: 30, top: 790}, 3)]},
  q_score: {clip: 'q_score', theme: 't-sky', app: 'quorum', title: 'Quorum · Scorecard', from: 0.8, rate: 1.3,
    cam: [{t: 0, z: 1.25, x: 960, y: 260}, {t: 2.6, z: 1.3, x: 960, y: 560}, {t: 5.6, z: 1.3, x: 960, y: 760}],
    tags: [TAG('q-score-tag', 'Reasons included', 'see where points were lost', 'sun', {right: 30, top: 600}, -3)]},
  q_arena: {clip: 'q_arena', theme: 't-sky', app: 'quorum', title: 'Quorum · Arena', from: 3.4, rate: 1.2,
    cam: [{t: 0, z: 1.15, x: 960, y: 540}, {t: 3.6, z: 1.3, x: 960, y: 640}, {t: 7.0, z: 1.3, x: 960, y: 700}],
    tags: [TAG('q-arena-tag', 'Judges + crowd', '70% judges, 30% votes', 'blue', {right: 30, top: 640}, 3)]},
  q_board: {clip: 'q_arena', theme: 't-sky', app: 'quorum', title: 'Quorum · Leaderboard', from: 0.2, rate: 1.0,
    cam: [{t: 0, z: 1.2, x: 960, y: 560}, {t: 4.4, z: 1.2, x: 960, y: 600}],
    tags: [TAG('q-board-tag', 'Live ranking', 'Plann 74 · Resumely 70.2', 'mint', {right: 30, top: 640}, -3)]},
};
export function VideoView({shot: s}) {
  const c = V[s.id];
  return <div className={'scene ' + c.theme}>
    {c.app === 'docket' ? <Blobs a="#ffc83d" b="#e8561f" /> : <Blobs a="#ff8fb1" b="#2f6bff" />}
    <div className={'chip ' + (c.app === 'quorum' ? 'q' : '')} data-k="chip"><i />{c.app === 'docket' ? 'Docket' : 'Quorum'}</div>
    <div className="win" data-k="win">
      <div className="bar"><b /><b /><b /><span>{c.title}</span></div>
      <div className="stage"><div className="cam" data-k="cam"><video src={`clips/${c.clip}.webm`} muted playsInline preload="auto" /></div></div>
    </div>
    {c.tags.map(t => <Sticker key={t.a} k={t.a} cls={t.cls} style={t.style} sub={t.sub}>{t.text}</Sticker>)}
    <div data-k="fx" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} />
  </div>;
}
export const buildVideo = id => async tl => {
  const s = shot(id), c = V[id];
  iris(tl, id, s, c.app === 'docket' ? '75% 55%' : '25% 55%'); bobBlobs(tl, id, s);
  tl.fromTo(q(id, 'win'), {y: 90, rotation: id === 'd_home' || id === 'q_hacks' ? -2.5 : 1.5, scale: .94}, {y: 0, rotation: 0, scale: 1, duration: .8, ease: 'back.out(1.5)'}, s.start - .1);
  tl.fromTo(q(id, 'chip'), {opacity: 0, y: -20}, {opacity: 1, y: 0, duration: .45, ease: 'back.out(2.4)'}, s.start + .35);
  camera(tl, q(id, 'cam'), s.start, c.cam);
  c.tags.forEach(t => {
    pop(tl, q(id, t.a), at(id, t.a), {rot: t.rot, from: .2, dur: .6});
    if (t.confetti) confetti(tl, q(id, 'fx'), at(id, t.a) + .05, t.confetti[0], t.confetti[1], {seed: 21});
  });
  const v = sec(id).querySelector('video');
  await videoReady(v);
  onDrive(id, local => seekVideo(v, c.from + Math.max(0, local) * c.rate));
};

/* ================= 7. EMBED ================= */
export function EmbedView() {
  const ln = (k, children) => <div data-k={k} style={{clipPath: 'inset(0 100% 0 0)', whiteSpace: 'pre'}}>{children}</div>;
  return <div className="scene t-peach">
    <Blobs a="#ffc83d" b="#e8561f" />
    <div className="chip" data-k="chip"><i />Docket</div>
    <Sticker k="one" cls="orange" style={{left: 130, top: 170, fontSize: 110, padding: '22px 44px'}}>One line.</Sticker>
    <div className="code" data-k="code" style={{left: 110, top: 400, width: 900}}>
      {ln('l1', <><span className="tg">&lt;script</span></>)}
      {ln('l2', <>  <span className="at">src</span>=<span className="st">".../docket-sdk.js"</span></>)}
      {ln('l3', <>  <span className="at">data-key</span>=<span className="st">"pk_live_…"</span></>)}
      {ln('l4', <>  <span className="at">async</span><span className="tg">&gt;&lt;/script&gt;</span></>)}
    </div>
    <div className="minisite" data-k="site" style={{left: 1100, top: 150, width: 720, height: 680}}>
      <div className="mb"><b /><b /><b /></div>
      <div className="skel" style={{left: 40, top: 90, width: 300, height: 34}} />
      <div className="skel" style={{left: 40, top: 150, width: 620, height: 20}} />
      <div className="skel" style={{left: 40, top: 190, width: 540, height: 20}} />
      <div className="skel" style={{left: 40, top: 270, width: 290, height: 190, background: '#ffe0cb'}} />
      <div className="skel" style={{left: 360, top: 270, width: 290, height: 190, background: '#d9e6ff'}} />
      <div className="hello" data-k="hello" style={{left: 270, top: 500}}>Hi! Ask me about your docs.</div>
      <div className="fab" data-k="fab" style={{left: 590, top: 530}}><DocketMark size={48} color="#fff" /></div>
    </div>
    <div data-k="fx" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} />
  </div>;
}
export function buildEmbed(tl) {
  const id = 'd_embed', s = shot(id);
  iris(tl, id, s, '15% 50%'); bobBlobs(tl, id, s);
  tl.fromTo(q(id, 'chip'), {opacity: 0, y: -20}, {opacity: 1, y: 0, duration: .45, ease: 'back.out(2.4)'}, s.start + .3);
  pop(tl, q(id, 'one'), s.start + .35, {rot: -4, from: .3, dur: .7});
  pop(tl, q(id, 'code'), s.start + .3, {from: .8, y: 50, dur: .6});
  ['l1', 'l2', 'l3', 'l4'].forEach((k, i) => tl.to(q(id, k), {clipPath: 'inset(0 0% 0 0)', duration: .5, ease: 'steps(18)'}, at(id, 'embed-type') + i * .6));
  pop(tl, q(id, 'site'), s.start + 1.2, {from: .85, y: 60, dur: .6, rot: 1.5});
  pop(tl, q(id, 'fab'), at(id, 'embed-widget'), {from: 0, dur: .6});
  pop(tl, q(id, 'hello'), at(id, 'embed-widget') + .35, {from: .4, dur: .5});
  confetti(tl, q(id, 'fx'), at(id, 'embed-tag'), 1680, 700, {seed: 5, n: 18});
}

/* ================= 8. QUORUM TITLE ================= */
const JUDGES = [['Product', 'Pr', '#ffc83d'], ['Engineering', 'En', '#2cc08c'], ['Investor', 'Iv', '#ff8fb1'], ['Design', 'Ds', '#fff'], ['Innovation', 'In', '#ece3ff']];
export function QuorumTitleView() {
  return <div className="scene t-sky">
    <Blobs a="#ffc83d" b="#2f6bff" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
      <div data-k="kick" className="kicker" style={{color: '#2f6bff'}}>Same engine, new job</div>
      <div data-k="name" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, marginTop: 20}}>
        <QuorumMark size={150} /><div className="h1" style={{fontSize: 210}}>Quorum</div>
      </div>
      <div data-k="sub" style={{fontWeight: 700, fontSize: 46, marginTop: 20}}>AI judges that read the real code</div>
    </div>
    {JUDGES.map(([n, ab, col], i) => <div className="judge" key={n} data-k={'j' + (i + 1)} style={{left: 250 + i * 290, top: 640}}>
      <div className="av" style={{background: col}}>{ab}</div>{n}</div>)}
    <div data-k="fx" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} />
  </div>;
}
export function buildQuorumTitle(tl) {
  const id = 'q_title', s = shot(id);
  iris(tl, id, s, '50% 50%'); bobBlobs(tl, id, s);
  tl.fromTo(q(id, 'kick'), {opacity: 0, y: -20}, {opacity: 1, y: 0, duration: .5, ease: 'back.out(2)'}, s.start + .4);
  pop(tl, q(id, 'name'), s.start + .45, {from: .5, dur: .8, y: 40});
  fade(tl, q(id, 'sub'), s.start + .9, .5);
  for (let i = 1; i <= 5; i++) { pop(tl, q(id, 'j' + i), at(id, 'q-judge-' + i), {from: .2, y: 60, dur: .55}); }
  confetti(tl, q(id, 'fx'), at(id, 'q-judge-5') + .3, 960, 700, {seed: 12, n: 20});
}

/* ================= 12. OUTRO ================= */
export function OutroView() {
  return <div className="scene t-sun">
    <div className="blob" style={{width: 900, height: 900, left: -300, top: -420, background: '#ffe9a8'}} data-k="b1" />
    <div className="blob" style={{width: 700, height: 700, right: -240, bottom: -380, background: '#ff8fb1'}} data-k="b2" />
    <div className="h1" data-k="h" style={{position: 'absolute', left: 0, right: 0, top: 100, textAlign: 'center', fontSize: 132}}>
      <span data-k="h1">One engine.</span> <span data-k="h2" style={{display: 'inline-block'}}>Two products.</span></div>
    <div className="logo-card" data-k="cd" style={{left: 270, top: 380}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><DocketMark size={56} /><span className="kicker" style={{color: '#e8561f'}}>Support chatbot</span></div>
      <h3>Docket</h3><p>Answers from your docs, with a receipt.</p></div>
    <div className="logo-card" data-k="cq" style={{left: 1090, top: 380}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><QuorumMark size={56} /><span className="kicker" style={{color: '#2f6bff'}}>Hackathon judging</span></div>
      <h3>Quorum</h3><p>Scores backed by the real code.</p></div>
    <Sticker k="ans" cls="white" style={{left: 520, top: 735, fontSize: 70, padding: '22px 46px'}}>Answers you can check.</Sticker>
    <div className="pill" data-k="core" style={{left: 640, top: 868, fontFamily: 'var(--text)', fontWeight: 800, fontSize: 34, padding: '14px 36px', background: '#1b1712'}}><i />Powered by RAG-VFS Core</div>
    <div data-k="fx" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} />
  </div>;
}
export function buildOutro(tl) {
  const id = 'outro', s = shot(id);
  iris(tl, id, s, '50% 40%'); bobBlobs(tl, id, s);
  tl.fromTo(q(id, 'h1'), {opacity: 0, y: 70}, {opacity: 1, y: 0, duration: .7, ease: 'back.out(1.8)'}, s.start + .45);
  tl.fromTo(q(id, 'h2'), {opacity: 0, y: 70}, {opacity: 1, y: 0, duration: .7, ease: 'back.out(1.8)'}, s.start + 1.3);
  pop(tl, q(id, 'cd'), at(id, 'outro-docket'), {rot: -3, from: .3, y: 80, dur: .7});
  pop(tl, q(id, 'cq'), at(id, 'outro-quorum'), {rot: 3, from: .3, y: 80, dur: .7});
  pop(tl, q(id, 'ans'), s.start + 3.4, {rot: -2, from: .4, dur: .7});
  pop(tl, q(id, 'core'), at(id, 'outro-end') - .2, {from: .5, dur: .55});
  confetti(tl, q(id, 'fx'), at(id, 'outro-end'), 960, 760, {seed: 33, n: 34, spread: 700, up: 420});
  // gentle settle to the end
  tl.to(sec(id), {opacity: 1, duration: .01}, s.end - .5);
}

/* ================= KIRO ================= */
const Card = ({k, x, y, w = 540, h = 355, title, tag, children, dark}) => <div className={'kcard' + (dark ? ' dark' : '')} data-k={k} style={{left: x, top: y, width: w, height: h}}>
  <div className="kh"><span>{title}</span>{tag && <em>{tag}</em>}</div>{children}</div>;
export function KiroView() {
  const col = [100, 690, 1280], row = [160, 535];
  return <div className="scene t-lilac">
    <Blobs a="#ffc83d" b="#ff8fb1" />
    <div style={{position: 'absolute', left: 100, top: 34}}>
      <div className="kicker" data-k="kk" style={{color: '#e8561f'}}>How it was built</div>
      <div className="h2" data-k="kt" style={{marginTop: 4, fontSize: 70}}>Built with Kiro</div>
    </div>
    <div className="sticker mint" data-k="kc" style={{right: 100, top: 40, fontSize: 36, padding: '12px 24px'}}>600+ small commits<small>mostly from the Kiro CLI</small></div>
    <Card k="term" dark x={col[0]} y={row[0]} title="Kiro CLI" >
      <pre className="kpre"><span data-k="t0" className="kl">$ kiro-cli chat</span>{'\n'}<span data-k="t2" className="kl ok">✓ fix(arena): show a retry message when the bracket fails to load</span>{'\n'}<span data-k="t3" className="kl ok">✓ test(core): add property-based tests for citation verification</span></pre>
    </Card>
    <Card k="steer" x={col[1]} y={row[0]} title="Steering rule" tag="used all along">
      <div className="kfile">~/.kiro/steering/git-commit-after-each-task.md</div>
      <ul className="klist"><li>Commit after every finished prompt</li><li>Small commits, two or three files each</li><li>Conventional Commits, never push</li></ul>
    </Card>
    <Card k="hook" x={col[2]} y={row[0]} title="Hook" tag="added in final polish">
      <div className="kfile">.kiro/hooks/commit-after-each-task.json</div>
      <ul className="klist"><li>Runs when the agent tries to stop</li><li>Uncommitted changes? It keeps working</li></ul>
    </Card>
    <Card k="skills" x={col[0]} y={row[1]} title="Skills and a custom agent" tag="agent set up for this video">
      <div className="kchips"><span>hackathon-reviewer</span><span>better-ui</span><span>better-typography</span><span>unslop</span><span>guizang-product-video</span></div>
      <div className="kfile" data-k="agent" style={{marginTop: 16}}>.kiro/agents/demo-video-producer.json</div>
    </Card>
    <Card k="specs" x={col[1]} y={row[1]} title="Specs" tag="written from the shipped code">
      <pre className="kpre light">{'.kiro/specs/\n  line-verified-citations/\n    requirements · design · tasks\n  arena-bracket/\n    requirements · design · tasks'}</pre>
    </Card>
    <Card k="tests" x={col[2]} y={row[1]} title="Property-based tests" tag="added in final polish">
      <ul className="klist ticks"><li>citations parse back exactly</li><li>unrelated claims never verify</li><li>wrong lines get corrected</li></ul>
      <div className="kproof" data-k="proof">✓ 6 properties passed</div>
    </Card>
    <div data-k="fx" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} />
  </div>;
}
export function buildKiro(tl) {
  const id = 'kiro', s = shot(id);
  iris(tl, id, s, '50% 50%'); bobBlobs(tl, id, s);
  tl.fromTo([q(id, 'kk'), q(id, 'kt')], {opacity: 0, y: -30}, {opacity: 1, y: 0, duration: .6, ease: 'back.out(2)', stagger: .12}, at(id, 'kiro-title'));
  pop(tl, q(id, 'kc'), at(id, 'kiro-title') + .4, {rot: 3, from: .3, dur: .6});
  pop(tl, q(id, 'term'), at(id, 'kiro-terminal') - .3, {from: .8, y: 60, dur: .6});
  ['t0', 't2', 't3'].forEach((k, i) => tl.fromTo(q(id, k), {clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0% 0 0)', duration: .55, ease: 'steps(24)'}, at(id, 'kiro-terminal') + i * .75));
  pop(tl, q(id, 'steer'), at(id, 'kiro-steer'), {rot: -1.5, from: .6, y: 60, dur: .6});
  pop(tl, q(id, 'hook'), at(id, 'kiro-hook'), {rot: 1.5, from: .6, y: 60, dur: .6});
  pop(tl, q(id, 'skills'), at(id, 'kiro-skills'), {rot: -1.5, from: .6, y: 60, dur: .6});
  qa(id, '.kchips span').forEach((c, i) => pop(tl, c, at(id, 'kiro-skills') + .3 + i * .15, {from: .4, dur: .4}));
  pop(tl, q(id, 'agent'), at(id, 'kiro-agent'), {from: .5, dur: .5});
  pop(tl, q(id, 'specs'), at(id, 'kiro-specs'), {rot: 1.5, from: .6, y: 60, dur: .6});
  pop(tl, q(id, 'tests'), at(id, 'kiro-tests'), {rot: -1.5, from: .6, y: 60, dur: .6});
  qa(id, '.ticks li').forEach((c, i) => tl.fromTo(c, {opacity: 0, x: -24}, {opacity: 1, x: 0, duration: .35, ease: 'power2.out'}, at(id, 'kiro-tests') + .4 + i * .45));
  tl.fromTo(q(id, 'proof'), {scale: 2, opacity: 0, rotation: -8}, {scale: 1, opacity: 1, rotation: -3, duration: .35, ease: 'back.out(2)'}, at(id, 'kiro-proof'));
  confetti(tl, q(id, 'fx'), at(id, 'kiro-proof') + .05, 1500, 760, {seed: 41, n: 26});
}
/* ================= global subtitle layer ================= */
export function SubsView() { return <div className="subs" data-k="subs">{
  Object.entries(plan.voice).flatMap(([id, v]) => splitCue(id, v).map((p, i) => <div className="sub" key={id + i} data-sub={id + '-' + i}>{p.text}</div>))
}</div>; }
function splitCue(id, v) {
  const parts = v.text.match(/[^.?!]+[.?!]+/g)?.map(x => x.trim()) ?? [v.text];
  // merge very short sentences so a caption is never a single word
  const merged = [];
  for (const p of parts) { if (merged.length && (merged.at(-1).length < 28 || p.length < 18)) merged[merged.length - 1] += ' ' + p; else merged.push(p); }
  const total = merged.reduce((n, p) => n + p.length, 0);
  let t = v.start;
  return merged.map(text => { const dur = (v.end - v.start) * text.length / total; const r = {text, start: t, end: t + dur}; t += dur; return r; });
}
export function buildSubs(tl) {
  const root = document.querySelector('[data-k="subs"]');
  for (const [id, v] of Object.entries(plan.voice)) {
    splitCue(id, v).forEach((p, i) => {
      const el = root.querySelector(`[data-sub="${id}-${i}"]`);
      tl.fromTo(el, {opacity: 0, y: 24}, {opacity: 1, y: 0, duration: .22, ease: 'power2.out'}, p.start + .06);
      tl.to(el, {opacity: 0, y: 8, duration: .14, ease: 'power1.in'}, p.end - .08);
    });
  }
}
