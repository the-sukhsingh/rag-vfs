import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export interface TimedCue {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

interface SubtitlesProps {
  cues: readonly TimedCue[];
  leadSec: number;
  position?: 'bottom' | 'top';
}

export const Subtitles: React.FC<SubtitlesProps> = ({
  cues,
  leadSec,
  position = 'bottom',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - leadSec;

  const active = cues.find((c) => t >= c.start - 0.04 && t <= c.end + 0.16);
  if (!active) return null;

  const fadeIn = interpolate(t, [active.start - 0.04, active.start + 0.12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(t, [active.end + 0.02, active.end + 0.16], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const offsetY = interpolate(fadeIn, [0, 1], [8, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 140,
        right: 140,
        ...(position === 'top' ? { top: 96 } : { bottom: 30 }),
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 50,
        opacity,
        translate: `0px ${offsetY}px`,
      }}
    >
      <div
        style={{
          maxWidth: 1220,
          padding: '12px 26px',
          borderRadius: 14,
          background: 'rgba(14, 14, 16, 0.88)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 14px 40px rgba(0, 0, 0, 0.35)',
          color: '#fafaf9',
          fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
          fontSize: 28,
          fontWeight: 500,
          lineHeight: 1.32,
          textAlign: 'center',
          letterSpacing: '-0.01em',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
