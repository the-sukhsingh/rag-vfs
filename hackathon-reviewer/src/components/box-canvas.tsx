"use client";

import React, { useRef, useEffect, useState } from 'react';
import { ImageIcon } from 'lucide-react';

interface BoxCanvasProps {
  imageSrc?: string;
  fallbackSrc?: string;
  cellSize?: number;
  maxScale?: number;
  proximityRadius?: number;
  className?: string;
  containerClassName?: string;
  children?: React.ReactNode;
  ambientMotion?: boolean;
}

export default function BoxCanvas({
  imageSrc = "/image.png",
  fallbackSrc = "/image.png",
  cellSize = 48,
  maxScale = 2.2,
  proximityRadius = 180,
  className = "",
  containerClassName = "",
  children,
  ambientMotion = true,
}: BoxCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Track mouse coordinates with inertia
  const mouseRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    active: false,
    intensity: 0, // lerp multiplier for active hover state (0 -> 1)
    hasJustEntered: false,
    stationary: false,
  });

  const stopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // 1. Load background image with fallback
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      imageRef.current = img;
      setIsLoaded(true);
      setHasError(false);
    };
    img.onerror = () => {
      console.warn(`Failed to load image: ${imageSrc}. Trying fallback: ${fallbackSrc}`);
      const fallbackImg = new Image();
      fallbackImg.src = fallbackSrc;
      fallbackImg.onload = () => {
        imageRef.current = fallbackImg;
        setIsLoaded(true);
        setHasError(false);
      };
      fallbackImg.onerror = () => {
        console.error(`Failed to load fallback image: ${fallbackSrc}`);
        setHasError(true);
      };
    };
  }, [imageSrc, fallbackSrc]);

  useEffect(() => {
    // 2. Setup canvas animation and resize listener
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animationFrameId: number;
    let isIdling = false;
    let time = 0;

    // Handle high DPI resizing
    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2); // Cap at 2x for smooth 60fps

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }

      if (isIdling) {
        isIdling = false;
        renderLoop();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(container);
    resizeCanvas();

    const resetStationaryTimer = () => {
      mouseRef.current.stationary = false;
      if (stopTimeoutRef.current) {
        clearTimeout(stopTimeoutRef.current);
      }
      stopTimeoutRef.current = setTimeout(() => {
        mouseRef.current.stationary = true;
        if (isIdling && ambientMotion) {
          isIdling = false;
          renderLoop();
        }
      }, 150);
    };

    // The animation render loop
    function renderLoop() {
      const img = imageRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      time += 0.015;

      ctx.clearRect(0, 0, width, height);
      const mouse = mouseRef.current;

      // Smooth inertia logic (LERP)
      const targetIntensity = (mouse.active && !mouse.stationary) ? 1.0 : 0.0;

      if (mouse.hasJustEntered) {
        mouse.x = mouse.targetX;
        mouse.y = mouse.targetY;
        mouse.hasJustEntered = false;
      }

      const lerpSpeed = (mouse.active && mouse.stationary) ? 0.04 : 0.08;
      mouse.intensity += (targetIntensity - mouse.intensity) * lerpSpeed;
      mouse.x += (mouse.targetX - mouse.x) * 0.1;
      mouse.y += (mouse.targetY - mouse.y) * 0.1;

      // Draw background image if loaded
      if (img && isLoaded) {
        const scaleImg = Math.max(width / img.naturalWidth, height / img.naturalHeight);
        const drawW = img.naturalWidth * scaleImg;
        const drawH = img.naturalHeight * scaleImg;

        const offsetX = (width - drawW) / 2;
        const offsetY = (height - drawH) / 2;

        const ratioX = img.naturalWidth / drawW;
        const ratioY = img.naturalHeight / drawH;

        const cols = Math.ceil(width / cellSize);
        const rows = Math.ceil(height / cellSize);

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const tx = c * cellSize;
            const ty = r * cellSize;
            const tw = cellSize;
            const th = cellSize;

            const cx = tx + cellSize / 2;
            const cy = ty + cellSize / 2;

            const dx = cx - mouse.x;
            const dy = cy - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            let scale = 1.0;
            let borderOpacity = 0.0;

            if (mouse.intensity > 0.005) {
              const proximity = Math.max(0, 1 - dist / proximityRadius);
              const ease = proximity * proximity;
              scale = 1.0 + (maxScale - 1.0) * ease * mouse.intensity;
              borderOpacity = 0.35 * ease * mouse.intensity;
            } else if (ambientMotion) {
              // Subtle breathing ripple when resting
              const wave = Math.sin(time + (c * 0.2) + (r * 0.2)) * 0.03;
              scale = 1.0 + Math.max(0, wave);
            }

            const sx = (tx - offsetX) * ratioX;
            const sy = (ty - offsetY) * ratioY;
            const sw = tw * ratioX;
            const sh = th * ratioY;

            const scx = sx + sw / 2;
            const scy = sy + sh / 2;
            const swZoomed = sw / scale;
            const shZoomed = sh / scale;
            const sxZoomed = scx - swZoomed / 2;
            const syZoomed = scy - shZoomed / 2;

            try {
              ctx.drawImage(
                img,
                sxZoomed, syZoomed, swZoomed, shZoomed,
                tx, ty, tw, th
              );
            } catch {
              ctx.fillStyle = "#121214";
              ctx.fillRect(tx, ty, tw, th);
            }

            if (borderOpacity > 0.01) {
              ctx.strokeStyle = `rgba(255, 255, 255, ${borderOpacity})`;
              ctx.lineWidth = 0.6;
              ctx.strokeRect(tx, ty, tw, th);
            }
          }
        }
      } else {
        // Skeleton grid
        const cols = Math.ceil(width / cellSize);
        const rows = Math.ceil(height / cellSize);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 0.5;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            ctx.strokeRect(c * cellSize, r * cellSize, cellSize, cellSize);
          }
        }
      }

      // If no mouse interaction and ambient is disabled or settled, idle
      if (mouse.intensity < 0.001 && !ambientMotion) {
        isIdling = true;
        mouse.intensity = 0;
        return;
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    }

    animationFrameId = requestAnimationFrame(renderLoop);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (!mouseRef.current.active) {
        mouseRef.current.hasJustEntered = true;
      }

      mouseRef.current.targetX = x;
      mouseRef.current.targetY = y;
      mouseRef.current.active = true;

      resetStationaryTimer();
      if (isIdling) {
        isIdling = false;
        renderLoop();
      }
    };

    const handleMouseEnter = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      mouseRef.current.targetX = x;
      mouseRef.current.targetY = y;
      mouseRef.current.x = x;
      mouseRef.current.y = y;
      mouseRef.current.active = true;
      mouseRef.current.hasJustEntered = true;

      resetStationaryTimer();
      if (isIdling) {
        isIdling = false;
        renderLoop();
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
      mouseRef.current.stationary = false;
      if (stopTimeoutRef.current) {
        clearTimeout(stopTimeoutRef.current);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const x = e.touches[0].clientX - rect.left;
        const y = e.touches[0].clientY - rect.top;

        if (!mouseRef.current.active) {
          mouseRef.current.hasJustEntered = true;
        }

        mouseRef.current.targetX = x;
        mouseRef.current.targetY = y;
        mouseRef.current.active = true;

        resetStationaryTimer();
        if (isIdling) {
          isIdling = false;
          renderLoop();
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const x = e.touches[0].clientX - rect.left;
        const y = e.touches[0].clientY - rect.top;
        mouseRef.current.targetX = x;
        mouseRef.current.targetY = y;
        mouseRef.current.x = x;
        mouseRef.current.y = y;
      }
      mouseRef.current.active = true;
      mouseRef.current.hasJustEntered = true;
      resetStationaryTimer();
      if (isIdling) {
        isIdling = false;
        renderLoop();
      }
    };

    const handleTouchEnd = () => {
      mouseRef.current.active = false;
      mouseRef.current.stationary = false;
      if (stopTimeoutRef.current) {
        clearTimeout(stopTimeoutRef.current);
      }
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseenter', handleMouseEnter);
    container.addEventListener('mouseleave', handleMouseLeave);
    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchend', handleTouchEnd);

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
      if (stopTimeoutRef.current) {
        clearTimeout(stopTimeoutRef.current);
      }
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isLoaded, cellSize, maxScale, proximityRadius, ambientMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden select-none transition-all duration-300 ${containerClassName}`}
    >
      {/* The interactive canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 block pointer-events-none ${className}`}
      />

      {/* Subtle Luminous Lighting Gradient: Keeps image vivid while assuring text legibility */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background via-background/40 to-transparent dark:from-background dark:via-background/55 dark:to-transparent" />
      <div className="absolute inset-0 pointer-events-none bg-radial-[circle_at_center] from-transparent via-transparent to-background/50 dark:to-background/70" />

      {/* Loading Overlay: Persists in DOM with opacity transition so React never attempts removeChild */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center bg-background/60 backdrop-blur-xs text-muted-foreground gap-2 z-10 transition-opacity duration-300 pointer-events-none ${
          isLoaded || hasError ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        <span className="text-[10px] font-mono tracking-wider">Mounting Visual Stage...</span>
      </div>

      {/* Error Overlay */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center bg-background text-muted-foreground gap-2 z-10 pointer-events-none transition-opacity duration-300 ${
          hasError ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <ImageIcon className="w-6 h-6 opacity-40" />
        <span className="text-xs font-mono">Image Asset Unavailable</span>
      </div>

      {/* Embedded Children / Content Layer */}
      {children && (
        <div className="relative z-20 w-full h-full pointer-events-none">
          {children}
        </div>
      )}
    </div>
  );
}
