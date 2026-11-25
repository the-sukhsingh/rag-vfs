import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Video } from '@remotion/media';

export interface CameraKeyframe {
  from: number;
  to: number;
  scale: number;
  ox: number;
  oy: number;
}

export interface WindowFrameProps {
  clipFile: string;
  playbackRate: number;
  url: string;
  appTitle: string;
  camera?: CameraKeyframe;
  durationInFrames: number;
  badge?: {
    text: string;
    color: string;
  };
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  clipFile,
  playbackRate,
  url,
  appTitle,
  camera,
  durationInFrames,
  badge,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle float entrance
  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 120 },
  });

  const floatY = interpolate(enterSpring, [0, 1], [24, 0]);
  const floatScale = interpolate(enterSpring, [0, 1], [0.97, 1]);

  // Camera zoom inside the window
  let zoomScale = 1;
  let ox = 50;
  let oy = 50;

  if (camera) {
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
    zoomScale = 1 + (camera.scale - 1) * progress;
    ox = camera.ox;
    oy = camera.oy;
  }

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 120,
        paddingBottom: 42,
      }}
    >
      {/* Outer macOS window container */}
      <div
        style={{
          width: 1540,
          height: 810,
          borderRadius: 22,
          background: '#ffffff',
          boxShadow:
            '0 40px 90px -20px rgba(45, 35, 25, 0.16), 0 16px 35px -12px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.07)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          opacity: enterSpring,
          transform: `translateY(${floatY}px) scale(${floatScale})`,
          position: 'relative',
        }}
      >
        {/* macOS Window Chrome Header */}
        <div
          style={{
            height: 46,
            background: '#fafaf9',
            borderBottom: '1px solid rgba(0,0,0,0.06)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 18px',
            gap: 16,
            userSelect: 'none',
          }}
        >
          {/* Traffic lights */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: '#ff5f56',
                border: '1px solid rgba(0,0,0,0.12)',
              }}
            />
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: '#ffbd2e',
                border: '1px solid rgba(0,0,0,0.12)',
              }}
            />
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: '#27c93f',
                border: '1px solid rgba(0,0,0,0.12)',
              }}
            />
          </div>

          {/* Browser Address Pill */}
          <div
            style={{
              flex: 1,
              maxWidth: 560,
              margin: '0 auto',
              height: 28,
              borderRadius: 8,
              background: '#f2f0eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 14px',
              gap: 8,
              fontSize: 13,
              fontFamily:
                'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
              color: '#57534e',
              border: '1px solid rgba(0,0,0,0.04)',
            }}
          >
            {/* Lock icon */}
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#78716c"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span style={{ fontWeight: 600, color: '#292524' }}>{appTitle}</span>
            <span style={{ color: '#a8a29e' }}>·</span>
            <span style={{ color: '#78716c' }}>{url}</span>
          </div>

          {/* Optional Port/Live Badge */}
          {badge && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                background: `${badge.color}15`,
                border: `1px solid ${badge.color}35`,
                color: badge.color,
                fontSize: 12,
                fontWeight: 700,
                fontFamily: 'Inter, sans-serif',
                letterSpacing: '0.04em',
              }}
            >
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: badge.color,
                }}
              />
              {badge.text}
            </div>
          )}
        </div>

        {/* Video Canvas with Camera Zoom */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            background: '#0b0c10',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              transform: `scale(${zoomScale})`,
              transformOrigin: `${ox}% ${oy}%`,
              transition: 'transform 0.05s ease-out',
            }}
          >
            <Video
              src={staticFile(clipFile)}
              playbackRate={playbackRate}
              muted
              objectFit="cover"
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
