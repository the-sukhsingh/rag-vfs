import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Trash2 } from 'lucide-react';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// Closed: the 28px trash button. Open: a pill that grows leftward out of it.
// The 36px open height fits inside a table row, and the 28px slot never changes
// size, so opening the confirmation never shifts the table layout.
const CLOSED = { width: 28, height: 28, borderRadius: 14 };
const OPEN = { width: 236, height: 36, borderRadius: 18 };
const OPEN_SHADOW = '0 0 0 1px rgba(0,0,0,0.06), 0 6px 16px -4px rgba(0,0,0,0.14)';
const CLOSED_SHADOW = '0 0 0 0px rgba(0,0,0,0), 0 0px 0px 0px rgba(0,0,0,0)';

export interface ConfirmDeleteButtonProps {
  /** Name of the thing being deleted, for the accessible labels. */
  itemName: string;
  /** Question shown in the confirmation. */
  prompt?: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

/**
 * A trash button that morphs in place into a "Delete this?" confirmation with
 * Cancel and Delete. The pill is absolutely positioned over its 28px slot.
 */
export function ConfirmDeleteButton({
  itemName,
  prompt = 'Delete this key?',
  confirmLabel = 'Delete',
  onConfirm,
}: ConfirmDeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // Move focus into the confirmation, on Cancel so Enter can't delete by accident.
  useEffect(() => {
    if (open) cancelRef.current?.focus();
  }, [open]);

  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const morph = reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT };
  const fade = { duration: reduceMotion ? 0.12 : 0.16, ease: EASE_OUT };
  const blurIn = reduceMotion ? {} : { filter: 'blur(2px)' };

  return (
    <div ref={rootRef} className="relative inline-flex h-7 w-7 align-middle">
      <motion.div
        initial={false}
        animate={{
          ...(open ? OPEN : CLOSED),
          backgroundColor: open ? 'rgb(255,255,255)' : 'rgba(255,255,255,0)',
          boxShadow: open ? OPEN_SHADOW : CLOSED_SHADOW,
        }}
        transition={morph}
        style={{ y: '-50%' }}
        className={`absolute right-0 top-1/2 overflow-hidden ${open ? 'z-20' : 'z-0'}`}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            // Keep Escape from also closing a surrounding modal.
            e.stopPropagation();
            close(true);
          }
        }}
      >
        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key="confirm"
              role="group"
              aria-label={`Delete ${itemName}?`}
              initial={{ opacity: 0, ...blurIn }}
              animate={{ opacity: 1, filter: 'blur(0px)', transition: { ...fade, delay: reduceMotion ? 0 : 0.04 } }}
              exit={{ opacity: 0, ...blurIn, transition: { duration: 0.1 } }}
              // Fixed width, pinned right: the growing pill reveals it instead of reflowing it.
              style={{ width: OPEN.width }}
              className="absolute inset-y-0 right-0 flex items-center justify-between gap-2 pl-3.5 pr-1"
            >
              <span className="text-[11px] font-medium text-neutral-800 whitespace-nowrap">{prompt}</span>
              <span className="flex items-center gap-1">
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
                    setOpen(false);
                    onConfirm();
                  }}
                  className="h-7 rounded-full bg-red-600 px-3 text-[11px] font-medium text-white hover:bg-red-700 transition-colors cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                >
                  {confirmLabel}
                </button>
              </span>
            </motion.div>
          ) : (
            <motion.button
              key="trigger"
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              title={`Delete ${itemName}`}
              aria-label={`Delete ${itemName}`}
              aria-haspopup="true"
              initial={{ opacity: 0, ...blurIn }}
              animate={{ opacity: 1, filter: 'blur(0px)', transition: fade }}
              exit={{ opacity: 0, ...blurIn, transition: { duration: 0.08 } }}
              className="absolute inset-0 inline-flex items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-neutral-900"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
