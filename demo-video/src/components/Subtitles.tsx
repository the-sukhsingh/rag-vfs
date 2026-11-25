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

  const fadeIn = interpolate(
    t,
    [active.start - 0.04, active.start + 0.12],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const fadeOut = interpolate(
    t,
    [active.end + 0.02, active.end + 0.16],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const opacity = Math.min(fadeIn, fadeOut);
  const offsetY = interpolate(fadeIn, [0, 1], [6, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 140,
        right: 140,
        ...(position === 'top' ? { top: 96 } : { bottom: 24 }),
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
        opacity,
        transform: `translateY(${offsetY}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 1240,
          padding: '10px 24px',
          borderRadius: 999,
          background: 'rgba(255, 255, 255, 0.94)',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.09)',
          backdropFilter: 'blur(16px)',
          color: '#1c1917',
          fontFamily:
            'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          fontSize: 24,
          fontWeight: 600,
          lineHeight: 1.3,
          textAlign: 'center',
          letterSpacing: '-0.01em',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
