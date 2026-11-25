import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { LightCanvas, EditorialHeader } from './EditorialHeader';
import { StickyNote, KeycapGroup, FloatingPill } from './Satellites';

const SERIF_FONT =
  "'Newsreader', 'Instrument Serif', 'Playfair Display', Georgia, Cambria, 'Times New Roman', serif";
const SANS_FONT =
  'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const MONO_FONT =
  'Consolas, "JetBrains Mono", Menlo, Monaco, monospace';

export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 20, stiffness: 130 },
  });

  const cardsSpring = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 20, stiffness: 120 },
  });

  const statsSpring = spring({
    frame: Math.max(0, frame - 45),
    fps,
    config: { damping: 20, stiffness: 140 },
  });

  const connectorGrow = interpolate(frame, [25, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ fontFamily: SANS_FONT, color: '#1c1917' }}>
      <LightCanvas />

      {/* Editorial Headline */}
      <div
        style={{
          position: 'absolute',
          top: 60,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 14px',
            borderRadius: 999,
            background: '#ffffff',
            border: '1px solid rgba(217, 90, 43, 0.25)',
            boxShadow: '0 4px 12px rgba(217, 90, 43, 0.08)',
            fontSize: 12,
            fontWeight: 700,
            color: '#d95a2b',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#d95a2b',
            }}
          />
          KIROWEEN 2026 · SKELETON CREW TRACK
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: SERIF_FONT,
            fontSize: 82,
            fontWeight: 600,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            color: '#1c1917',
          }}
        >
          AI agents hallucinate. We fixed it.
        </h1>
        <p
          style={{
            margin: '10px 0 0 0',
            fontSize: 22,
            fontWeight: 500,
            color: '#78716c',
            maxWidth: 960,
          }}
        >
          Meet <span style={{ fontWeight: 700, color: '#1c1917' }}>RAG-VFS Core</span> — a hybrid retrieval engine powering two live production apps.
        </p>
      </div>

      {/* Main Showcase Stage: Core Engine connecting Docket and Quorum */}
      <div
        style={{
          position: 'absolute',
          top: 290,
          left: 120,
          right: 120,
          display: 'grid',
          gridTemplateColumns: '1fr 0.35fr 1fr',
          alignItems: 'center',
          gap: 24,
          opacity: cardsSpring,
          transform: `scale(${interpolate(cardsSpring, [0, 1], [0.96, 1])})`,
        }}
      >
        {/* Left App: Docket (:3002) */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 22,
            border: '1px solid rgba(16, 185, 129, 0.3)',
            boxShadow:
              '0 30px 60px -15px rgba(16, 185, 129, 0.12), 0 10px 25px -10px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: 42,
              background: '#f8faf9',
              borderBottom: '1px solid rgba(0,0,0,0.06)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 16px',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f56' }} />
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffbd2e' }} />
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#27c93f' }} />
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#10b981',
                background: '#ecfdf5',
                padding: '3px 10px',
                borderRadius: 999,
                border: '1px solid #a7f3d0',
              }}
            >
              PORT 3002 · DOCKET SAAS
            </div>
          </div>
          <div style={{ padding: '24px 28px' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: '#1c1917', letterSpacing: '-0.02em' }}>
              Docket
            </div>
            <div style={{ fontSize: 15, color: '#059669', fontWeight: 600, marginTop: 4 }}>
              Embeddable Verified Support Chatbot
            </div>
            <p style={{ fontSize: 15, color: '#57534e', lineHeight: 1.45, marginTop: 10 }}>
              Multi-tenant customer support bot with line-verified citations and zero-guess honest fallback.
            </p>

            <div
              style={{
                marginTop: 18,
                padding: '12px 14px',
                borderRadius: 12,
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: '#10b981',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                ✓
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#166534' }}>
                [VERIFIED]: acme-support-policy.md#L14-L22
              </div>
            </div>
          </div>
        </div>

        {/* Center: Shared Core Engine Pill */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              padding: '16px 20px',
              borderRadius: 18,
              background: '#1c1917',
              color: '#ffffff',
              boxShadow: '0 20px 40px -10px rgba(0,0,0,0.3)',
              textAlign: 'center',
              width: '100%',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: '#ff946e', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              SHARED ENGINE
            </div>
            <div style={{ fontSize: 19, fontWeight: 800, marginTop: 4, fontFamily: MONO_FONT }}>
              rag-vfs-core
            </div>
            <div style={{ fontSize: 12, color: '#a8a29e', marginTop: 4 }}>
              In-Memory POSIX · 256d
            </div>
          </div>

          <div
            style={{
              width: `${100 * connectorGrow}%`,
              height: 3,
              background: 'linear-gradient(90deg, #10b981, #d95a2b, #1E66F5)',
              borderRadius: 2,
            }}
          />
          <div style={{ fontSize: 11, fontWeight: 800, color: '#78716c', letterSpacing: '0.1em' }}>
            POWERS BOTH
          </div>
        </div>

        {/* Right App: Quorum (:3001) */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 22,
            border: '1px solid rgba(30, 102, 245, 0.3)',
            boxShadow:
              '0 30px 60px -15px rgba(30, 102, 245, 0.12), 0 10px 25px -10px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: 42,
              background: '#f8fafc',
              borderBottom: '1px solid rgba(0,0,0,0.06)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 16px',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f56' }} />
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffbd2e' }} />
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#27c93f' }} />
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#1E66F5',
                background: '#eff6ff',
                padding: '3px 10px',
                borderRadius: 999,
                border: '1px solid #bfdbfe',
              }}
            >
              PORT 3001 · QUORUM
            </div>
          </div>
          <div style={{ padding: '24px 28px' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: '#1c1917', letterSpacing: '-0.02em' }}>
              Quorum
            </div>
            <div style={{ fontSize: 15, color: '#1E66F5', fontWeight: 600, marginTop: 4 }}>
              Autonomous Hackathon Reviewer
            </div>
            <p style={{ fontSize: 15, color: '#57534e', lineHeight: 1.45, marginTop: 10 }}>
              5 weighted AI judges evaluate real GitHub repos mounted in memory with clickable line proofs.
            </p>

            <div
              style={{
                marginTop: 18,
                padding: '12px 14px',
                borderRadius: 12,
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: '#1E66F5',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                ★
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1e40af' }}>
                Scorecard: 74/100 · 15/19 Fact Checks Grounded
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Sticky Satellites */}
      <StickyNote
        color="yellow"
        title="Zero Hallucinations"
        items={['Verified line citations', 'Honest fallback refusal']}
        angle={-4}
        delaySec={0.9}
        x={50}
        y={670}
        width={250}
      />

      <StickyNote
        color="green"
        title="100% In-Memory"
        items={['0 ms disk I/O', 'POSIX compliant tree']}
        angle={3}
        delaySec={1.2}
        x={1620}
        y={670}
        width={250}
      />

      {/* Bottom Proof Strip (Placed cleanly above subtitles) */}
      <div
        style={{
          position: 'absolute',
          top: 730,
          left: 120,
          right: 120,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 18,
          opacity: statsSpring,
          transform: `translateY(${interpolate(statsSpring, [0, 1], [16, 0])}px)`,
        }}
      >
        {[
          { label: 'Core Package', val: '@core/rag-vfs-engine', color: '#d95a2b' },
          { label: 'Production Apps', val: 'Docket & Quorum Live', color: '#10b981' },
          { label: 'Disk Latency', val: '0 ms (Virtual RAM)', color: '#1E66F5' },
          { label: 'Test Suite', val: '100% Passing Vitest', color: '#8b5cf6' },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              padding: '14px 18px',
              borderRadius: 14,
              background: '#ffffff',
              border: '1px solid rgba(0,0,0,0.07)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: '#78716c', textTransform: 'uppercase' }}>
              {s.label}
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: s.color, marginTop: 3 }}>
              {s.val}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Scene2Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 140 },
  });

  const rightEnter = spring({
    frame: Math.max(0, frame - 60),
    fps,
    config: { damping: 20, stiffness: 140 },
  });

  const tokenCount = Math.round(
    interpolate(frame, [70, 190], [1200, 48600], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    })
  );

  return (
    <AbsoluteFill style={{ fontFamily: SANS_FONT, color: '#1c1917' }}>
      <LightCanvas />

      <EditorialHeader
        category="The Core Challenge"
        title="Why pure RAG and pure VFS both fail."
        subtitle="Real-world codebases and policy documents break naive LLM architectures."
        accent="#ef4444"
        delaySec={0.1}
      />

      {/* Side-by-Side Failure Comparison Cards (punyakrit style "What you see vs What they see") */}
      <div
        style={{
          position: 'absolute',
          top: 210,
          left: 120,
          right: 120,
          bottom: 100,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 36,
        }}
      >
        {/* Failure Mode 1: Pure Vector RAG */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 24,
            border: '1.5px solid rgba(239, 68, 68, 0.3)',
            boxShadow:
              '0 30px 70px -15px rgba(239, 68, 68, 0.12), 0 8px 24px -8px rgba(0,0,0,0.06)',
            padding: 34,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: leftEnter,
            transform: `translateY(${interpolate(leftEnter, [0, 1], [30, 0])}px)`,
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: 8,
                background: '#fee2e2',
                color: '#b91c1c',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              FAILURE MODE 01
            </div>
            <h3
              style={{
                margin: '10px 0 0 0',
                fontSize: 34,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#1c1917',
              }}
            >
              Standard Vector RAG
            </h3>

            <div
              style={{
                marginTop: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              {[
                'Chunks split functions & headings mid-sentence',
                'Loses repository folder hierarchy & import context',
                'Cannot verify exact line numbers before replying',
              ].map((line) => (
                <div
                  key={line}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    fontSize: 18,
                    fontWeight: 600,
                    color: '#374151',
                    lineHeight: 1.4,
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: '#fee2e2',
                      color: '#ef4444',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    ✕
                  </span>
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: '18px 22px',
              borderRadius: 16,
              background: '#fef2f2',
              border: '1.5px solid #fecaca',
              fontFamily: MONO_FONT,
              fontSize: 16,
              color: '#991b1b',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#b91c1c' }}>
              Fatal Hallucination Example
            </div>
            <div>&quot;Acme offers a 30-day trial [policy.md#L182]&quot;</div>
            <div style={{ color: '#dc2626', fontWeight: 700 }}>
              ➔ line 182 does not exist! Customer promised wrong terms.
            </div>
          </div>
        </div>

        {/* Failure Mode 2: Pure Terminal VFS */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 24,
            border: '1.5px solid rgba(245, 158, 11, 0.35)',
            boxShadow:
              '0 30px 70px -15px rgba(245, 158, 11, 0.12), 0 8px 24px -8px rgba(0,0,0,0.06)',
            padding: 34,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: rightEnter,
            transform: `translateY(${interpolate(rightEnter, [0, 1], [30, 0])}px)`,
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: 8,
                background: '#fef3c7',
                color: '#b45309',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              FAILURE MODE 02
            </div>
            <h3
              style={{
                margin: '10px 0 0 0',
                fontSize: 34,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#1c1917',
              }}
            >
              Pure Terminal VFS
            </h3>

            <div
              style={{
                marginTop: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              {[
                'Blind sequential ls / grep across huge file trees',
                'Dozens of round-trip tool calls per simple question',
                'Explodes token costs & latency before answering',
              ].map((line) => (
                <div
                  key={line}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    fontSize: 18,
                    fontWeight: 600,
                    color: '#374151',
                    lineHeight: 1.4,
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: '#fef3c7',
                      color: '#d97706',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    !
                  </span>
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: '18px 22px',
              borderRadius: 16,
              background: '#fffbeb',
              border: '1.5px solid #fde68a',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#b45309' }}>
                Sequential Scan Cost
              </div>
              <div style={{ fontSize: 15, color: '#78350f', marginTop: 2 }}>
                24 round-trips · 18 seconds latency
              </div>
            </div>
            <div
              style={{
                fontFamily: MONO_FONT,
                fontSize: 28,
                fontWeight: 800,
                color: '#d97706',
              }}
            >
              {tokenCount.toLocaleString()} tokens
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
      sub: 'vfs.ts · 0ms disk I/O',
      desc: 'Mounts repositories & docs into an isolated in-memory POSIX tree.',
      accent: '#d95a2b',
      at: 0.1,
    },
    {
      num: '02',
      title: 'Macro Vector Index',
      sub: 'embeddings.ts · 256d',
      desc: 'Subword character tri-grams route queries to relevant files in milliseconds.',
      accent: '#0284c7',
      at: 4.8,
    },
    {
      num: '03',
      title: 'Micro VFS Tools',
      sub: 'ls · grep · cat · stat',
      desc: 'Inspects exact line slices without flooding LLM context windows.',
      accent: '#7c3aed',
      at: 10.5,
    },
    {
      num: '04',
      title: '2-Pass Verification',
      sub: 'verification.ts',
      desc: 'Auto-corrects line drift and rejects ungrounded answers before user delivery.',
      accent: '#10b981',
      at: 14.8,
    },
  ];

  const termOpacity = spring({
    frame: Math.max(0, frame - Math.round(15.5 * fps)),
    fps,
    config: { damping: 20, stiffness: 140 },
  });

  return (
    <AbsoluteFill style={{ fontFamily: SANS_FONT, color: '#1c1917' }}>
      <LightCanvas />

      <EditorialHeader
        category="The Solution"
        title="Macro vector speed. Micro line-level truth."
        subtitle="RAG-VFS Core combines fast semantic routing with strict virtual file inspection."
        accent="#10b981"
        delaySec={0.1}
      />

      {/* 4 Clean Architecture Stage Cards */}
      <div
        style={{
          position: 'absolute',
          top: 200,
          left: 120,
          right: 120,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 20,
        }}
      >
        {stages.map((st) => {
          const sp = spring({
            frame: Math.max(0, frame - Math.round(st.at * fps)),
            fps,
            config: { damping: 18, stiffness: 140 },
          });

          return (
            <div
              key={st.num}
              style={{
                background: '#ffffff',
                borderRadius: 20,
                border: `1.5px solid ${st.accent}35`,
                boxShadow:
                  '0 20px 40px -10px rgba(0,0,0,0.07), 0 4px 12px rgba(0,0,0,0.04)',
                padding: '22px 20px',
                opacity: sp,
                transform: `translateY(${interpolate(sp, [0, 1], [24, 0])}px)`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 230,
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '3px 10px',
                    borderRadius: 8,
                    background: `${st.accent}15`,
                    color: st.accent,
                    fontSize: 11,
                    fontWeight: 800,
                    fontFamily: MONO_FONT,
                  }}
                >
                  STAGE {st.num}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 22,
                    fontWeight: 800,
                    color: '#1c1917',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {st.title}
                </div>
                <div
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: 12,
                    color: '#78716c',
                    marginTop: 3,
                  }}
                >
                  {st.sub}
                </div>
              </div>

              <div
                style={{
                  fontSize: 14,
                  color: '#44403c',
                  lineHeight: 1.4,
                  marginTop: 12,
                }}
              >
                {st.desc}
              </div>
            </div>
          );
        })}
      </div>

      {/* Terminal Live Verification Proof (Clean White macOS Terminal) */}
      <div
        style={{
          position: 'absolute',
          top: 480,
          left: 120,
          right: 120,
          bottom: 90,
          background: '#ffffff',
          borderRadius: 20,
          border: '1px solid rgba(0,0,0,0.08)',
          boxShadow:
            '0 30px 60px -15px rgba(0,0,0,0.1), 0 6px 18px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          opacity: termOpacity,
          transform: `translateY(${interpolate(termOpacity, [0, 1], [20, 0])}px)`,
        }}
      >
        <div
          style={{
            height: 38,
            background: '#fafaf9',
            borderBottom: '1px solid rgba(0,0,0,0.06)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            gap: 8,
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f56' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffbd2e' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#27c93f' }} />
          <div
            style={{
              marginLeft: 12,
              fontFamily: MONO_FONT,
              fontSize: 12,
              color: '#78716c',
            }}
          >
            bash — npm run test:core
          </div>
        </div>

        <div
          style={{
            flex: 1,
            padding: '20px 28px',
            fontFamily: MONO_FONT,
            fontSize: 17,
            lineHeight: 1.6,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 8,
            background: '#fafaf9',
          }}
        >
          <div style={{ color: '#57534e' }}>$ npm run test:core</div>
          <div>
            <span style={{ color: '#0284c7', fontWeight: 700 }}>[VectorStore]</span>{' '}
            <span style={{ color: '#1c1917' }}>query=&quot;jwt authentication token&quot; → /src/auth.ts (L1-L5, score 0.311)</span>
          </div>
          <div>
            <span style={{ color: '#7c3aed', fontWeight: 700 }}>[VFS Tools]</span>{' '}
            <span style={{ color: '#1c1917' }}>cat(&quot;/pricing.md&quot;, 7, 8) → &quot;Pro plan costs $49/month&quot;</span>
          </div>
          <div>
            <span style={{ color: '#059669', fontWeight: 700 }}>[VerificationHarness]</span>{' '}
            <span style={{ color: '#047857', fontWeight: 700 }}>
              AUTO-CORRECTED → [VERIFIED: pricing.md#L7-L8] · 100% Grounding Verification Passed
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

  const enter = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 20, stiffness: 130 },
  });

  const cardsSpring = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 20, stiffness: 130 },
  });

  return (
    <AbsoluteFill
      style={{
        fontFamily: SANS_FONT,
        color: '#1c1917',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <LightCanvas />

      <div
        style={{
          textAlign: 'center',
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.95, 1])})`,
          padding: '0 60px',
        }}
      >
        {/* Centered Brand Icon Squircle (Punyakrit style) */}
        <div
          style={{
            width: 90,
            height: 90,
            borderRadius: 24,
            background: 'linear-gradient(135deg, #1c1917 0%, #292524 100%)',
            boxShadow:
              '0 20px 45px -10px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px auto',
          }}
        >
          <span style={{ fontSize: 44 }}>⚡</span>
        </div>

        <h1
          style={{
            margin: 0,
            fontFamily: SERIF_FONT,
            fontSize: 88,
            fontWeight: 700,
            letterSpacing: '-0.04em',
            lineHeight: 1.05,
            color: '#1c1917',
          }}
        >
          RAG-VFS Core
        </h1>

        <div
          style={{
            marginTop: 14,
            fontFamily: SERIF_FONT,
            fontSize: 38,
            fontStyle: 'italic',
            color: '#57534e',
          }}
        >
          Fast retrieval. Verified proof. Zero hallucinations.
        </div>

        {/* 3 Showcase Pills */}
        <div
          style={{
            marginTop: 40,
            display: 'flex',
            justifyContent: 'center',
            gap: 24,
            opacity: cardsSpring,
          }}
        >
          <div
            style={{
              padding: '20px 32px',
              borderRadius: 20,
              background: '#ffffff',
              border: '1.5px solid rgba(217, 90, 43, 0.3)',
              boxShadow: '0 16px 36px -10px rgba(217, 90, 43, 0.12)',
              minWidth: 280,
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 800, color: '#d95a2b' }}>
              RAG-VFS Core
            </div>
            <div style={{ fontSize: 15, color: '#78716c', marginTop: 4, fontWeight: 600 }}>
              Shared TypeScript Engine
            </div>
          </div>

          <div
            style={{
              padding: '20px 32px',
              borderRadius: 20,
              background: '#ffffff',
              border: '1.5px solid rgba(16, 185, 129, 0.3)',
              boxShadow: '0 16px 36px -10px rgba(16, 185, 129, 0.12)',
              minWidth: 280,
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 800, color: '#10b981' }}>
              Docket · :3002
            </div>
            <div style={{ fontSize: 15, color: '#78716c', marginTop: 4, fontWeight: 600 }}>
              Verified Support Chatbot
            </div>
          </div>

          <div
            style={{
              padding: '20px 32px',
              borderRadius: 20,
              background: '#ffffff',
              border: '1.5px solid rgba(30, 102, 245, 0.3)',
              boxShadow: '0 16px 36px -10px rgba(30, 102, 245, 0.12)',
              minWidth: 280,
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 800, color: '#1E66F5' }}>
              Quorum · :3001
            </div>
            <div style={{ fontSize: 15, color: '#78716c', marginTop: 4, fontWeight: 600 }}>
              Autonomous Reviewer
            </div>
          </div>
        </div>

        {/* CTA Button Badge */}
        <div
          style={{
            marginTop: 44,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 28px',
            borderRadius: 999,
            background: '#1c1917',
            color: '#ffffff',
            boxShadow: '0 14px 30px rgba(0,0,0,0.18)',
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '-0.01em',
          }}
        >
          <span>github.com/kiroween-2026</span>
          <span style={{ color: '#78716c' }}>·</span>
          <span style={{ color: '#ff946e' }}>Skeleton Crew Track</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
