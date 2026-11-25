import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface TopicHudProps {
  section: string;
  topic: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
}

export const TopicHud: React.FC<TopicHudProps> = ({
  section,
  topic,
  accentColor,
  sceneIndex,
  totalScenes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 180 },
  });

  const slideY = interpolate(enter, [0, 1], [-18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const dotPulse = interpolate(frame % (2 * fps), [0, fps, 2 * fps], [0.7, 1, 0.7], {
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 34,
        left: 44,
        right: 44,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pointerEvents: 'none',
        zIndex: 40,
        opacity: enter,
        translate: `0px ${slideY}px`,
      }}
    >
      {/* Left: Section + Active Talking Point Pill */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          padding: '10px 20px',
          borderRadius: 999,
          background: 'rgba(18, 18, 20, 0.86)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.22)',
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: accentColor,
            opacity: dotPulse,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
        <span
          style={{
            fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: '0.03em',
            color: '#fff',
          }}
        >
          {section}
        </span>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 18 }}>|</span>
        <span
          style={{
            fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
            fontSize: 17,
            fontWeight: 500,
            color: 'rgba(255,255,255,0.88)',
          }}
        >
          {topic}
        </span>
      </div>

      {/* Right: Scene Step Indicator */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '10px 16px',
          borderRadius: 999,
          background: 'rgba(18, 18, 20, 0.78)',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        {Array.from({ length: totalScenes }).map((_, i) => (
          <div
            key={i}
            style={{
              width: i === sceneIndex ? 22 : 7,
              height: 7,
              borderRadius: 999,
              background: i === sceneIndex ? accentColor : i < sceneIndex ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.2)',
            }}
          />
        ))}
      </div>
    </div>
  );
};
