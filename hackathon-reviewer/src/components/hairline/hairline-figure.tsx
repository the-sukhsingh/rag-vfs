"use client";

import React, { useRef, useEffect, useState } from 'react';
import { HL } from './hairline-kernel';
import {
  vfsTerrainFigure,
  vfsFileTreeFigure,
  rubricDeckFigure,
  inngestLocksFigure,
  proofLoupeFigure,
  type HairlineFigureDef,
} from './figures';

const FIGURE_REGISTRY: Record<string, HairlineFigureDef> = {
  'vfs-radar': vfsTerrainFigure,
  'vfs-tree': vfsFileTreeFigure,
  'rubric-deck': rubricDeckFigure,
  'inngest-pipeline': inngestLocksFigure,
  'proof-loupe': proofLoupeFigure,
};

interface HairlineFigureProps {
  figureName: 'vfs-radar' | 'vfs-tree' | 'rubric-deck' | 'inngest-pipeline' | 'proof-loupe';
  className?: string;
  theme?: 'light' | 'dark' | 'auto';
  autoPlayTour?: boolean;
  bare?: boolean;
  onReadoutChange?: (readout: string) => void;
}

export default function HairlineFigure({
  figureName,
  className = '',
  theme = 'auto',
  autoPlayTour = true,
  bare = false,
  onReadoutChange,
}: HairlineFigureProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [readout, setReadout] = useState('rest');
  const [mounted, setMounted] = useState(false);

  const figure = FIGURE_REGISTRY[figureName] || vfsTerrainFigure;

  useEffect(() => {
    setMounted(true);
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;

    let handle: { set: (val: number) => void; destroy: () => void } | null = null;
    let tourHandle: { stop: () => void } | null = null;

    try {
      HL.inject(document);

      while (stage.firstChild) {
        stage.removeChild(stage.firstChild);
      }

      stage.setAttribute('data-hairline', figure.name);
      stage.setAttribute('role', 'img');
      stage.setAttribute('aria-label', figure.means);
      if (theme !== 'auto') {
        stage.setAttribute('data-hairline-theme', theme);
      }

      const svg = HL.mk(
        'svg',
        { viewBox: '0 0 400 320', 'aria-hidden': 'true', class: 'w-full h-full block' },
        stage
      );

      const read = {
        get textContent() {
          return readout;
        },
        set textContent(val: string) {
          const next = val || 'rest';
          setReadout(next);
          onReadoutChange?.(next);
        },
      };

      const initialVal = figure.range[1]; // mid value
      handle = figure.mount({ stage, svg, read }, initialVal);

      if (autoPlayTour && figure.tour) {
        tourHandle = HL.tour(stage, figure.tour, () => {});
      }
    } catch (e) {
      console.warn('Hairline mount notice:', e);
    }

    return () => {
      if (tourHandle) {
        try {
          tourHandle.stop();
        } catch {}
      }
      if (handle && handle.destroy) {
        try {
          handle.destroy();
        } catch {}
      }
      if (stage) {
        while (stage.firstChild) {
          try {
            stage.removeChild(stage.firstChild);
          } catch {}
        }
      }
    };
  }, [figure, theme, autoPlayTour]);

  if (bare) {
    return (
      <div className={`relative w-full h-full select-none overflow-hidden cursor-crosshair ${className}`}>
        <div ref={stageRef} className="absolute inset-0 w-full h-full" />
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col justify-between select-none ${className}`}>
      {/* Top Header Label & Live Dynamic Readout */}
      <div className="flex items-center justify-between text-xs font-mono text-muted-foreground pb-2 px-1">
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground/80">
          // {figure.name}
        </span>
        <span className="text-[11px] font-medium text-foreground tabular-nums px-2 py-0.5 rounded bg-secondary/60 border border-border/40 transition-colors">
          {readout}
        </span>
      </div>

      {/* The Isometric Hairline Stage Wrapper */}
      <div className="w-full aspect-5/4 relative overflow-hidden rounded-lg cursor-crosshair">
        <div ref={stageRef} className="absolute inset-0 w-full h-full" />

        <div
          className={`absolute inset-0 flex items-center justify-center text-muted-foreground font-mono text-[10px] pointer-events-none transition-opacity duration-300 ${
            mounted ? 'opacity-0' : 'opacity-100'
          }`}
        >
          Loading Isometric Stage...
        </div>
      </div>

      {/* Meaning Caption */}
      <div className="pt-2 text-[11px] text-muted-foreground font-sans leading-relaxed px-1">
        {figure.means}
      </div>
    </div>
  );
}
