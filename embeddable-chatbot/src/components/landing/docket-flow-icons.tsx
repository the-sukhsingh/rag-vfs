import type { ReactNode } from 'react'

// The flowchart's icon set. One family drawn for it: a 24 grid with a 2px
// margin, a 1.5px stroke, round caps and joins, 2px corners on every frame, one
// colour (currentColor). Shown at 24px (20px in cards), never scaled off-grid
// and never set in a tile.

export type FlowIconProps = { size?: 20 | 24; className?: string }

function Glyph({ size = 24, className, children }: FlowIconProps & { children: ReactNode }) {
  return (
    <svg
      className={`di${className ? ` ${className}` : ''}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

/** A page with an arrow going up into it. */
export function IconUpload(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <path d="M14 2.75H7a2 2 0 0 0-2 2v14.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.75z" />
      <path d="M14 2.75v3a2 2 0 0 0 2 2h3" />
      <path d="M12 17.5v-6M9.5 14l2.5-2.5 2.5 2.5" />
    </Glyph>
  )
}

/** A file with a line-number gutter. */
export function IconLines(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <rect x="3.75" y="3.75" width="16.5" height="16.5" rx="2" />
      <path d="M8.5 3.75v16.5" />
      <path d="M11.75 8.5h5M11.75 12h3.5M11.75 15.5h5" />
    </Glyph>
  )
}

/** A memory chip. */
export function IconMemory(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <rect x="6.25" y="6.25" width="11.5" height="11.5" rx="2" />
      <rect x="9.75" y="9.75" width="4.5" height="4.5" rx=".75" />
      <path d="M9.75 2.75v3.5M14.25 2.75v3.5M9.75 17.75v3.5M14.25 17.75v3.5M2.75 9.75h3.5M2.75 14.25h3.5M17.75 9.75h3.5M17.75 14.25h3.5" />
    </Glyph>
  )
}

/** A chat bubble with a written question. */
export function IconAsk(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <path d="M6.75 3.75h10.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-5.5l-4.5 3.75v-3.75h-.5a2 2 0 0 1-2-2v-8.5a2 2 0 0 1 2-2z" />
      <path d="M8.5 8.5h7M8.5 12h4.5" />
    </Glyph>
  )
}

/** A shield with a tick. */
export function IconScreen(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <path d="M12 3 19.25 5.75v5.5c0 4.5-3 7.75-7.25 9.5-4.25-1.75-7.25-5-7.25-9.5v-5.5z" />
      <path d="M9 12l2.25 2.25L15.25 10" />
    </Glyph>
  )
}

/** A lens over two lines of text. */
export function IconRetrieve(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <circle cx="10.5" cy="10.5" r="6.75" />
      <path d="M15.5 15.5l5 5" />
      <path d="M7.75 9h5.5M7.75 12h3.5" />
    </Glyph>
  )
}

/** Lines of an answer, two of them bracketed as the cited range. */
export function IconCite(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <path d="M3.75 5.5h11M3.75 10h9M3.75 14.5h11M3.75 19h6" />
      <path d="M17.5 8.25h2.75v8h-2.75" />
    </Glyph>
  )
}

/** A page with a tick over its corner. */
export function IconCheck(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <path d="M12.5 20.25H6.75a2 2 0 0 1-2-2V4.75a2 2 0 0 1 2-2h8.5a2 2 0 0 1 2 2v7" />
      <path d="M8.25 7.25h5.5M8.25 10.75h3.5" />
      <circle cx="17.25" cy="17.25" r="4" />
      <path d="M15.5 17.25l1.25 1.25 2.25-2.5" />
    </Glyph>
  )
}

/** A dial with its needle past the mark. */
export function IconScore(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <path d="M3.75 17.5a8.25 8.25 0 0 1 16.5 0" />
      <path d="M12 9.25v1.5M6.17 11.67l1.06 1.06M17.83 11.67l-1.06 1.06" />
      <path d="M12 17.5l3.75-4.75" />
      <path d="M3.75 20.75h16.5" />
    </Glyph>
  )
}

/** A ring with a tick: the answer that passed. */
export function IconVerified(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M8.5 12.25l2.5 2.5 4.75-5" />
    </Glyph>
  )
}

/** A chat bubble with three dots: your own message. */
export function IconFallback(p: FlowIconProps) {
  return (
    <Glyph {...p}>
      <path d="M17.25 3.75H6.75a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h5.5l4.5 3.75v-3.75h.5a2 2 0 0 0 2-2v-8.5a2 2 0 0 0-2-2z" />
      <path d="M8.5 10h.01M12 10h.01M15.5 10h.01" strokeWidth={2} />
    </Glyph>
  )
}
