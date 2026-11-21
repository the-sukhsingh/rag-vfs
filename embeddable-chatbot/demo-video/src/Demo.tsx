import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { scenes } from './data';

export const FPS = 30;
const LEAD = 0.35; // seconds of picture before the voice starts
const TAIL = 0.7; // seconds after the voice ends
const BG = '#faf9f6';
const ACCENT = '#d95a2b';

type Cam = { scale: number; ox: number; oy: number; from: number; to: number };
// Camera push per scene, as a fraction of the scene's length.
const CAMERA: Record<string, Cam> = {
  s1: { scale: 1.06, ox: 50, oy: 25, from: 0, to: 1 },
  s2: { scale: 1.3, ox: 38, oy: 18, from: 0.45, to: 0.75 },
  s3: { scale: 1.12, ox: 30, oy: 30, from: 0, to: 0.4 },
  s4: { scale: 1.5, ox: 50, oy: 80, from: 0.25, to: 0.5 },
  s5: { scale: 1.5, ox: 50, oy: 80, from: 0.25, to: 0.5 },
  s6: { scale: 1.4, ox: 45, oy: 55, from: 0.1, to: 0.35 },
  s7: { scale: 1.4, ox: 55, oy: 35, from: 0.1, to: 0.4 },
};

// Faster playback on the typing scenes so the answer lands while the narration describes it.
const RATE_OVERRIDE: Record<string, number> = { s4: 1.35, s5: 1.5 };

const plan = scenes.map((s) => {
  const hold = s.id === 's8' ? 1.4 : 0;
  const frames = Math.ceil((LEAD + s.audio + TAIL + hold) * FPS);
  const auto = s.clip ? Math.max(0.9, Math.min(1.8, s.clip / (frames / FPS))) : 1;
  const rate = RATE_OVERRIDE[s.id] ?? auto;
  const clipFrames = s.clip ? Math.min(frames, Math.floor((s.clip / rate) * FPS)) : 0;
  return { ...s, frames, rate, clipFrames };
});

let cursor = 0;
const starts = plan.map((p) => {
  const s = cursor;
  cursor += p.frames;
  return s;
});
export const totalFrames = cursor;

// Scenes where the answer sits low on screen get their captions at the top instead.
const CAPTION_TOP = new Set(['s4', 's5']);

const Captions: React.FC<{ id: string; cues: readonly { start: number; end: number; text: string }[] }> = ({ id, cues }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS - LEAD;
  const cue = cues.find((c) => t >= c.start - 0.05 && t < c.end + 0.15);
  if (!cue) return null;
  const a = interpolate(t, [cue.start - 0.05, cue.start + 0.12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        ...(CAPTION_TOP.has(id) ? { top: 56 } : { bottom: 56 }),
        display: 'flex',
        justifyContent: 'center',
        opacity: a,
        transform: `translateY(${(1 - a) * 10}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 1500,
          padding: '16px 34px',
          borderRadius: 18,
          background: 'rgba(20,18,16,0.82)',
          color: '#fff',
          fontFamily: 'Segoe UI, Inter, system-ui, sans-serif',
          fontSize: 42,
          lineHeight: 1.3,
          fontWeight: 500,
          textAlign: 'center',
          boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

const Footage: React.FC<{ p: (typeof plan)[number] }> = ({ p }) => {
  const frame = useCurrentFrame();
  const cam = CAMERA[p.id];
  const k = cam
    ? interpolate(frame / p.frames, [cam.from, cam.to], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;
  const scale = cam ? 1 + (cam.scale - 1) * k : 1;
  const src = staticFile(`clips/${p.id}.mp4`);
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale})`,
        transformOrigin: cam ? `${cam.ox}% ${cam.oy}%` : '50% 50%',
      }}
    >
      <Sequence durationInFrames={p.clipFrames}>
        <OffthreadVideo src={src} playbackRate={p.rate} muted />
      </Sequence>
      {p.clipFrames < p.frames ? (
        <Sequence from={p.clipFrames}>
          <Freeze frame={Math.max(0, p.clipFrames - 1)}>
            <OffthreadVideo src={src} playbackRate={p.rate} muted />
          </Freeze>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [8, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const line = interpolate(frame, [30, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: BG, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: a, textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif', color: '#1a1815' }}>
        <div style={{ fontSize: 190, letterSpacing: -4, lineHeight: 1 }}>Docket</div>
        <div style={{ margin: '14px auto 0', height: 6, width: 520 * line, background: ACCENT, borderRadius: 3 }} />
        <div style={{ marginTop: 36, fontSize: 56, fontFamily: 'Segoe UI, Inter, sans-serif', color: '#57534e' }}>
          Support you can trust.
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Demo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: BG }}>
      {plan.map((p, i) => (
        <Sequence key={p.id} from={starts[i]} durationInFrames={p.frames}>
          <SceneFrame p={p} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const SceneFrame: React.FC<{ p: (typeof plan)[number] }> = ({ p }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 6, p.frames - 6, p.frames], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{ opacity, background: BG }}>
      {p.id === 's8' ? <Outro /> : <Footage p={p} />}
      {p.id === 's8' ? null : <Captions id={p.id} cues={p.cues} />}
      <Sequence from={Math.round(LEAD * FPS)}>
        <Audio src={staticFile(`audio/${p.id}.mp3`)} />
      </Sequence>
    </AbsoluteFill>
  );
};


