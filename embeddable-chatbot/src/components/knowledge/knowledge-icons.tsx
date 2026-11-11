import React from 'react';

/** Rounded folder icon with soft colored outline and gentle translucent fill (matching Image 2) */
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

/** Elegant Code / TSX document icon (matching app.tsx in Image 2) */
export function CodeDocIcon({ isSelected }: { isSelected?: boolean }) {
  return (
    <div
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[9px] font-semibold tracking-tighter ${
        isSelected
          ? 'bg-neutral-800 text-neutral-200'
          : 'bg-neutral-200/80 text-neutral-700'
      }`}
    >
      &lt;/&gt;
    </div>
  );
}

/** Elegant Markdown / Doc icon with star/lines (matching Summary.md in Image 2) */
export function MarkdownDocIcon({ isSelected }: { isSelected?: boolean }) {
  return (
    <div
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
        isSelected
          ? 'bg-neutral-800 text-neutral-200'
          : 'bg-neutral-200/80 text-neutral-700'
      }`}
    >
      <svg
        width="11"
        height="11"
        viewBox="0 0 16 16"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M8 0L9.5 5.5L15 7L9.5 8.5L8 14L6.5 8.5L1 7L6.5 5.5L8 0Z" />
      </svg>
    </div>
  );
}

/** Elegant Audio / Waveform icon (matching Voice memo.m4a in Image 2) */
export function AudioDocIcon({ isSelected }: { isSelected?: boolean }) {
  return (
    <div
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
        isSelected
          ? 'bg-neutral-800 text-neutral-200'
          : 'bg-neutral-200/80 text-neutral-700'
      }`}
    >
      <div className="flex items-center gap-[1.5px] h-2.5">
        <span
          className={`w-[1.5px] h-1.5 rounded-full ${
            isSelected ? 'bg-neutral-200' : 'bg-neutral-700'
          }`}
        />
        <span
          className={`w-[1.5px] h-2.5 rounded-full ${
            isSelected ? 'bg-neutral-200' : 'bg-neutral-700'
          }`}
        />
        <span
          className={`w-[1.5px] h-2 rounded-full ${
            isSelected ? 'bg-neutral-200' : 'bg-neutral-700'
          }`}
        />
        <span
          className={`w-[1.5px] h-1 rounded-full ${
            isSelected ? 'bg-neutral-200' : 'bg-neutral-700'
          }`}
        />
      </div>
    </div>
  );
}

/** Elegant Generic Document Icon based on file extension */
export function GenericDocIcon({
  format,
  isSelected,
}: {
  format: string;
  isSelected?: boolean;
}) {
  if (format === 'json' || format === 'tsx' || format === 'ts' || format === 'js') {
    return <CodeDocIcon isSelected={isSelected} />;
  }
  if (format === 'md') {
    return <MarkdownDocIcon isSelected={isSelected} />;
  }
  if (format === 'm4a' || format === 'mp3') {
    return <AudioDocIcon isSelected={isSelected} />;
  }
  return (
    <div
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[8px] font-bold uppercase tracking-tight ${
        isSelected
          ? 'bg-neutral-800 text-neutral-200'
          : 'bg-neutral-200/80 text-neutral-700'
      }`}
    >
      {format.slice(0, 3)}
    </div>
  );
}

