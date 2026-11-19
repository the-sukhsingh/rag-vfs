import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { pageZoom } from '@/lib/ui/page-zoom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Trash2 } from 'lucide-react';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// The card grows out of the 28px trash button, up and to the left. Its bottom-right
// corner stays on the button (plus PAD of breathing room), so the trash icon never
// moves: the question sits on top and Cancel/Delete share the icon's row.
const BUTTON = 28;
const PAD = 8;
const CLOSED = { width: BUTTON + PAD * 2, height: BUTTON + PAD * 2, borderRadius: 22 };
const OPEN = { width: 228, height: 88, borderRadius: 16 };
const OPEN_SHADOW = '0 0 0 1px rgba(0,0,0,0.06), 0 8px 20px -6px rgba(0,0,0,0.16)';
const CLOSED_SHADOW = '0 0 0 0px rgba(0,0,0,0), 0 0px 0px 0px rgba(0,0,0,0)';

export interface ConfirmDeleteButtonProps {
  /** Name of the thing being deleted, for the accessible labels. */
  itemName: string;
  /** Question shown in the confirmation. */
  prompt?: string;
  /** One line on what deleting does. */
  description?: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

/**
 * A trash button that morphs into a "Delete this?" card with Cancel and Delete.
 * The card is portalled with fixed positioning over the button, so it neither
 * shifts the surrounding layout nor gets clipped by a scrolling table.
 */
export function ConfirmDeleteButton({
  itemName,
  prompt = 'Delete this key?',
  description = 'Requests using it will stop working.',
  confirmLabel = 'Delete',
  onConfirm,
}: ConfirmDeleteButtonProps) {
  const [anchor, setAnchor] = useState<{ bottom: number; right: number } | null>(null);
  const open = anchor !== null;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  // The portal renders only on the client, after hydration.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const openCard = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      // Rects are in screen pixels; fixed offsets inside the zoomed page are scaled by the zoom.
      const z = pageZoom();
      setAnchor({
        bottom: (window.innerHeight - rect.bottom - PAD) / z,
        right: (window.innerWidth - rect.right - PAD) / z,
      });
    }
  };

  const close = (restoreFocus: boolean) => {
    setAnchor(null);
    if (restoreFocus) triggerRef.current?.focus();
  };

  // Close on outside click, and on scroll or resize since the card is fixed-position.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!cardRef.current?.contains(target) && !triggerRef.current?.contains(target)) setAnchor(null);
    };
    const onMove = (e: Event) => {
      // Only page/container scrolls move the anchor; ignore anything inside the card.
      if (e.target instanceof Node && cardRef.current?.contains(e.target)) return;
      setAnchor(null);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', onMove, true);
    window.addEventListener('resize', onMove);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onMove, true);
      window.removeEventListener('resize', onMove);
    };
  }, [open]);

  // Move focus into the card, on Cancel so Enter can't delete by accident. preventScroll:
  // Cancel starts outside the still-28px clipped card, and a scroll-into-view would
  // both offset the content and fire the close-on-scroll listener.
  useEffect(() => {
    if (open) cancelRef.current?.focus({ preventScroll: true });
  }, [open]);

  const morph = reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT };
  const contentIn = reduceMotion
    ? { opacity: 1, transition: { duration: 0.12 } }
    : { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.16, ease: EASE_OUT, delay: 0.05 } };
  const contentOut = reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(2px)' };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close(false) : openCard())}
        title={`Delete ${itemName}`}
        aria-label={`Delete ${itemName}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`h-7 w-7 inline-flex items-center justify-center rounded-full align-middle text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-neutral-900 ${
          open ? 'invisible' : ''
        }`}
      >
        <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {anchor && (
              <motion.div
                ref={cardRef}
                role="dialog"
                aria-label={`Delete ${itemName}?`}
                initial={{ ...CLOSED, backgroundColor: 'rgba(255,255,255,0)', boxShadow: CLOSED_SHADOW }}
                animate={{ ...OPEN, backgroundColor: 'rgb(255,255,255)', boxShadow: OPEN_SHADOW }}
                exit={{
                  ...CLOSED,
                  backgroundColor: 'rgba(255,255,255,0)',
                  boxShadow: CLOSED_SHADOW,
                  transition: reduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT },
                }}
                transition={morph}
                style={{ position: 'fixed', bottom: anchor.bottom, right: anchor.right }}
                className="z-[60] overflow-hidden"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    // Keep Escape from also closing a surrounding modal.
                    e.stopPropagation();
                    close(true);
                  }
                }}
              >
                {/* The trash icon, pinned exactly where the button is. */}
                <span
                  aria-hidden
                  style={{ right: PAD, bottom: PAD }}
                  className="absolute h-7 w-7 inline-flex items-center justify-center text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                </span>

                {/* Fixed size, pinned bottom-right: the growing card reveals the content instead of reflowing it. */}
                <motion.div
                  initial={contentOut}
                  animate={contentIn}
                  exit={{ ...contentOut, transition: { duration: 0.08 } }}
                  style={{ width: OPEN.width, height: OPEN.height, padding: PAD }}
                  className="absolute right-0 bottom-0 flex flex-col justify-between"
                >
                  <div className="px-1.5 pt-1">
                    <p className="text-[11px] font-medium text-neutral-900 whitespace-nowrap">{prompt}</p>
                    <p className="mt-0.5 text-[10.5px] text-neutral-500 whitespace-nowrap">{description}</p>
                  </div>
                  {/* Leaves the icon's 28px slot (plus a 4px gap) free on the right. */}
                  <div style={{ paddingRight: BUTTON + 4 }} className="flex items-center justify-end gap-1">
                    <button
                      ref={cancelRef}
                      type="button"
                      onClick={() => close(true)}
                      className="h-7 rounded-full px-3 text-[11px] font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-neutral-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAnchor(null);
                        onConfirm();
                      }}
                      className="h-7 rounded-full bg-red-600 px-3 text-[11px] font-medium text-white hover:bg-red-700 transition-colors cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                    >
                      {confirmLabel}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
