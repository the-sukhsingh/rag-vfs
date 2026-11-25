import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const BG = '#0b0c10';
const SURFACE = '#14161d';
const BORDER = 'rgba(255,255,255,0.11)';
const ORANGE = '#d95a2b';
const BLUE = '#1E66F5';
const EMERALD = '#10b981';
const RED = '#ef4444';

const GridBackground: React.FC<{ accent?: string }> = ({ accent = ORANGE }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 22% 18%, ${accent}22 0%, transparent 45%), radial-gradient(circle at 80% 82%, ${BLUE}1c 0%, transparent 48%), ${BG}`,
    }}
  >
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
  </AbsoluteFill>
);

export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 22, stiffness: 150 } });
  const cardsSpring = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 22, stiffness: 140 } });
  const statsSpring = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 22, stiffness: 140 } });
  const lineGrow = interpolate(frame, [28, 70], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

  const stats = [
    { k: 'Core Package', v: '@core/rag-vfs-engine' },
    { k: 'Production Apps', v: '2 Live Platforms' },
    { k: 'Disk I/O', v: '0 ms (In-Memory)' },
    { k: 'Hallucinations', v: '0% Verified Proof' },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: 'Inter, Segoe UI, system-ui, sans-serif', color: '#fff' }}>
      <GridBackground accent={ORANGE} />
      <div
        style={{
          position: 'absolute',
          inset: '104px 96px 168px 96px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top Hero */}
        <div
          style={{
            opacity: titleSpring,
            translate: `0px ${interpolate(titleSpring, [0, 1], [24, 0])}px`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 16px',
              borderRadius: 999,
              background: 'rgba(217, 90, 43, 0.16)',
              border: '1px solid rgba(217, 90, 43, 0.4)',
              color: '#ff946e',
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: '0.04em',
            }}
          >
            KIROWEEN 2026 · SKELETON CREW TRACK
          </div>
          <h1
            style={{
              margin: '18px 0 8px 0',
              fontSize: 88,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1.04,
            }}
          >
            RAG-VFS Core
          </h1>
          <p style={{ margin: 0, fontSize: 32, color: 'rgba(255,255,255,0.72)', maxWidth: 1180 }}>
            Hybrid vector routing + in-memory virtual file system powering zero-hallucination AI agents.
          </p>
        </div>

        {/* Center Monorepo Diagram */}
        <div
          style={{
            opacity: cardsSpring,
            scale: interpolate(cardsSpring, [0, 1], [0.96, 1]),
            display: 'grid',
            gridTemplateColumns: '1.1fr 0.4fr 1fr 1fr',
            alignItems: 'center',
            gap: 20,
          }}
        >
          {/* Shared Core */}
          <div
            style={{
              padding: '28px 30px',
              borderRadius: 22,
              background: 'linear-gradient(145deg, #1b1e28 0%, #12141b 100%)',
              border: `1.5px solid ${ORANGE}88`,
              boxShadow: `0 20px 50px ${ORANGE}22`,
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 700, color: '#ff946e', letterSpacing: '0.08em' }}>SHARED SKELETON</div>
            <div style={{ fontSize: 34, fontWeight: 700, marginTop: 6 }}>rag-vfs-core</div>
            <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['VirtualFileSystem', 'VectorStore', 'VerificationHarness', 'AgentTools'].map((m) => (
                <span
                  key={m}
                  style={{
                    fontSize: 15,
                    fontFamily: 'Consolas, monospace',
                    padding: '5px 11px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.07)',
                    color: '#e5e7eb',
                  }}
                >
                  {m}
                </span>
              ))}
            </div>
          </div>

          {/* Animated Connector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
            <div style={{ width: `${100 * lineGrow}%`, height: 3, background: `linear-gradient(90deg, ${ORANGE}, ${EMERALD})`, borderRadius: 2 }} />
            <div style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.1em' }}>POWERS</div>
            <div style={{ width: `${100 * lineGrow}%`, height: 3, background: `linear-gradient(90deg, ${ORANGE}, ${BLUE})`, borderRadius: 2 }} />
          </div>

          {/* App 1: Docket */}
          <div
            style={{
              padding: '26px 28px',
              borderRadius: 22,
              background: SURFACE,
              border: `1.5px solid ${EMERALD}77`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: EMERALD, letterSpacing: '0.08em' }}>APP 1 · SAAS CHATBOT</span>
              <span style={{ fontSize: 15, fontFamily: 'Consolas, monospace', color: '#9ca3af' }}>:3002</span>
            </div>
            <div style={{ fontSize: 36, fontWeight: 700, marginTop: 6 }}>Docket</div>
            <div style={{ fontSize: 19, color: 'rgba(255,255,255,0.68)', marginTop: 8, lineHeight: 1.4 }}>
              Multi-tenant embeddable chatbot with line-cited answers &amp; zero-guess fallback.
            </div>
          </div>

          {/* App 2: Quorum */}
          <div
            style={{
              padding: '26px 28px',
              borderRadius: 22,
              background: SURFACE,
              border: `1.5px solid ${BLUE}88`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#60a5fa', letterSpacing: '0.08em' }}>APP 2 · AI REVIEWER</span>
              <span style={{ fontSize: 15, fontFamily: 'Consolas, monospace', color: '#9ca3af' }}>:3001</span>
            </div>
            <div style={{ fontSize: 36, fontWeight: 700, marginTop: 6 }}>Quorum</div>
            <div style={{ fontSize: 19, color: 'rgba(255,255,255,0.68)', marginTop: 8, lineHeight: 1.4 }}>
              Autonomous multi-judge hackathon evaluator with verifiable repo line proofs.
            </div>
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            opacity: statsSpring,
            translate: `0px ${interpolate(statsSpring, [0, 1], [16, 0])}px`,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 18,
          }}
        >
          {stats.map((s) => (
            <div
              key={s.k}
              style={{
                padding: '18px 22px',
                borderRadius: 16,
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${BORDER}`,
              }}
            >
              <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.55)', fontWeight: 600 }}>{s.k}</div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene2Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEnter = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 22, stiffness: 150 } });
  const rightEnter = spring({ frame: Math.max(0, frame - 70), fps, config: { damping: 22, stiffness: 150 } });
  const tokenCount = Math.round(interpolate(frame, [85, 220], [1200, 48600], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }));
  const alertPulse = interpolate(frame % 30, [0, 15, 30], [0.55, 1, 0.55]);

  return (
    <AbsoluteFill style={{ fontFamily: 'Inter, Segoe UI, system-ui, sans-serif', color: '#fff' }}>
      <GridBackground accent={RED} />
      <div style={{ position: 'absolute', inset: '104px 96px 168px 96px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 62, fontWeight: 800, letterSpacing: '-0.03em' }}>
            Why Pure RAG &amp; Pure VFS Both Break
          </h2>
          <p style={{ margin: '10px 0 0 0', fontSize: 26, color: 'rgba(255,255,255,0.68)' }}>
            Production codebases and policy docs need structure and exact line verification.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, flex: 1 }}>
          {/* Left: Pure RAG */}
          <div
            style={{
              opacity: leftEnter,
              translate: `0px ${interpolate(leftEnter, [0, 1], [24, 0])}px`,
              padding: 34,
              borderRadius: 24,
              background: SURFACE,
              border: `1.5px solid ${RED}55`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#f87171', letterSpacing: '0.08em' }}>FAILURE MODE 01</div>
              <div style={{ fontSize: 40, fontWeight: 700, marginTop: 6 }}>Standard Vector RAG</div>
              <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  'Chunks split functions & headings mid-context',
                  'Loses repository folder hierarchy & imports',
                  'Cannot verify exact line numbers before replying',
                ].map((line) => (
                  <div key={line} style={{ fontSize: 22, color: 'rgba(255,255,255,0.8)', display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ color: '#f87171', fontWeight: 800 }}>✕</span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: '18px 22px',
                borderRadius: 14,
                background: 'rgba(239, 68, 68, 0.12)',
                border: `1px solid rgba(239, 68, 68, ${alertPulse * 0.7})`,
                fontFamily: 'Consolas, monospace',
                fontSize: 20,
                color: '#fca5a5',
              }}
            >
              Claim: &quot;Free trial is 30 days [auth.ts#L199]&quot; → HALLUCINATED
            </div>
          </div>

          {/* Right: Pure VFS */}
          <div
            style={{
              opacity: rightEnter,
              translate: `0px ${interpolate(rightEnter, [0, 1], [24, 0])}px`,
              padding: 34,
              borderRadius: 24,
              background: SURFACE,
              border: '1.5px solid rgba(245, 158, 11, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#fbbf24', letterSpacing: '0.08em' }}>FAILURE MODE 02</div>
              <div style={{ fontSize: 40, fontWeight: 700, marginTop: 6 }}>Pure Terminal VFS</div>
              <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  'Blind sequential ls / grep across huge trees',
                  'Dozens of round-trip tool calls per question',
                  'Explodes token costs & latency before answering',
                ].map((line) => (
                  <div key={line} style={{ fontSize: 22, color: 'rgba(255,255,255,0.8)', display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ color: '#fbbf24', fontWeight: 800 }}>!</span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: '18px 22px',
                borderRadius: 14,
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.45)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontFamily: 'Consolas, monospace', fontSize: 20, color: '#fde68a' }}>
                Sequential scan cost
              </span>
              <span style={{ fontFamily: 'Consolas, monospace', fontSize: 28, fontWeight: 700, color: '#fbbf24' }}>
                {tokenCount.toLocaleString()} tokens
              </span>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene3Architecture: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stages = [
    {
      num: '01',
      title: 'Virtual Workspace',
      sub: 'vfs.ts · Zero disk I/O',
      desc: 'Mounts repos & docs into an isolated POSIX in-memory tree.',
      accent: ORANGE,
      at: 0.2,
    },
    {
      num: '02',
      title: 'Macro Vector Index',
      sub: 'embeddings.ts · 256d',
      desc: 'Subword tri-gram + cosine routing pinpoints target files in ms.',
      accent: '#38bdf8',
      at: 5.5,
    },
    {
      num: '03',
      title: 'Micro VFS Tools',
      sub: 'ls · grep · cat · stat',
      desc: 'Inspects exact line slices without flooding the prompt window.',
      accent: '#a78bfa',
      at: 11.2,
    },
    {
      num: '04',
      title: '2-Pass Verification',
      sub: 'verification.ts',
      desc: 'Auto-corrects drifted line numbers or flags ungrounded claims.',
      accent: EMERALD,
      at: 15.2,
    },
  ];

  const termOpacity = spring({ frame: Math.max(0, frame - Math.round(16.2 * fps)), fps, config: { damping: 22, stiffness: 150 } });

  return (
    <AbsoluteFill style={{ fontFamily: 'Inter, Segoe UI, system-ui, sans-serif', color: '#fff' }}>
      <GridBackground accent={EMERALD} />
      <div style={{ position: 'absolute', inset: '104px 96px 168px 96px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em' }}>
              How RAG-VFS Core Solves It
            </h2>
            <p style={{ margin: '8px 0 0 0', fontSize: 24, color: 'rgba(255,255,255,0.68)' }}>
              Macro semantic speed meets micro line-level proof.
            </p>
          </div>
          <div
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              fontFamily: 'Consolas, monospace',
              fontSize: 18,
              color: '#6ee7b7',
            }}
          >
            npm run test:core → 100% PASSING
          </div>
        </div>

        {/* 4 Stage Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
          {stages.map((st) => {
            const sp = spring({ frame: Math.max(0, frame - Math.round(st.at * fps)), fps, config: { damping: 20, stiffness: 160 } });
            return (
              <div
                key={st.num}
                style={{
                  opacity: sp,
                  translate: `0px ${interpolate(sp, [0, 1], [20, 0])}px`,
                  padding: 24,
                  borderRadius: 20,
                  background: SURFACE,
                  border: `1.5px solid ${st.accent}66`,
                }}
              >
                <div style={{ fontFamily: 'Consolas, monospace', fontSize: 16, fontWeight: 700, color: st.accent }}>
                  STAGE {st.num}
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }}>{st.title}</div>
                <div style={{ fontFamily: 'Consolas, monospace', fontSize: 15, color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>
                  {st.sub}
                </div>
                <div style={{ fontSize: 19, color: 'rgba(255,255,255,0.78)', marginTop: 14, lineHeight: 1.4 }}>
                  {st.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Live Verification Proof Terminal */}
        <div
          style={{
            opacity: termOpacity,
            translate: `0px ${interpolate(termOpacity, [0, 1], [18, 0])}px`,
            flex: 1,
            padding: '24px 28px',
            borderRadius: 20,
            background: '#0d0f14',
            border: `1px solid ${BORDER}`,
            fontFamily: 'Consolas, monospace',
            fontSize: 20,
            lineHeight: 1.55,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <div style={{ color: '#9ca3af' }}>$ npm run test:core</div>
          <div>
            <span style={{ color: '#38bdf8' }}>[VectorStore]</span>{' '}
            <span style={{ color: '#e5e7eb' }}>query=&quot;jwt authentication token&quot; → /src/auth.ts (L1-L5, score 0.311)</span>
          </div>
          <div>
            <span style={{ color: '#a78bfa' }}>[VFS Tools]</span>{' '}
            <span style={{ color: '#e5e7eb' }}>cat(&quot;/pricing.md&quot;, 7, 8) → &quot;Pro plan costs $49/month&quot;</span>
          </div>
          <div>
            <span style={{ color: EMERALD }}>[VerificationHarness]</span>{' '}
            <span style={{ color: '#6ee7b7' }}>
              Auto-Corrected → [VERIFIED (Auto-Corrected): pricing.md#L7-L8] · 100% Grounding Passed
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene12Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 22, stiffness: 150 } });
  const barWidth = interpolate(frame, [16, 48], [0, 640], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

  const badges = [
    { name: 'RAG-VFS Core', sub: 'Hybrid Engine', color: ORANGE },
    { name: 'Docket · :3002', sub: 'Verified Chatbot SaaS', color: EMERALD },
    { name: 'Quorum · :3001', sub: 'Autonomous Reviewer', color: BLUE },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: 'Inter, Segoe UI, system-ui, sans-serif', color: '#fff', alignItems: 'center', justifyContent: 'center' }}>
      <GridBackground accent={BLUE} />
      <div style={{ textAlign: 'center', opacity: enter, scale: interpolate(enter, [0, 1], [0.95, 1]), padding: '0 80px' }}>
        <div style={{ fontSize: 78, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.08 }}>
          Fast Retrieval. Verified Proof.
        </div>
        <div
          style={{
            margin: '20px auto 0',
            height: 6,
            width: barWidth,
            borderRadius: 3,
            background: `linear-gradient(90deg, ${ORANGE}, ${EMERALD}, ${BLUE})`,
          }}
        />
        <div style={{ marginTop: 22, fontSize: 30, color: 'rgba(255,255,255,0.72)' }}>
          Zero hallucinations across customer support and hackathon judging.
        </div>

        <div style={{ marginTop: 46, display: 'flex', justifyContent: 'center', gap: 24 }}>
          {badges.map((b) => (
            <div
              key={b.name}
              style={{
                padding: '20px 30px',
                borderRadius: 18,
                background: SURFACE,
                border: `1.5px solid ${b.color}77`,
                minWidth: 290,
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 700, color: '#fff' }}>{b.name}</div>
              <div style={{ fontSize: 18, color: b.color, fontWeight: 600, marginTop: 4 }}>{b.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
