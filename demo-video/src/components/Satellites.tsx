import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface StickyNoteProps {
  color?: 'yellow' | 'green' | 'pink' | 'blue';
  title: string;
  items?: string[];
  footer?: string;
  angle?: number;
  delaySec?: number;
  x?: number;
  y?: number;
  width?: number;
}

const PALETTES = {
  yellow: {
    bg: '#fef08a',
    border: '#fde047',
    topBar: '#facc15',
    text: '#713f12',
    accent: '#854d0e',
  },
  green: {
    bg: '#bbf7d0',
    border: '#86efac',
    topBar: '#4ade80',
    text: '#14532d',
    accent: '#166534',
  },
  pink: {
    bg: '#fbcfe8',
    border: '#f472b6',
    topBar: '#ec4899',
    text: '#831843',
    accent: '#9d174d',
  },
  blue: {
    bg: '#bae6fd',
    border: '#7dd3fc',
    topBar: '#38bdf8',
    text: '#0c4a6e',
    accent: '#0369a1',
  },
};

export const StickyNote: React.FC<StickyNoteProps> = ({
  color = 'yellow',
  title,
  items,
  footer,
  angle = -2,
  delaySec = 0.4,
  x = 0,
  y = 0,
  width = 300,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - Math.round(delaySec * fps)),
    fps,
    config: { damping: 18, stiffness: 140 },
  });

  const palette = PALETTES[color];
  const slideY = interpolate(enter, [0, 1], [30, 0]);
  const scale = interpolate(enter, [0, 1], [0.92, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        borderRadius: 16,
        background: palette.bg,
        border: `1.5px solid ${palette.border}`,
        boxShadow:
          '0 20px 45px -10px rgba(60, 40, 20, 0.16), 0 8px 18px -6px rgba(0, 0, 0, 0.08)',
        transform: `translateY(${slideY}px) rotate(${angle}deg) scale(${scale})`,
        opacity: enter,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 40,
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      {/* Top shaded strip like physical sticky note */}
      <div
        style={{
          height: 18,
          background: palette.topBar,
          opacity: 0.45,
        }}
      />
      <div style={{ padding: '16px 20px 20px 20px' }}>
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: palette.text,
            letterSpacing: '-0.02em',
            lineHeight: 1.25,
          }}
        >
          {title}
        </div>

        {items && items.length > 0 && (
          <div
            style={{
              marginTop: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {items.map((it, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  color: palette.accent,
                  lineHeight: 1.35,
                }}
              >
                <span style={{ fontSize: 13, marginTop: 1 }}>✓</span>
                <span>{it}</span>
              </div>
            ))}
          </div>
        )}

        {footer && (
          <div
            style={{
              marginTop: 14,
              paddingTop: 10,
              borderTop: `1px solid ${palette.border}`,
              fontSize: 13,
              fontWeight: 700,
              color: palette.text,
              opacity: 0.85,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const KeycapGroup: React.FC<{
  keys: string[];
  label: string;
  delaySec?: number;
  x?: number;
  y?: number;
}> = ({ keys, label, delaySec = 0.5, x = 0, y = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - Math.round(delaySec * fps)),
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const slideY = interpolate(enter, [0, 1], [24, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        transform: `translateY(${slideY}px)`,
        opacity: enter,
        pointerEvents: 'none',
        zIndex: 42,
      }}
    >
      <div style={{ display: 'flex', gap: 8 }}>
        {keys.map((k) => (
          <div
            key={k}
            style={{
              minWidth: 54,
              height: 54,
              padding: '0 14px',
              borderRadius: 14,
              background: 'linear-gradient(180deg, #ffffff 0%, #f4f4f5 100%)',
              border: '1px solid #e4e4e7',
              boxShadow:
                '0 6px 0 #d4d4d8, 0 10px 18px rgba(0, 0, 0, 0.12), inset 0 1px 0 #ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily:
                'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
              fontSize: 18,
              fontWeight: 700,
              color: '#27272a',
            }}
          >
            {k}
          </div>
        ))}
      </div>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#71717a',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const FloatingPill: React.FC<{
  label: string;
  value: string;
  accent?: string;
  delaySec?: number;
  x?: number;
  y?: number;
  angle?: number;
}> = ({
  label,
  value,
  accent = '#10b981',
  delaySec = 0.4,
  x = 0,
  y = 0,
  angle = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - Math.round(delaySec * fps)),
    fps,
    config: { damping: 20, stiffness: 150 },
  });

  const slideY = interpolate(enter, [0, 1], [20, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        padding: '12px 20px',
        borderRadius: 16,
        background: '#ffffff',
        border: '1px solid rgba(0,0,0,0.08)',
        boxShadow:
          '0 20px 40px -10px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.04)',
        transform: `translateY(${slideY}px) rotate(${angle}deg)`,
        opacity: enter,
        pointerEvents: 'none',
        zIndex: 42,
        fontFamily: 'Inter, sans-serif',
        minWidth: 200,
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#78716c',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 22,
          fontWeight: 800,
          color: accent,
          letterSpacing: '-0.02em',
        }}
      >
        {value}
      </div>
    </div>
  );
};
