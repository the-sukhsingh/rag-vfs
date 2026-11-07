"use client";

import React, { useRef, useEffect, useState } from 'react';
import { HL } from './hairline-kernel';
import { vfsTerrainFigure, rubricDeckFigure, type HairlineFigureDef } from './figures';

const FIGURE_REGISTRY: Record<string, HairlineFigureDef> = {
  'vfs-radar': vfsTerrainFigure,
  'rubric-deck': rubricDeckFigure,
};

interface HairlineFigureProps {
  figureName: 'vfs-radar' | 'rubric-deck';
  className?: string;
  theme?: 'light' | 'dark' | 'auto';
  autoPlayTour?: boolean;
}

export default function HairlineFigure({
  figureName,
  className = '',
  theme = 'auto',
  autoPlayTour = true,
}: HairlineFigureProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [readout, setReadout] = useState('rest');
  const [mounted, setMounted] = useState(false);

  const figure = FIGURE_REGISTRY[figureName] || vfsTerrainFigure;

  useEffect(() => {
    setMounted(true);
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;

    try {
      // Inject Hairline core styles
      HL.inject(document);

      // Prepare stage container
      stage.innerHTML = '';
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
          setReadout(val || 'rest');
        },
      };

      const initialVal = figure.range[1]; // mid value
      const handle = figure.mount({ stage, svg, read }, initialVal);

      let tourHandle: any = null;
      if (autoPlayTour && figure.tour) {
        tourHandle = HL.tour(stage, figure.tour, () => {});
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
      };
    } catch (e) {
      console.warn('Hairline mount notice:', e);
    }
  }, [figure, theme, autoPlayTour]);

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

      {/* The Isometric Hairline Stage */}
      <div
        ref={stageRef}
        className="w-full aspect-5/4 relative overflow-hidden rounded-lg cursor-crosshair transition-opacity duration-300"
      >
        {!mounted && (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground font-mono text-[10px]">
            Loading Isometric Stage...
          </div>
        )}
      </div>

      {/* Meaning Caption */}
      <div className="pt-2 text-[11px] text-muted-foreground font-sans leading-relaxed px-1">
        {figure.means}
      </div>
    </div>
  );
}
