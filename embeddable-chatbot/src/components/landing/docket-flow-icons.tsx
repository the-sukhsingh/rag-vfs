import type { ReactNode } from 'react'

// A small hairline icon set drawn for the landing flowchart. One 32px grid, one
// 1.35px stroke, round caps. Ink carries the object, a single terracotta mark
// says what Docket does to it (the same two colors as the hero's underline).
// The verdict icon takes the product's success green for the same reason a
// Verified badge does: status color means status.

export type FlowIconProps = { size?: number; className?: string }

function Icon({ size = 32, className, children }: FlowIconProps & { children: ReactNode }) {
  return (
    <svg
      className={`di${className ? ` ${className}` : ''}`}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

/** A sheet going into a tray, with the arrow that carries it in. */
export function IconUpload(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <path d="M6 22v4a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-4" />
      <path d="M10 20V6.5A1.5 1.5 0 0 1 11.5 5H18l5 5v10" />
      <path d="M18 5v4a1 1 0 0 0 1 1h4" />
      <path className="di-acc" d="M16.5 17.5v-5M14 14.8l2.5-2.8 2.5 2.8" />
    </Icon>
  )
}

/** A page with a line-number gutter. */
export function IconLines(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <rect x="7.5" y="4.5" width="17" height="23" rx="2" />
      <path d="M14.5 10.5h6M14.5 15h7.5M14.5 19.5h5M14.5 24h6.5" />
      <path className="di-acc" d="M10.5 10.5h1.2M10.5 15h1.2M10.5 19.5h1.2M10.5 24h1.2" />
    </Icon>
  )
}

/** A memory module, one chip lit. */
export function IconMemory(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <rect x="4.5" y="9.5" width="23" height="12" rx="2" />
      <rect x="8" y="12.5" width="4.5" height="6" rx=".8" />
      <rect className="di-acc" x="14" y="12.5" width="4.5" height="6" rx=".8" />
      <rect x="20" y="12.5" width="4.5" height="6" rx=".8" />
      <path d="M8.5 21.5v3M12.5 21.5v3M19.5 21.5v3M23.5 21.5v3" />
    </Icon>
  )
}

/** A visitor's chat bubble holding a question. */
export function IconAsk(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <path d="M7 6.5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H15l-5 4.5v-4.5H7a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2z" />
      <path className="di-acc" d="M13.6 11.6a2.4 2.4 0 1 1 3.6 2.1c-.9.5-1.2 1-1.2 1.9M16 17.6h.01" />
    </Icon>
  )
}

/** A shield that has passed the question. */
export function IconScreen(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <path d="M16 4.5l9 3.3v7.2c0 5.4-3.7 9.2-9 11.5-5.3-2.3-9-6.1-9-11.5V7.8z" />
      <path className="di-acc" d="M12.3 15.2l2.8 2.8 5-5.6" />
    </Icon>
  )
}

/** Lines of text with a lens over them. */
export function IconRetrieve(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <path d="M5 8.5h15M5 13.5h9.5M5 18.5h5.5" />
      <circle className="di-acc" cx="19.5" cy="17.5" r="6" />
      <path className="di-acc" d="M24 22l4 4" />
    </Icon>
  )
}

/** A written answer with its cited line marked. */
export function IconCite(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <rect x="7.5" y="4.5" width="17" height="23" rx="2" />
      <path d="M11.5 10h9M11.5 14.5h6.5M11.5 24h4" />
      <path className="di-acc" d="M11.5 19.5h6" />
      <circle className="di-acc di-dot" cx="21" cy="19.5" r="1" />
    </Icon>
  )
}

/** A page with a tick laid over its corner. */
export function IconCheck(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <rect x="5.5" y="4.5" width="16" height="21" rx="2" />
      <path d="M9.5 10h8M9.5 14.5h5" />
      <circle className="di-acc di-plate" cx="21.5" cy="21.5" r="6" />
      <path className="di-acc" d="M18.7 21.6l2.1 2.1 3.7-4.2" />
    </Icon>
  )
}

/** A dial with its needle against the threshold. */
export function IconScore(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <path d="M5 22.5a11 11 0 0 1 22 0" />
      <path d="M16 8.8v2M8.4 11.9l1.4 1.4M23.6 11.9l-1.4 1.4" />
      <path className="di-acc" d="M16 22.5l5.2-7.4" />
      <circle className="di-acc" cx="16" cy="22.5" r="1.6" />
    </Icon>
  )
}

/** A ring with a tick: the answer that passed. */
export function IconVerified(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <circle cx="16" cy="16" r="10.5" />
      <path className="di-ok" d="M11 16.5l3.6 3.6 6.6-7.4" />
    </Icon>
  )
}

/** The owner's own message, sent when a check fails. */
export function IconFallback(p: FlowIconProps) {
  return (
    <Icon {...p}>
      <path d="M7 6.5h18a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-2v4.5l-5-4.5H7a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z" />
      <path d="M11.5 14h.01M16 14h.01M20.5 14h.01" strokeWidth={2.4} />
    </Icon>
  )
}
