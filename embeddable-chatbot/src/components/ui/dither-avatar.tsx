import React, { useEffect, useRef, useState } from 'react';

interface DitherAvatarProps {
  /** Diameter in CSS pixels. */
  size?: number;
  /** Base hue (0-360). The default is the crimson from the reference. */
  hue?: number;
  /** Pixel cells across the diameter; lower is chunkier. */
  cells?: number;
  className?: string;
}

// 4x4 Bayer matrix, normalised to 0..1: the classic ordered-dither threshold map.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

function palette(hue: number): string[] {
  return [
    `hsl(${hue} 72% 24%)`, // shadow
    `hsl(${hue} 78% 44%)`, // body
    `hsl(${hue} 90% 76%)`, // highlight
  ];
}

/**
 * A lit sphere rendered as ordered-dithered pixels. Static at rest; while
 * hovered the light slowly orbits (skipped under prefers-reduced-motion).
 */
export function DitherAvatar({ size = 32, hue = 348, cells = 22, className = '' }: DitherAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const colors = palette(hue);
    const cell = Math.ceil((size * (window.devicePixelRatio || 1)) / cells);
    canvas.width = canvas.height = cell * cells;

    const draw = (angle: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Light direction in canvas space (y points down); angle π/4 = lower right,
      // which gives the reference look: dark upper-left, pink lower-right.
      const lx = Math.cos(angle) * 0.62;
      const ly = Math.sin(angle) * 0.62;
      const lz = 0.48;
      const r = cells / 2;
      for (let y = 0; y < cells; y++) {
        for (let x = 0; x < cells; x++) {
          const nx = (x + 0.5 - r) / r;
          const ny = (y + 0.5 - r) / r;
          const d2 = nx * nx + ny * ny;
          if (d2 > 1) continue;
          const nz = Math.sqrt(1 - d2);
          const light = Math.max(0, nx * lx + ny * ly + nz * lz) * 0.9 + 0.08;
          // Quantise into 3 tones, using the Bayer threshold to choose between neighbours.
          const v = Math.min(1, light) * (colors.length - 1);
          const base = Math.floor(v);
          const level = Math.min(colors.length - 1, base + (v - base > BAYER[(y % 4) * 4 + (x % 4)] ? 1 : 0));
          ctx.fillStyle = colors[level];
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const restAngle = Math.PI / 4; // lower right
    if (!hovered || reduceMotion) {
      draw(restAngle);
      return;
    }

    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      draw(restAngle + Math.sin((now - startedAt) / 900) * 0.6);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [size, hue, cells, hovered]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
      className={`block rounded-full ${className}`}
    />
  );
}
