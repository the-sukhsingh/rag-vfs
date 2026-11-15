import React, { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { TextMorph } from 'torph/react';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN_OUT = [0.4, 0, 0.2, 1] as const;

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';
type Mode = 'dirty' | 'saving' | 'error' | 'saved';

const MODE_TEXT: Record<Mode, string> = {
  dirty: 'Unsaved changes',
  saving: 'Saving…',
  error: "Couldn't save, try again",
  saved: 'Changes saved',
};
const MODE_DOT: Record<Mode, string> = {
  dirty: 'bg-amber-400',
  saving: 'bg-neutral-400',
  error: 'bg-red-400',
  saved: 'bg-emerald-400',
};

export interface UnsavedChangesBarProps {
  /** Unsaved edits exist. */
  dirty: boolean;
  /** Where the latest save is. "saved" shows a brief confirmation before the bar leaves. */
  status: SaveStatus;
  onDiscard: () => void;
  onSave: () => void;
}

/**
 * A small floating bar pinned to the bottom of the scrolling area while there are
 * unsaved edits. Sticky rather than fixed, so it centres over the content column
 * and never covers the sidebar.
 */
export function UnsavedChangesBar({ dirty, status, onDiscard, onSave }: UnsavedChangesBarProps) {
  const reduceMotion = useReducedMotion();
  const visible = dirty || status !== 'idle';
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  // While the bar animates out, keep showing what it showed last. Otherwise Discard
  // would collapse the buttons mid-exit and the bar would shrink sideways as it leaves.
  const lastMode = useRef<Mode>('dirty');
  if (visible) {
    lastMode.current =
      status === 'saving' ? 'saving' : status === 'error' ? 'error' : status === 'saved' && !dirty ? 'saved' : 'dirty';
  }
  const mode = lastMode.current;
  const busy = mode === 'saving';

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
                ? { opacity: 0, transition: { duration: 0.15 } }
                : {
                    // Slides back down the way it came, a touch quicker than it entered.
                    // Ease-in-out keeps the fade visible instead of front-loading it.
                    opacity: 0,
                    y: 20,
                    scale: 0.96,
                    filter: 'blur(4px)',
                    transition: { duration: 0.22, ease: EASE_IN_OUT },
                  }
            }
            transition={{ duration: 0.26, ease: EASE_OUT }}
            className="pointer-events-auto flex h-10 items-center gap-1 rounded-full bg-neutral-900 pl-4 pr-1.5 text-xs text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.35)]"
          >
            <span className="flex items-center gap-2 pr-3">
              <span
                aria-hidden
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${MODE_DOT[mode]} ${busy ? 'animate-pulse' : ''}`}
              />
              <TextMorph as="span" duration={220} ease="cubic-bezier(0.23, 1, 0.32, 1)" className="whitespace-nowrap text-neutral-200">
                {MODE_TEXT[mode]}
              </TextMorph>
            </span>

            {/* The actions fold away once saved, leaving just the confirmation. */}
            <AnimatePresence initial={false}>
              {mode !== 'saved' && (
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
                    disabled={busy}
                    className="h-7 rounded-full px-3 font-medium text-neutral-400 transition-[color,background-color,transform,opacity] duration-150 hover:bg-white/10 hover:text-white cursor-pointer active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Discard
                  </button>
                  <button
                    type="button"
                    onClick={onSave}
                    disabled={busy}
                    title={`Save (${isMac ? '⌘' : 'Ctrl'}+S)`}
                    className="h-7 rounded-full bg-white px-3.5 font-medium text-neutral-900 transition-[color,background-color,transform,opacity] duration-150 hover:bg-neutral-200 cursor-pointer active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
