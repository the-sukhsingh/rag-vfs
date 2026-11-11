import React from 'react';

// ============================================================================
// ELEGANT FOLDER ICON (MATCHING IMAGE 2 REFERENCE)
// ============================================================================

/** Rounded folder icon with soft colored outline and gentle translucent fill */
export function ElegantFolderIcon({
  color = 'blue',
  isOpen = false,
}: {
  color?: 'blue' | 'green' | 'pink' | 'orange' | 'neutral';
  isOpen?: boolean;
}) {
  const colorMap = {
    blue: {
      stroke: '#0284c7', // sky-600
      fill: 'rgba(56, 189, 248, 0.16)',
    },
    green: {
      stroke: '#16a34a', // emerald-600
      fill: 'rgba(74, 222, 128, 0.16)',
    },
    pink: {
      stroke: '#db2777', // pink-600
      fill: 'rgba(244, 114, 182, 0.16)',
    },
    orange: {
      stroke: '#ea580c', // orange-600
      fill: 'rgba(251, 146, 60, 0.16)',
    },
    neutral: {
      stroke: '#525252', // neutral-600
      fill: 'rgba(0, 0, 0, 0.05)',
    },
  };

  const c = colorMap[color] || colorMap.blue;

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M2.5 5.5C2.5 4.39543 3.39543 3.5 4.5 3.5H7.79289C8.32332 3.5 8.83207 3.71071 9.20711 4.08579L10.4142 5.29289C10.7893 5.66797 11.298 5.87868 11.8284 5.87868H15.5C16.6046 5.87868 17.5 6.77325 17.5 7.87868V14.5C17.5 15.6046 16.6046 16.5 15.5 16.5H4.5C3.39543 16.5 2.5 15.6046 2.5 14.5V5.5Z"
        fill={c.fill}
        stroke={c.stroke}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {isOpen && (
        <path
          d="M2.5 8.5H17.5L16 16.5H4L2.5 8.5Z"
          fill={c.fill}
          stroke={c.stroke}
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
}

// ============================================================================
// REDESIGNED DOCUMENT ICONS (MATCHING IMAGE 2: APP.TSX, VOICE MEMO, SUMMARY.MD)
// ============================================================================

/** Code document icon: folded paper sheet with code brackets </> */
export function CodeDocIcon({ isSelected }: { isSelected?: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      {/* Document boundary with folded top right corner */}
      <path
        d="M3 2.5C3 1.94772 3.44772 1.5 4 1.5H9.5L13 5V13.5C13 14.0523 12.5523 14.5 12 14.5H4C3.44772 14.5 3 14.0523 3 13.5V2.5Z"
        fill={isSelected ? '#262626' : '#f5f5f5'}
        stroke={isSelected ? '#737373' : '#a3a3a3'}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Corner fold */}
      <path
        d="M9.5 1.5V5H13"
        stroke={isSelected ? '#737373' : '#a3a3a3'}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Center </> glyph */}
      <path
        d="M5.5 8.5L4.5 9.5L5.5 10.5M10.5 8.5L11.5 9.5L10.5 10.5M8.5 7.5L7.5 11.5"
        stroke={isSelected ? '#ffffff' : '#404040'}
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Markdown document icon: folded sheet with subtle 4-point sparkle ✦ */
export function MarkdownDocIcon({ isSelected }: { isSelected?: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      {/* Document boundary with folded corner */}
      <path
        d="M3 2.5C3 1.94772 3.44772 1.5 4 1.5H9.5L13 5V13.5C13 14.0523 12.5523 14.5 12 14.5H4C3.44772 14.5 3 14.0523 3 13.5V2.5Z"
        fill={isSelected ? '#262626' : '#f5f5f5'}
        stroke={isSelected ? '#737373' : '#a3a3a3'}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Corner fold */}
      <path
        d="M9.5 1.5V5H13"
        stroke={isSelected ? '#737373' : '#a3a3a3'}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Four-point sparkle star ✦ */}
      <path
        d="M8 7L8.6 8.4L10 9L8.6 9.6L8 11L7.4 9.6L6 9L7.4 8.4L8 7Z"
        fill={isSelected ? '#ffffff' : '#525252'}
      />
      {/* Bottom subtle document line */}
      <path
        d="M5.5 12H10.5"
        stroke={isSelected ? '#a3a3a3' : '#a3a3a3'}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Audio document icon: document sheet with 4 acoustic sound bars |||| */
export function AudioDocIcon({ isSelected }: { isSelected?: boolean }) {
  const barColor = isSelected ? '#ffffff' : '#404040';
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      {/* Document sheet */}
      <path
        d="M3 2.5C3 1.94772 3.44772 1.5 4 1.5H9.5L13 5V13.5C13 14.0523 12.5523 14.5 12 14.5H4C3.44772 14.5 3 14.0523 3 13.5V2.5Z"
        fill={isSelected ? '#262626' : '#f5f5f5'}
        stroke={isSelected ? '#737373' : '#a3a3a3'}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 1.5V5H13"
        stroke={isSelected ? '#737373' : '#a3a3a3'}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* 4 acoustic waveform bars */}
      <line x1="5.5" y1="8" x2="5.5" y2="11" stroke={barColor} strokeWidth="1.2" strokeLinecap="round" />
      <line x1="7.2" y1="6.5" x2="7.2" y2="12.5" stroke={barColor} strokeWidth="1.2" strokeLinecap="round" />
      <line x1="8.8" y1="7.5" x2="8.8" y2="11.5" stroke={barColor} strokeWidth="1.2" strokeLinecap="round" />
      <line x1="10.5" y1="8.5" x2="10.5" y2="10.5" stroke={barColor} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/** PDF / Data document icon: folded sheet with structured text rules */
export function PdfDocIcon({ isSelected }: { isSelected?: boolean }) {
  const lineColor = isSelected ? '#e5e5e5' : '#525252';
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M3 2.5C3 1.94772 3.44772 1.5 4 1.5H9.5L13 5V13.5C13 14.0523 12.5523 14.5 12 14.5H4C3.44772 14.5 3 14.0523 3 13.5V2.5Z"
        fill={isSelected ? '#262626' : '#f5f5f5'}
        stroke={isSelected ? '#737373' : '#a3a3a3'}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 1.5V5H13"
        stroke={isSelected ? '#737373' : '#a3a3a3'}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <line x1="5.5" y1="8" x2="10.5" y2="8" stroke={lineColor} strokeWidth="1.1" strokeLinecap="round" />
      <line x1="5.5" y1="10.2" x2="9.5" y2="10.2" stroke={lineColor} strokeWidth="1.1" strokeLinecap="round" />
      <line x1="5.5" y1="12.2" x2="8" y2="12.2" stroke={lineColor} strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Generic / Router Document Icon */
export function GenericDocIcon({
  format,
  isSelected,
}: {
  format: string;
  isSelected?: boolean;
}) {
  const f = format.toLowerCase();
  if (f === 'json' || f === 'tsx' || f === 'ts' || f === 'js' || f === 'html' || f === 'css') {
    return <CodeDocIcon isSelected={isSelected} />;
  }
  if (f === 'md' || f === 'markdown' || f === 'txt') {
    return <MarkdownDocIcon isSelected={isSelected} />;
  }
  if (f === 'm4a' || f === 'mp3' || f === 'wav' || f === 'audio') {
    return <AudioDocIcon isSelected={isSelected} />;
  }
  return <PdfDocIcon isSelected={isSelected} />;
}

// ============================================================================
// REDESIGNED GROUPS SUBGROUP ICONS (5 SUB-ITEMS)
// ============================================================================

/** 1. Knowledge Base Icon: Clean double-stacked database/vector sheet glyph */
export function SubgroupKnowledgeIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Top cylinder / layer */}
      <ellipse cx="8" cy="4.5" rx="5.5" ry="2" stroke="currentColor" strokeWidth="1.2" />
      {/* Middle layer */}
      <path
        d="M2.5 4.5V8.5C2.5 9.6 4.96 10.5 8 10.5C11.04 10.5 13.5 9.6 13.5 8.5V4.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Bottom base layer */}
      <path
        d="M2.5 8.5V12C2.5 13.1 4.96 14 8 14C11.04 14 13.5 13.1 13.5 12V8.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 2. API Keys Icon: Sleek precision key with circular ring & dual tooth cuts */
export function SubgroupApiKeysIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Key bow ring */}
      <circle cx="5" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.2" />
      {/* Key hole */}
      <circle cx="5" cy="8" r="1.1" fill="currentColor" />
      {/* Key blade shaft & bits */}
      <path
        d="M8.2 8H14.5V10.5M11.5 8V10"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 3. Analytics Icon: Micro bar chart with trend step & baseline */
export function SubgroupAnalyticsIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Bar 1 */}
      <rect x="2.5" y="9" width="2.5" height="5" rx="0.75" fill="currentColor" />
      {/* Bar 2 */}
      <rect x="6.75" y="4.5" width="2.5" height="9.5" rx="0.75" fill="currentColor" />
      {/* Bar 3 */}
      <rect x="11" y="7" width="2.5" height="7" rx="0.75" fill="currentColor" />
    </svg>
  );
}

/** 4. Chat History Icon: Sleek conversational speech bubbles */
export function SubgroupChatHistoryIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Primary chat bubble */}
      <path
        d="M2.5 4.5C2.5 3.39543 3.39543 2.5 4.5 2.5H11.5C12.6046 2.5 13.5 3.39543 13.5 4.5V9.5C13.5 10.6046 12.6046 11.5 11.5 11.5H6.5L3.5 13.5V11.5H4.5C3.39543 11.5 2.5 10.6046 2.5 9.5V4.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Center speech dots */}
      <circle cx="5.5" cy="7" r="0.8" fill="currentColor" />
      <circle cx="8" cy="7" r="0.8" fill="currentColor" />
      <circle cx="10.5" cy="7" r="0.8" fill="currentColor" />
    </svg>
  );
}

/** 5. Usage Icon: Modern token / compute coin disc with central diamond */
export function SubgroupUsageIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Outer coin border */}
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
      {/* Inner concentric ring */}
      <circle cx="8" cy="8" r="4.2" stroke="currentColor" strokeWidth="0.9" strokeDasharray="1.5 1" />
      {/* Token diamond core */}
      <path d="M8 5.5L9.8 8L8 10.5L6.2 8L8 5.5Z" fill="currentColor" />
    </svg>
  );
}
