import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface CalloutItem {
  label: string;
  value: string;
  accent?: string;
  delaySec?: number;
}

export const StatCalloutStack: React.FC<{
  items: CalloutItem[];
  corner?: 'top-right' | 'bottom-right' | 'bottom-left';
}> = ({ items, corner = 'top-right' }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const exit = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames - 4],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const posStyle: React.CSSProperties =
    corner === 'top-right'
      ? { top: 104, right: 44, alignItems: 'flex-end' }
      : corner === 'bottom-right'
        ? { bottom: 146, right: 44, alignItems: 'flex-end' }
        : { bottom: 146, left: 44, alignItems: 'flex-start' };

  return (
    <div
      style={{
        position: 'absolute',
        ...posStyle,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        pointerEvents: 'none',
        zIndex: 35,
        opacity: exit,
      }}
    >
      {items.map((item, idx) => {
        const delayFrames = Math.round((item.delaySec ?? 0.5 + idx * 0.45) * fps);
        const p = spring({
          frame: Math.max(0, frame - delayFrames),
          fps,
          config: { damping: 20, stiffness: 170 },
        });
        const x = interpolate(p, [0, 1], [corner.includes('right') ? 28 : -28, 0]);
        return (
          <div
            key={item.label}
            style={{
              opacity: p,
              translate: `${x}px 0px`,
              padding: '12px 18px',
              borderRadius: 14,
              background: 'rgba(17, 17, 20, 0.88)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.28)',
              minWidth: 230,
            }}
          >
            <div
              style={{
                fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: 'rgba(255,255,255,0.62)',
              }}
            >
              {item.label}
            </div>
            <div
              style={{
                marginTop: 4,
                fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
                fontSize: 26,
                fontWeight: 700,
                color: item.accent ?? '#fff',
                letterSpacing: '-0.02em',
              }}
            >
              {item.value}
            </div>
          </div>
        );
      })}
    </div>
  );
};
