import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { Audio, Video } from '@remotion/media';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { SCENES, type SceneSpec } from './script';
import { AUDIO_MANIFEST } from './audio-manifest';
import { TopicHud } from './components/TopicHud';
import { Subtitles } from './components/Subtitles';
import { StatCalloutStack, type CalloutItem } from './components/StatCallout';
import {
  Scene1Intro,
  Scene2Problem,
  Scene3Architecture,
  Scene12Outro,
} from './components/MotionScenes';

export const FPS = 30;
const LEAD_SEC = 0.3;
const TAIL_SEC = 0.55;
const TRANSITION_FRAMES = 10;

interface CameraKeyframe {
  from: number;
  to: number;
  scale: number;
  ox: number;
  oy: number;
}

interface ClipBinding {
  file: string;
  playbackRate: number;
  weight?: number;
  camera: CameraKeyframe;
}

const CLIP_PLAN: Record<string, ClipBinding[]> = {
  s4_docket_home: [
    {
      file: 'clips/s4_docket_home.mp4',
      playbackRate: 1.35,
      camera: { from: 0.15, to: 0.8, scale: 1.22, ox: 58, oy: 38 },
    },
  ],
  s5_docket_dashboard: [
    {
      file: 'clips/s5_docket_dashboard.mp4',
      playbackRate: 1.1,
      camera: { from: 0.18, to: 0.65, scale: 1.32, ox: 36, oy: 24 },
    },
  ],
  s6_docket_chat: [
    {
      file: 'clips/s6_docket_chat.mp4',
      playbackRate: 1.0,
      camera: { from: 0.25, to: 0.72, scale: 1.46, ox: 50, oy: 74 },
    },
  ],
  s7_docket_dev: [
    {
      file: 'clips/s7a_docket_docs.mp4',
      playbackRate: 1.2,
      weight: 0.5,
      camera: { from: 0.15, to: 0.85, scale: 1.28, ox: 46, oy: 44 },
    },
    {
      file: 'clips/s7b_docket_logs.mp4',
      playbackRate: 1.4,
      weight: 0.5,
      camera: { from: 0.15, to: 0.85, scale: 1.26, ox: 45, oy: 34 },
    },
  ],
  s8_quorum_home: [
    {
      file: 'clips/s8_quorum_home.mp4',
      playbackRate: 0.98,
      camera: { from: 0.15, to: 0.8, scale: 1.2, ox: 50, oy: 40 },
    },
  ],
  s9_quorum_hackathons: [
    {
      file: 'clips/s9_quorum_hackathons.mp4',
      playbackRate: 2.85,
      camera: { from: 0.25, to: 0.82, scale: 1.26, ox: 44, oy: 42 },
    },
  ],
  s10_quorum_scorecard: [
    {
      file: 'clips/s10_quorum_scorecard.mp4',
      playbackRate: 1.3,
      camera: { from: 0.2, to: 0.78, scale: 1.36, ox: 46, oy: 52 },
    },
  ],
  s11_quorum_arena: [
    {
      file: 'clips/s11a_quorum_board.mp4',
      playbackRate: 1.25,
      weight: 0.44,
      camera: { from: 0.15, to: 0.8, scale: 1.28, ox: 48, oy: 46 },
    },
    {
      file: 'clips/s11b_quorum_org.mp4',
      playbackRate: 3.05,
      weight: 0.56,
      camera: { from: 0.15, to: 0.85, scale: 1.22, ox: 50, oy: 42 },
    },
  ],
};

const SCENE_CALLOUTS: Record<string, { items: CalloutItem[]; corner?: 'top-right' | 'bottom-right' | 'bottom-left' }> = {
  s4_docket_home: {
    corner: 'top-right',
    items: [
      { label: 'App 01 · Port 3002', value: 'Docket SaaS', accent: '#ff946e', delaySec: 0.4 },
      { label: 'Architecture', value: 'Line-Verified RAG', accent: '#6ee7b7', delaySec: 1.4 },
    ],
  },
  s5_docket_dashboard: {
    corner: 'top-right',
    items: [
      { label: 'Live Telemetry', value: '226+ Queries', accent: '#6ee7b7', delaySec: 0.5 },
      { label: 'Storage', value: 'In-Memory VFS', accent: '#93c5fd', delaySec: 1.6 },
    ],
  },
  s6_docket_chat: {
    corner: 'bottom-left',
    items: [
      { label: 'Covered Query', value: 'Verified Proof', accent: '#6ee7b7', delaySec: 0.8 },
      { label: 'Missing Policy', value: '0% Hallucination', accent: '#fbbf24', delaySec: 5.5 },
    ],
  },
  s7_docket_dev: {
    corner: 'top-right',
    items: [
      { label: 'Integration', value: '1-Line / SDK / REST', accent: '#ff946e', delaySec: 0.5 },
      { label: 'Observability', value: 'Tokens · Latency · Cost', accent: '#93c5fd', delaySec: 4.5 },
    ],
  },
  s8_quorum_home: {
    corner: 'top-right',
    items: [
      { label: 'App 02 · Port 3001', value: 'Quorum Reviewer', accent: '#60a5fa', delaySec: 0.4 },
      { label: 'Scoring', value: 'Repo-Grounded', accent: '#6ee7b7', delaySec: 1.5 },
    ],
  },
  s9_quorum_hackathons: {
    corner: 'top-right',
    items: [
      { label: 'Evaluation Panel', value: '5 AI Judges', accent: '#60a5fa', delaySec: 0.5 },
      { label: 'Sandbox', value: 'Isolated Repo VFS', accent: '#a78bfa', delaySec: 2.0 },
    ],
  },
  s10_quorum_scorecard: {
    corner: 'top-right',
    items: [
      { label: 'Plann · Score', value: '74 / 100', accent: '#60a5fa', delaySec: 0.5 },
      { label: 'Fact-Check', value: '15 / 19 Verified', accent: '#6ee7b7', delaySec: 2.0 },
    ],
  },
  s11_quorum_arena: {
    corner: 'top-right',
    items: [
      { label: 'Arena Mode', value: 'AI + Public Votes', accent: '#60a5fa', delaySec: 0.5 },
      { label: 'Monetization', value: 'Dodo Payments', accent: '#fbbf24', delaySec: 4.2 },
    ],
  },
};

function accentForSection(section: SceneSpec['section']) {
  if (section.startsWith('01')) return '#d95a2b';
  if (section.startsWith('02')) return '#10b981';
  if (section.startsWith('03')) return '#1E66F5';
  return '#a78bfa';
}

const SCENE_FRAMES = SCENES.map((scene) => {
  const audioDur = AUDIO_MANIFEST[scene.id as keyof typeof AUDIO_MANIFEST].audioDuration;
  const extraHold = scene.kind === 'outro' ? 1.0 : 0;
  return Math.ceil((LEAD_SEC + audioDur + TAIL_SEC + extraHold) * FPS);
});

export const TOTAL_FRAMES =
  SCENE_FRAMES.reduce((sum, f) => sum + f, 0) - (SCENES.length - 1) * TRANSITION_FRAMES;

const ZoomableVideoClip: React.FC<{
  clip: ClipBinding;
  durationInFrames: number;
}> = ({ clip, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { camera } = clip;

  const progress = interpolate(
    frame / Math.max(1, durationInFrames),
    [camera.from, camera.to],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );
  const scale = 1 + (camera.scale - 1) * progress;

  return (
    <AbsoluteFill
      style={{
        background: '#0b0c10',
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          transformOrigin: `${camera.ox}% ${camera.oy}%`,
        }}
      >
        <Video
          src={staticFile(clip.file)}
          playbackRate={clip.playbackRate}
          muted
          objectFit="cover"
          style={{ width: '100%', height: '100%' }}
        />
      </AbsoluteFill>
      {/* Subtle top vignette so HUD pill remains razor-sharp over light UI headers */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 120,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

const VideoSceneBody: React.FC<{ sceneId: string; totalFrames: number }> = ({
  sceneId,
  totalFrames,
}) => {
  const clips = CLIP_PLAN[sceneId] ?? [];
  if (clips.length === 1) {
    return <ZoomableVideoClip clip={clips[0]} durationInFrames={totalFrames} />;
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
            <ZoomableVideoClip clip={clip} durationInFrames={dur} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{
  scene: SceneSpec;
  index: number;
  durationInFrames: number;
}> = ({ scene, index, durationInFrames }) => {
  const audioEntry = AUDIO_MANIFEST[scene.id as keyof typeof AUDIO_MANIFEST];
  const callout = SCENE_CALLOUTS[scene.id];

  return (
    <AbsoluteFill style={{ background: '#0b0c10' }}>
      {scene.id === 's1_intro' && <Scene1Intro />}
      {scene.id === 's2_problem' && <Scene2Problem />}
      {scene.id === 's3_architecture' && <Scene3Architecture />}
      {scene.id === 's12_outro' && <Scene12Outro />}
      {scene.kind === 'video' && (
        <VideoSceneBody sceneId={scene.id} totalFrames={durationInFrames} />
      )}

      {callout && (
        <StatCalloutStack items={callout.items} corner={callout.corner} />
      )}

      <TopicHud
        section={scene.section}
        topic={scene.topic}
        accentColor={accentForSection(scene.section)}
        sceneIndex={index}
        totalScenes={SCENES.length}
      />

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
    <AbsoluteFill style={{ background: '#0b0c10' }}>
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
