import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const LightCanvas: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(circle at 50% 10%, #ffffff 0%, #faf8f4 55%, #f2ede4 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle warm ambient lighting */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 18% 25%, rgba(254, 240, 138, 0.15) 0%, transparent 45%), radial-gradient(circle at 82% 75%, rgba(186, 230, 253, 0.14) 0%, transparent 45%)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  );
};

export interface EditorialHeaderProps {
  category?: string;
  title: string;
  subtitle?: string;
  accent?: string;
  delaySec?: number;
}

export const EditorialHeader: React.FC<EditorialHeaderProps> = ({
  category,
  title,
  subtitle,
  accent = '#d95a2b',
  delaySec = 0.1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - Math.round(delaySec * fps)),
    fps,
    config: { damping: 20, stiffness: 140 },
  });

  const slideY = interpolate(enter, [0, 1], [18, 0]);
  const blur = interpolate(enter, [0, 1], [4, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 22,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        transform: `translateY(${slideY}px)`,
        filter: `blur(${blur}px)`,
        opacity: enter,
        zIndex: 50,
        pointerEvents: 'none',
        padding: '0 40px',
      }}
    >
      {category && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '3px 12px',
            borderRadius: 999,
            background: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid rgba(0, 0, 0, 0.08)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            fontSize: 11,
            fontWeight: 700,
            color: accent,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            fontFamily:
              'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            marginBottom: 6,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: accent,
            }}
          />
          {category}
        </div>
      )}

      <h2
        style={{
          margin: 0,
          fontFamily:
            "'Newsreader', 'Instrument Serif', 'Playfair Display', Georgia, Cambria, 'Times New Roman', serif",
          fontSize: 48,
          fontWeight: 600,
          letterSpacing: '-0.025em',
          lineHeight: 1.08,
          color: '#1c1917',
          textShadow: '0 1px 2px rgba(255,255,255,0.8)',
        }}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          style={{
            margin: '4px 0 0 0',
            fontFamily:
              'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            fontSize: 16,
            fontWeight: 500,
            color: '#78716c',
            maxWidth: 820,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
