import { useEffect, useRef } from 'react';

export interface PrototypePickerProps {
  variants: { id: string; name: string }[];
  currentVariantIndex: number;
  onSelectVariant: (index: number) => void;
  position?: 'bottom' | 'top';
}

export function PrototypePicker({
  variants,
  currentVariantIndex,
  onSelectVariant,
  position = 'bottom',
}: PrototypePickerProps) {
  const pickerRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const moveHighlight = () => {
    const el = itemsRef.current[currentVariantIndex];
    if (el && highlightRef.current) {
      highlightRef.current.style.width = `${el.offsetWidth}px`;
      highlightRef.current.style.transform = `translateX(${el.offsetLeft}px)`;
    }
  };

  useEffect(() => {
    moveHighlight();
    const handleResize = () => moveHighlight();
    window.addEventListener('resize', handleResize);

    const timer = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        pickerRef.current?.setAttribute('data-ready', '');
      });
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(timer);
    };
  }, [currentVariantIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) ||
        target.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }

      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= variants.length) {
        e.preventDefault();
        onSelectVariant(num - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSelectVariant((currentVariantIndex + 1) % variants.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSelectVariant((currentVariantIndex - 1 + variants.length) % variants.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [variants.length, currentVariantIndex, onSelectVariant]);

  return (
    <>
      <style>{`
        .proto-picker {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 2147483647;
          display: flex;
          align-items: center;
          gap: 2px;
          padding: 4px;
          border-radius: 999px;
          background: rgba(18, 18, 18, 0.88);
          -webkit-backdrop-filter: blur(12px) saturate(1.4);
          backdrop-filter: blur(12px) saturate(1.4);
          box-shadow:
            0 0 0 1px rgba(255, 255, 255, 0.08) inset,
            0 8px 24px rgba(0, 0, 0, 0.28),
            0 2px 6px rgba(0, 0, 0, 0.14);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 13px;
          line-height: 1;
          -webkit-font-smoothing: antialiased;
          user-select: none;
          -webkit-user-select: none;
        }

        .proto-picker-highlight {
          position: absolute;
          top: 4px;
          left: 0;
          height: 28px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.14);
          will-change: transform;
        }

        .proto-picker[data-ready] .proto-picker-highlight {
          transition:
            transform 250ms cubic-bezier(0.23, 1, 0.32, 1),
            width 250ms cubic-bezier(0.23, 1, 0.32, 1);
        }

        @media (prefers-reduced-motion: reduce) {
          .proto-picker[data-ready] .proto-picker-highlight { transition: none; }
        }

        .proto-picker-item {
          position: relative;
          display: flex;
          align-items: center;
          gap: 6px;
          height: 28px;
          padding: 0 14px;
          border: 0;
          border-radius: 999px;
          background: transparent;
          color: rgba(255, 255, 255, 0.6);
          font: inherit;
          cursor: pointer;
          transition: color 150ms ease-out;
        }

        .proto-picker-item:hover {
          color: rgba(255, 255, 255, 0.95);
        }

        .proto-picker-item:active {
          transform: scale(0.97);
        }

        .proto-picker-item:focus-visible {
          outline: 2px solid rgba(255, 255, 255, 0.4);
          outline-offset: 2px;
        }

        .proto-picker-item[data-active] {
          color: #ffffff;
          font-weight: 500;
        }

        .proto-picker-key-hint {
          font-size: 10px;
          opacity: 0.45;
          font-family: monospace;
          background: rgba(255, 255, 255, 0.1);
          padding: 1px 4px;
          border-radius: 4px;
        }

        .proto-picker[data-position="top"] {
          bottom: auto;
          top: 24px;
        }
      `}</style>
      <nav
        ref={pickerRef}
        className="proto-picker"
        data-position={position}
        aria-label="Prototype variants"
      >
        <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
        {variants.map((v, i) => (
          <button
            key={v.id}
            ref={(el) => {
              itemsRef.current[i] = el;
            }}
            className="proto-picker-item"
            data-active={i === currentVariantIndex ? '' : undefined}
            aria-current={i === currentVariantIndex ? 'true' : undefined}
            onClick={() => onSelectVariant(i)}
          >
            <span>{v.name}</span>
            <span className="proto-picker-key-hint">{i + 1}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

