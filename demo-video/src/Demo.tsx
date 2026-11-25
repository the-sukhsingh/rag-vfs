import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  staticFile,
} from 'remotion';
import { Audio } from '@remotion/media';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { SCENES, type SceneSpec } from './script';
import { AUDIO_MANIFEST } from './audio-manifest';
import { Subtitles } from './components/Subtitles';
import { LightCanvas, EditorialHeader } from './components/EditorialHeader';
import { WindowFrame, type CameraKeyframe } from './components/WindowFrame';
import { StickyNote, FloatingPill, KeycapGroup } from './components/Satellites';
import {
  Scene1Intro,
  Scene2Problem,
  Scene3Architecture,
  Scene12Outro,
} from './components/MotionScenes';

export const FPS = 30;
const LEAD_SEC = 0.3;
const TAIL_SEC = 0.55;
const TRANSITION_FRAMES = 12;

interface ClipBinding {
  file: string;
  playbackRate: number;
  weight?: number;
  camera: CameraKeyframe;
  url: string;
  appTitle: string;
  badge?: { text: string; color: string };
}

const CLIP_PLAN: Record<string, ClipBinding[]> = {
  s4_docket_home: [
    {
      file: 'clips/s4_docket_home.mp4',
      playbackRate: 1.35,
      camera: { from: 0.15, to: 0.8, scale: 1.18, ox: 58, oy: 38 },
      url: 'http://localhost:3002',
      appTitle: 'Docket · Verified Support Chatbot',
      badge: { text: 'Port 3002 · Live', color: '#10b981' },
    },
  ],
  s5_docket_dashboard: [
    {
      file: 'clips/s5_docket_dashboard.mp4',
      playbackRate: 1.1,
      camera: { from: 0.18, to: 0.65, scale: 1.25, ox: 36, oy: 24 },
      url: 'http://localhost:3002/dashboard',
      appTitle: 'Docket Dashboard · VFS Inspector',
      badge: { text: '226 Queries Logged', color: '#10b981' },
    },
  ],
  s6_docket_chat: [
    {
      file: 'clips/s6_docket_chat.mp4',
      playbackRate: 1.0,
      camera: { from: 0.25, to: 0.72, scale: 1.32, ox: 50, oy: 74 },
      url: 'http://localhost:3002/chat',
      appTitle: 'Docket Interactive Chat',
      badge: { text: 'Verified Proof Badge', color: '#10b981' },
    },
  ],
  s7_docket_dev: [
    {
      file: 'clips/s7a_docket_docs.mp4',
      playbackRate: 1.2,
      weight: 0.5,
      camera: { from: 0.15, to: 0.85, scale: 1.2, ox: 46, oy: 44 },
      url: 'http://localhost:3002/docs',
      appTitle: 'Docket Developer SDK & API',
      badge: { text: '1-Line Embed', color: '#0284c7' },
    },
    {
      file: 'clips/s7b_docket_logs.mp4',
      playbackRate: 1.4,
      weight: 0.5,
      camera: { from: 0.15, to: 0.85, scale: 1.2, ox: 45, oy: 34 },
      url: 'http://localhost:3002/logs',
      appTitle: 'Docket Real-Time Audit Logs',
      badge: { text: 'Telemetry', color: '#0284c7' },
    },
  ],
  s8_quorum_home: [
    {
      file: 'clips/s8_quorum_home.mp4',
      playbackRate: 0.98,
      camera: { from: 0.15, to: 0.8, scale: 1.16, ox: 50, oy: 40 },
      url: 'http://localhost:3001',
      appTitle: 'Quorum · Autonomous Hackathon Reviewer',
      badge: { text: 'Port 3001 · Live', color: '#1E66F5' },
    },
  ],
  s9_quorum_hackathons: [
    {
      file: 'clips/s9_quorum_hackathons.mp4',
      playbackRate: 2.85,
      camera: { from: 0.25, to: 0.82, scale: 1.2, ox: 44, oy: 42 },
      url: 'http://localhost:3001/hackathons',
      appTitle: 'Quorum Hackathon Directory & Judges',
      badge: { text: '5 AI Judges', color: '#1E66F5' },
    },
  ],
  s10_quorum_scorecard: [
    {
      file: 'clips/s10_quorum_scorecard.mp4',
      playbackRate: 1.3,
      camera: { from: 0.2, to: 0.78, scale: 1.28, ox: 46, oy: 52 },
      url: 'http://localhost:3001/scorecard',
      appTitle: 'Quorum Scorecard · Repo Line Proofs',
      badge: { text: 'Score: 74 / 100', color: '#1E66F5' },
    },
  ],
  s11_quorum_arena: [
    {
      file: 'clips/s11a_quorum_board.mp4',
      playbackRate: 1.25,
      weight: 0.44,
      camera: { from: 0.15, to: 0.8, scale: 1.2, ox: 48, oy: 46 },
      url: 'http://localhost:3001/leaderboard',
      appTitle: 'Quorum Deterministic Leaderboard',
      badge: { text: 'Arena Mode', color: '#1E66F5' },
    },
    {
      file: 'clips/s11b_quorum_org.mp4',
      playbackRate: 3.05,
      weight: 0.56,
      camera: { from: 0.15, to: 0.85, scale: 1.18, ox: 50, oy: 42 },
      url: 'http://localhost:3001/organizer',
      appTitle: 'Quorum Organizer Controls & Billing',
      badge: { text: 'Dodo Payments', color: '#f59e0b' },
    },
  ],
};

interface SceneEditorialMeta {
  category: string;
  title: string;
  subtitle: string;
  accent: string;
}

const SCENE_EDITORIAL: Record<string, SceneEditorialMeta> = {
  s4_docket_home: {
    category: '02 · Docket (Port 3002)',
    title: 'Embeddable verified support chatbot.',
    subtitle: 'Zero hallucination customer support backed by in-memory POSIX file systems.',
    accent: '#10b981',
  },
  s5_docket_dashboard: {
    category: '02 · Docket (Port 3002)',
    title: 'Multi-tenant groups & in-memory docs.',
    subtitle: 'Upload Markdown or PDF docs into groups like Acme Cloud SaaS, and inspect indexed lines.',
    accent: '#10b981',
  },
  s6_docket_chat: {
    category: '02 · Docket (Port 3002)',
    title: 'Verified line citations. Or honest refusal.',
    subtitle: 'Ask about refund policies to see verified badges — or ask undocumented questions for zero-guess fallback.',
    accent: '#10b981',
  },
  s7_docket_dev: {
    category: '02 · Docket (Port 3002)',
    title: 'One-line script tag, SDK, & audit logs.',
    subtitle: 'Integrate into any website in seconds, with full query latency, token usage, and billing.',
    accent: '#0284c7',
  },
  s8_quorum_home: {
    category: '03 · Quorum (Port 3001)',
    title: 'Autonomous hackathon reviewer.',
    subtitle: 'Grounds every project score in real repository code — never marketing claims.',
    accent: '#1E66F5',
  },
  s9_quorum_hackathons: {
    category: '03 · Quorum (Port 3001)',
    title: 'Configure AI judges & submit repositories.',
    subtitle: 'GitHub repos are cloned and mounted directly into isolated in-memory VFS sandboxes.',
    accent: '#1E66F5',
  },
  s10_quorum_scorecard: {
    category: '03 · Quorum (Port 3001)',
    title: 'Clickable line proofs on every scorecard.',
    subtitle: 'Streams code analysis, demo checks, and fact-checking linked to exact lines in the repo.',
    accent: '#1E66F5',
  },
  s11_quorum_arena: {
    category: '03 · Quorum (Port 3001)',
    title: 'Blind arena brackets & organizer controls.',
    subtitle: 'Deterministic leaderboard merges AI evaluations with public voting and Dodo Payments.',
    accent: '#1E66F5',
  },
};

const SCENE_FRAMES = SCENES.map((scene) => {
  const audioDur = AUDIO_MANIFEST[scene.id as keyof typeof AUDIO_MANIFEST].audioDuration;
  const extraHold = scene.kind === 'outro' ? 1.0 : 0;
  return Math.ceil((LEAD_SEC + audioDur + TAIL_SEC + extraHold) * FPS);
});

export const TOTAL_FRAMES =
  SCENE_FRAMES.reduce((sum, f) => sum + f, 0) - (SCENES.length - 1) * TRANSITION_FRAMES;

const VideoSceneBody: React.FC<{ sceneId: string; totalFrames: number }> = ({
  sceneId,
  totalFrames,
}) => {
  const clips = CLIP_PLAN[sceneId] ?? [];
  if (clips.length === 0) return null;

  if (clips.length === 1) {
    const c = clips[0];
    return (
      <WindowFrame
        clipFile={c.file}
        playbackRate={c.playbackRate}
        url={c.url}
        appTitle={c.appTitle}
        camera={c.camera}
        durationInFrames={totalFrames}
        badge={c.badge}
      />
    );
  }

  const totalWeight = clips.reduce((s, c) => s + (c.weight ?? 1 / clips.length), 0);
  let cursor = 0;

  return (
    <AbsoluteFill>
      {clips.map((clip, idx) => {
        const from = cursor;
        const w = (clip.weight ?? 1 / clips.length) / totalWeight;
        const dur = idx === clips.length - 1 ? totalFrames - from : Math.round(totalFrames * w);
        cursor += dur;
        return (
          <Sequence key={clip.file} from={from} durationInFrames={dur}>
            <WindowFrame
              clipFile={clip.file}
              playbackRate={clip.playbackRate}
              url={clip.url}
              appTitle={clip.appTitle}
              camera={clip.camera}
              durationInFrames={dur}
              badge={clip.badge}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const VideoSatellitesOverlay: React.FC<{ sceneId: string }> = ({ sceneId }) => {
  if (sceneId === 's4_docket_home') {
    return (
      <>
        <StickyNote
          color="yellow"
          title="Docket Chatbot"
          items={['Embed anywhere via 1 line', 'Multi-tenant bot groups', 'Zero-guess honest fallback']}
          angle={-3}
          delaySec={0.4}
          x={40}
          y={630}
          width={260}
        />
        <FloatingPill
          label="Architecture"
          value="Line-Verified RAG"
          accent="#10b981"
          delaySec={1.2}
          x={1580}
          y={110}
        />
      </>
    );
  }

  if (sceneId === 's5_docket_dashboard') {
    return (
      <>
        <StickyNote
          color="green"
          title="Acme Cloud SaaS"
          items={['acme-onboarding.md', 'acme-support-policy.md', '226 live queries logged']}
          angle={2.5}
          delaySec={0.5}
          x={40}
          y={630}
          width={260}
        />
        <FloatingPill
          label="Storage Engine"
          value="In-Memory VFS"
          accent="#0284c7"
          delaySec={1.4}
          x={1580}
          y={110}
        />
      </>
    );
  }

  if (sceneId === 's6_docket_chat') {
    return (
      <>
        <StickyNote
          color="yellow"
          title="Refund Policy Query"
          items={['Line 14-22 verified', 'Exact policy citation badge']}
          angle={-2}
          delaySec={0.4}
          x={40}
          y={630}
          width={260}
        />
        <StickyNote
          color="pink"
          title="Undocumented Query"
          items={['No matching policy lines', 'Refuses to hallucinate / Escalates']}
          angle={3}
          delaySec={5.2}
          x={1620}
          y={630}
          width={260}
        />
      </>
    );
  }

  if (sceneId === 's7_docket_dev') {
    return (
      <>
        <KeycapGroup
          keys={['<', 'script', '>']}
          label="1-Line Embed"
          delaySec={0.4}
          x={60}
          y={640}
        />
        <FloatingPill
          label="Observability"
          value="Tokens · Latency · Cost"
          accent="#0284c7"
          delaySec={4.2}
          x={1580}
          y={110}
        />
      </>
    );
  }

  if (sceneId === 's8_quorum_home') {
    return (
      <>
        <StickyNote
          color="blue"
          title="Quorum Reviewer"
          items={['5 weighted AI judges', 'Repo-grounded scoring', 'Arena public voting']}
          angle={-2.5}
          delaySec={0.4}
          x={40}
          y={630}
          width={260}
        />
        <FloatingPill
          label="Scoring Mode"
          value="Repo-Grounded"
          accent="#1E66F5"
          delaySec={1.2}
          x={1580}
          y={110}
        />
      </>
    );
  }

  if (sceneId === 's9_quorum_hackathons') {
    return (
      <>
        <StickyNote
          color="yellow"
          title="VFS Sandbox"
          items={['Isolated POSIX memory', 'Zero disk footprint', 'Subword indexation']}
          angle={2}
          delaySec={0.5}
          x={40}
          y={630}
          width={260}
        />
        <FloatingPill
          label="Evaluation Panel"
          value="5 AI Judges"
          accent="#1E66F5"
          delaySec={1.6}
          x={1580}
          y={110}
        />
      </>
    );
  }

  if (sceneId === 's10_quorum_scorecard') {
    return (
      <>
        <StickyNote
          color="green"
          title="Repo Line Proofs"
          items={['auth.ts:24 verified', 'prisma.schema:18 verified', 'Click to inspect in VFS']}
          angle={-3}
          delaySec={0.4}
          x={40}
          y={630}
          width={260}
        />
        <FloatingPill
          label="Fact Checks"
          value="15 / 19 Verified"
          accent="#10b981"
          delaySec={1.6}
          x={1580}
          y={110}
        />
      </>
    );
  }

  if (sceneId === 's11_quorum_arena') {
    return (
      <>
        <StickyNote
          color="pink"
          title="Arena Mode"
          items={['Head-to-head AI match', 'Public community votes', 'Dodo billing integration']}
          angle={2.5}
          delaySec={0.5}
          x={40}
          y={630}
          width={260}
        />
        <FloatingPill
          label="Monetization"
          value="Dodo Payments"
          accent="#f59e0b"
          delaySec={3.8}
          x={1580}
          y={110}
        />
      </>
    );
  }

  return null;
};

const SceneView: React.FC<{
  scene: SceneSpec;
  index: number;
  durationInFrames: number;
}> = ({ scene, durationInFrames }) => {
  const audioEntry = AUDIO_MANIFEST[scene.id as keyof typeof AUDIO_MANIFEST];
  const editorial = SCENE_EDITORIAL[scene.id];

  return (
    <AbsoluteFill style={{ background: '#faf8f4' }}>
      {/* Font imports for editorial serif & sans */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap');
      `}</style>

      {scene.id === 's1_intro' && <Scene1Intro />}
      {scene.id === 's2_problem' && <Scene2Problem />}
      {scene.id === 's3_architecture' && <Scene3Architecture />}
      {scene.id === 's12_outro' && <Scene12Outro />}

      {scene.kind === 'video' && (
        <AbsoluteFill>
          <LightCanvas />

          {editorial && (
            <EditorialHeader
              category={editorial.category}
              title={editorial.title}
              subtitle={editorial.subtitle}
              accent={editorial.accent}
              delaySec={0.1}
            />
          )}

          <VideoSceneBody sceneId={scene.id} totalFrames={durationInFrames} />
          <VideoSatellitesOverlay sceneId={scene.id} />
        </AbsoluteFill>
      )}

      {scene.kind !== 'outro' && (
        <Subtitles
          cues={audioEntry.cues}
          leadSec={LEAD_SEC}
          position={scene.subtitlePosition ?? 'bottom'}
        />
      )}

      <Sequence from={Math.round(LEAD_SEC * FPS)}>
        <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Demo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#faf8f4' }}>
      <TransitionSeries>
        {SCENES.map((scene, idx) => {
          const duration = SCENE_FRAMES[idx];
          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={duration}>
                <SceneView scene={scene} index={idx} durationInFrames={duration} />
              </TransitionSeries.Sequence>
              {idx < SCENES.length - 1 && (
                <TransitionSeries.Transition
                  presentation={fade()}
                  timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
