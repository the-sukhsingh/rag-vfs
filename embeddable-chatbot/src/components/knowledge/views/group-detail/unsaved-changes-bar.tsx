import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { TextMorph } from 'torph/react';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export interface UnsavedChangesBarProps {
  /** Unsaved edits exist. */
  dirty: boolean;
  /** A save just went through; the bar confirms it briefly, then leaves. */
  saved: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

/**
 * A small floating bar pinned to the bottom of the scrolling area while there are
 * unsaved edits. Sticky rather than fixed, so it centres over the content column
 * and never covers the sidebar.
 */
export function UnsavedChangesBar({ dirty, saved, onDiscard, onSave }: UnsavedChangesBarProps) {
  const reduceMotion = useReducedMotion();
  const visible = dirty || saved;
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <div className="pointer-events-none sticky bottom-6 z-30 flex justify-center">
      <AnimatePresence>
        {visible && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              reduceMotion
                ? { opacity: 0, transition: { duration: 0.12 } }
                : { opacity: 0, y: 6, scale: 0.98, filter: 'blur(2px)', transition: { duration: 0.15, ease: EASE_OUT } }
            }
            transition={{ duration: 0.26, ease: EASE_OUT }}
            className="pointer-events-auto flex h-10 items-center gap-1 rounded-full bg-neutral-900 pl-4 pr-1.5 text-xs text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.35)]"
          >
            <span className="flex items-center gap-2 pr-3">
              <span
                aria-hidden
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${saved && !dirty ? 'bg-emerald-400' : 'bg-amber-400'}`}
              />
              <TextMorph as="span" duration={220} ease="cubic-bezier(0.23, 1, 0.32, 1)" className="whitespace-nowrap text-neutral-200">
                {saved && !dirty ? 'Changes saved' : 'Unsaved changes'}
              </TextMorph>
            </span>

            {/* The actions fold away once saved, leaving just the confirmation. */}
            <AnimatePresence initial={false}>
              {dirty && (
                <motion.span
                  key="actions"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
                  className="flex items-center gap-1 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={onDiscard}
                    className="h-7 rounded-full px-3 font-medium text-neutral-400 transition-[color,background-color,transform] duration-150 hover:bg-white/10 hover:text-white cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Discard
                  </button>
                  <button
                    type="button"
                    onClick={onSave}
                    title={`Save (${isMac ? '⌘' : 'Ctrl'}+S)`}
                    className="h-7 rounded-full bg-white px-3.5 font-medium text-neutral-900 transition-[color,background-color,transform] duration-150 hover:bg-neutral-200 cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Save now
                  </button>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
