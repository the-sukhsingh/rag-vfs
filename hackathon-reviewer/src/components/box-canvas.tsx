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
  maxScale = 2.1,
  proximityRadius = 190,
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
    x: -9999,
    y: -9999,
    targetX: -9999,
    targetY: -9999,
    active: false,
    intensity: 0, // lerp multiplier for active hover state (0 -> 1)
    hasJustEntered: false,
    lastMovedTime: 0,
  });

  useEffect(() => {
    // 1. Load background image with instant cache detection
    const img = new Image();
    img.crossOrigin = "anonymous";

    const handleSuccess = () => {
      imageRef.current = img;
      setIsLoaded(true);
      setHasError(false);
    };

    const handleFail = () => {
      console.warn(`Failed to load image: ${imageSrc}. Trying fallback: ${fallbackSrc}`);
      const fallbackImg = new Image();
      fallbackImg.onload = () => {
        imageRef.current = fallbackImg;
        setIsLoaded(true);
        setHasError(false);
      };
      fallbackImg.onerror = () => {
        console.error(`Failed to load fallback image: ${fallbackSrc}`);
        setHasError(true);
      };
      fallbackImg.src = fallbackSrc;
    };

    img.onload = handleSuccess;
    img.onerror = handleFail;
    img.src = imageSrc;

    // Check if image is already cached and loaded synchronously
    if (img.complete && img.naturalWidth > 0) {
      handleSuccess();
    }
  }, [imageSrc, fallbackSrc]);

  useEffect(() => {
    // 2. Setup canvas animation and resize listener
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animationFrameId: number;
    let time = 0;

    // Handle high DPI resizing
    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const w = Math.max(rect.width, 300);
      const h = Math.max(rect.height, 300);

      canvas.width = w * dpr;
      canvas.height = h * dpr;

      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(container);
    resizeCanvas();

    // The animation render loop (runs at 60fps)
    function renderLoop() {
      const img = imageRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const width = Math.max(rect.width, 300);
      const height = Math.max(rect.height, 300);

      time += 0.02;

      ctx.clearRect(0, 0, width, height);
      const mouse = mouseRef.current;
      const now = performance.now();

      // Calculate idle duration since pointer last moved
      const idleTime = now - mouse.lastMovedTime;

      // Silky-smooth S-curve decay when mouse becomes stable:
      // Holds steady during micro-pauses (<100ms), then eases down over 550ms with zero jerk
      let targetIntensity = 0.0;
      if (mouse.active) {
        if (idleTime < 100) {
          targetIntensity = 1.0;
        } else if (idleTime < 650) {
          // Cubic smoothstep ease-in-out from 1.0 to 0.0
          const p = (idleTime - 100) / 550;
          targetIntensity = 1.0 - (p * p * (3 - 2 * p));
        } else {
          targetIntensity = 0.0;
        }
      }

      if (mouse.hasJustEntered) {
        mouse.x = mouse.targetX;
        mouse.y = mouse.targetY;
        mouse.hasJustEntered = false;
      }

      // Asymmetric interpolation: instant response on movement, cushioned organic settle when stable
      const lerpSpeed = targetIntensity > mouse.intensity ? 0.15 : 0.08;
      mouse.intensity += (targetIntensity - mouse.intensity) * lerpSpeed;
      if (mouse.intensity < 0.001) {
        mouse.intensity = 0;
      }
      mouse.x += (mouse.targetX - mouse.x) * 0.12;
      mouse.y += (mouse.targetY - mouse.y) * 0.12;

      // Draw interactive grid tiles
      if (img && (img.complete || isLoaded)) {
        const scaleImg = Math.max(width / (img.naturalWidth || 1920), height / (img.naturalHeight || 1080));
        const drawW = (img.naturalWidth || 1920) * scaleImg;
        const drawH = (img.naturalHeight || 1080) * scaleImg;

        const offsetX = (width - drawW) / 2;
        const offsetY = (height - drawH) / 2;

        const ratioX = (img.naturalWidth || 1920) / drawW;
        const ratioY = (img.naturalHeight || 1080) / drawH;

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

            // 1. Mouse interactive magnification (with smooth spherical lens falloff)
            if (mouse.intensity > 0.0005) {
              const proximity = Math.max(0, 1 - dist / proximityRadius);
              // Hermite smoothstep for organic spherical dome falloff
              const ease = proximity * proximity * (3 - 2 * proximity);
              scale = 1.0 + (maxScale - 1.0) * ease * mouse.intensity;
              borderOpacity = 0.35 * ease * mouse.intensity;
            }

            // 2. Subtle ambient grid shimmer (keeps 1x scale stable without pulsating zoom)
            if (ambientMotion) {
              const wave = Math.sin(time * 1.6 + (c * 0.28) + (r * 0.28));
              const ambientBorder = Math.max(0, wave) * 0.08;
              borderOpacity = Math.max(borderOpacity, ambientBorder);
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
              // Graceful fallback
            }

            // Draw crisp tile borders
            if (borderOpacity > 0.01) {
              ctx.strokeStyle = `rgba(255, 255, 255, ${borderOpacity})`;
              ctx.lineWidth = 0.6;
              ctx.strokeRect(tx, ty, tw, th);
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    }

    animationFrameId = requestAnimationFrame(renderLoop);

    // Global Window Mouse Listener:
    // Ensures cursor movements over foreground text, buttons, and margins still drive the canvas!
    const handleGlobalMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const pad = 80;
      const isInHero = (
        e.clientX >= rect.left - pad &&
        e.clientX <= rect.right + pad &&
        e.clientY >= rect.top - pad &&
        e.clientY <= rect.bottom + pad
      );

      if (isInHero) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (!mouseRef.current.active) {
          mouseRef.current.hasJustEntered = true;
        }
        mouseRef.current.targetX = x;
        mouseRef.current.targetY = y;
        mouseRef.current.active = true;
        mouseRef.current.lastMovedTime = performance.now();
      } else {
        mouseRef.current.active = false;
      }
    };

    const handleGlobalMouseLeave = () => {
      mouseRef.current.active = false;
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
        mouseRef.current.lastMovedTime = performance.now();
      }
    };

    const handleTouchEnd = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleGlobalMouseLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseleave', handleGlobalMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isLoaded, cellSize, maxScale, proximityRadius, ambientMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[300px] overflow-hidden select-none transition-all duration-300 ${containerClassName}`}
    >
      {/* 
        Instant Static Image Underlay:
        Guarantees that /image.png is immediately visible before canvas mounts.
      */}
      <img
        src={imageSrc}
        alt="Hero Background Scenic Scene"
        className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none -z-10"
      />

      {/* The interactive canvas overlay that slices and zooms on hover */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full block pointer-events-none ${className}`}
      />

      {/* Error Overlay */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-muted-foreground gap-2 z-10 pointer-events-none transition-opacity duration-300 ${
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
