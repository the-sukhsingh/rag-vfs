import React from "react";

/**
 * Bespoke Duotone Minimal Icons for the 6 Evaluation Disciplines
 * Designed with precise hairline strokes, filled secondary surfaces, and optical alignment.
 */

interface IconProps {
  className?: string;
}

// 1. Authentication & Token Rotation
export function DuoAuthTokenIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Translucent Shield Backplate */}
      <path
        d="M 8 1.5 L 13.5 3.5 V 7.5 C 13.5 11 8 14.5 8 14.5 C 8 14.5 2.5 11 2.5 7.5 V 3.5 L 8 1.5 Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Keyhole / Token Node */}
      <circle cx="8" cy="6.5" r="1.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M 8 8 V 10.5 M 8 9.5 H 9.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 2. Route Protection & Role Guards
export function DuoRouteGuardIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Lock Shackle */}
      <path
        d="M 5 6.5 V 4.5 C 5 2.8 6.3 1.5 8 1.5 C 9.7 1.5 11 2.8 11 4.5 V 6.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Lock Body */}
      <rect
        x="3"
        y="6.5"
        width="10"
        height="8"
        rx="2"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Keyhole */}
      <circle cx="8" cy="10" r="1" fill="currentColor" />
      <line x1="8" y1="11" x2="8" y2="12.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

// 3. Booking Concurrency & Mutex Locks
export function DuoConcurrencyLockIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* CPU Silicon Die */}
      <rect
        x="3.5"
        y="3.5"
        width="9"
        height="9"
        rx="2"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* External Micro-pins */}
      <line x1="5.5" y1="1.5" x2="5.5" y2="3.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="10.5" y1="1.5" x2="10.5" y2="3.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="5.5" y1="12.5" x2="5.5" y2="14.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="10.5" y1="12.5" x2="10.5" y2="14.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="1.5" y1="5.5" x2="3.5" y2="5.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="1.5" y1="10.5" x2="3.5" y2="10.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="12.5" y1="5.5" x2="14.5" y2="5.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="12.5" y1="10.5" x2="14.5" y2="10.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      {/* Parallel Atomic Threads */}
      <path
        d="M 6 6.5 H 10 M 6 9.5 H 10"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 4. Code Architecture & Decoupled Layers
export function DuoArchitectureLayersIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Top Layer */}
      <path
        d="M 8 1.5 L 14 4.5 L 8 7.5 L 2 4.5 Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Middle Layer */}
      <path
        d="M 2.5 8 L 8 10.75 L 13.5 8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottom Layer */}
      <path
        d="M 2.5 11.5 L 8 14.25 L 13.5 11.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// 5. Starter Extension & Database Schema Migration
export function DuoMigrationSchemaIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Database Cylinder Top */}
      <ellipse
        cx="8"
        cy="4"
        rx="5.5"
        ry="2.2"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Cylinder Walls */}
      <path
        d="M 2.5 4 V 11.5 C 2.5 12.8 5 13.8 8 13.8 C 11 13.8 13.5 12.8 13.5 11.5 V 4"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Middle Ridge */}
      <path
        d="M 2.5 7.7 C 2.5 9 5 10 8 10 C 11 10 13.5 9 13.5 7.7"
        stroke="currentColor"
        strokeWidth="1"
      />
      {/* Migration Delta Sign */}
      <line x1="8" y1="10.8" x2="8" y2="12.6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <line x1="7.1" y1="11.7" x2="8.9" y2="11.7" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

// 6. Frontend SPA State & Hydration Store
export function DuoFrontendStoreIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Store Container Frame */}
      <rect
        x="2.5"
        y="2.5"
        width="11"
        height="11"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Reactive State Nodes */}
      <circle cx="5.5" cy="6" r="1.25" fill="currentColor" />
      <circle cx="10.5" cy="6" r="1.25" fill="currentColor" />
      <circle cx="8" cy="10" r="1.25" fill="currentColor" />
      {/* Flux Dataflow Hairline */}
      <path
        d="M 5.5 6 L 8 10 L 10.5 6"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

