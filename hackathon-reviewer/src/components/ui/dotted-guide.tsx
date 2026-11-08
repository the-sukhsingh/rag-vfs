"use client";

import React from 'react';

export interface DottedGuideProps {
  orientation?: 'horizontal' | 'vertical';
  dotSize?: number; // Dot diameter in px (default 1.5)
  gap?: number; // Space between dots in px (default 8)
  className?: string;
  fade?: 'none' | 'top' | 'bottom' | 'both' | 'edges';
  crosshairs?: 'none' | 'start' | 'end' | 'both';
  crosshairSize?: number;
  offset?: number;
}

/**
 * DottedGuide renders an ultra-crisp vector SVG path with circular dots,
 * avoiding the ugly rectangular dashes of CSS border-dashed and browser-inconsistent border-dotted.
 */
export function DottedGuide({
  orientation = 'horizontal',
  dotSize = 1.5,
  gap = 8,
  className = 'text-slate-300 dark:text-border/70',
  fade = 'none',
  crosshairs = 'none',
  crosshairSize = 4,
}: DottedGuideProps) {
  // Optional CSS mask for smooth gradient fade
  let maskStyle: React.CSSProperties = {};
  if (fade === 'both') {
    maskStyle = {
      WebkitMaskImage: orientation === 'vertical'
        ? 'linear-gradient(to bottom, transparent 0px, black 64px, black calc(100% - 64px), transparent 100%)'
        : 'linear-gradient(to right, transparent 0px, black 64px, black calc(100% - 64px), transparent 100%)',
      maskImage: orientation === 'vertical'
        ? 'linear-gradient(to bottom, transparent 0px, black 64px, black calc(100% - 64px), transparent 100%)'
        : 'linear-gradient(to right, transparent 0px, black 64px, black calc(100% - 64px), transparent 100%)',
    };
  } else if (fade === 'top') {
    maskStyle = {
      WebkitMaskImage: orientation === 'vertical'
        ? 'linear-gradient(to bottom, transparent 0px, black 64px, black 100%)'
        : 'linear-gradient(to right, transparent 0px, black 64px, black 100%)',
      maskImage: orientation === 'vertical'
        ? 'linear-gradient(to bottom, transparent 0px, black 64px, black 100%)'
        : 'linear-gradient(to right, transparent 0px, black 64px, black 100%)',
    };
  } else if (fade === 'bottom') {
    maskStyle = {
      WebkitMaskImage: orientation === 'vertical'
        ? 'linear-gradient(to bottom, black 0%, black calc(100% - 64px), transparent 100%)'
        : 'linear-gradient(to right, black 0%, black calc(100% - 64px), transparent 100%)',
      maskImage: orientation === 'vertical'
        ? 'linear-gradient(to bottom, black 0%, black calc(100% - 64px), transparent 100%)'
        : 'linear-gradient(to right, black 0%, black calc(100% - 64px), transparent 100%)',
    };
  }

  if (orientation === 'vertical') {
    return (
      <div
        className={`pointer-events-none select-none overflow-visible ${className}`}
        style={maskStyle}
        aria-hidden="true"
      >
        <svg
          className="w-4 h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <line
            x1="8"
            y1="0"
            x2="8"
            y2="100%"
            stroke="currentColor"
            strokeWidth={dotSize}
            strokeDasharray={`0 ${gap}`}
            strokeLinecap="round"
          />

          {/* Optional Crosshair Marks */}
          {(crosshairs === 'start' || crosshairs === 'both') && (
            <path
              d={`M ${8 - crosshairSize} 0 L ${8 + crosshairSize} 0 M 8 ${-crosshairSize} L 8 ${crosshairSize}`}
              stroke="currentColor"
              strokeWidth="1"
            />
          )}
          {(crosshairs === 'end' || crosshairs === 'both') && (
            <path
              d={`M ${8 - crosshairSize} 100% L ${8 + crosshairSize} 100% M 8 calc(100% - ${crosshairSize}px) L 8 calc(100% + ${crosshairSize}px)`}
              stroke="currentColor"
              strokeWidth="1"
            />
          )}
        </svg>
      </div>
    );
  }

  // Horizontal orientation
  return (
    <div
      className={`w-full pointer-events-none select-none overflow-visible flex items-center justify-center ${className}`}
      style={maskStyle}
      aria-hidden="true"
    >
      <svg
        className="w-full h-4 overflow-visible"
        preserveAspectRatio="none"
      >
        <line
          x1="0"
          y1="8"
          x2="100%"
          y2="8"
          stroke="currentColor"
          strokeWidth={dotSize}
          strokeDasharray={`0 ${gap}`}
          strokeLinecap="round"
        />

        {/* Optional Crosshair Marks at edges */}
        {(crosshairs === 'start' || crosshairs === 'both') && (
          <path
            d={`M 0 ${8 - crosshairSize} L 0 ${8 + crosshairSize} M ${-crosshairSize} 8 L ${crosshairSize} 8`}
            stroke="currentColor"
            strokeWidth="1"
          />
        )}
        {(crosshairs === 'end' || crosshairs === 'both') && (
          <path
            d={`M 100% ${8 - crosshairSize} L 100% ${8 + crosshairSize} M calc(100% - ${crosshairSize}px) 8 L calc(100% + ${crosshairSize}px) 8`}
            stroke="currentColor"
            strokeWidth="1"
          />
        )}
      </svg>
    </div>
  );
}

