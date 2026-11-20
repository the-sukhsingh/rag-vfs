'use client';

import { Check, Loader2 } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { Morph } from '@/components/ui/morph';

/**
 * The unsaved-changes toolbar, fixed to the bottom of the window. It shows
 * only when something can be saved, while it saves, briefly after, or when
 * saving failed. One per settings surface.
 */
export function SaveBar({
  dirty,
  saving,
  saved,
  error,
  onSave,
  onDiscard,
  disabled,
}: {
  dirty: boolean;
  saving: boolean;
  saved: boolean;
  error: string | null;
  onSave: () => void;
  onDiscard: () => void;
  /** Changes exist but cannot be saved yet, e.g. a required field is empty */
  disabled?: boolean;
}) {
  if (!dirty && !saved && !error) return null;
  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 pointer-events-none">
      <div
        role="region"
        aria-label="Unsaved changes"
        className="pointer-events-auto flex items-center gap-3 rounded-full border border-border/70 bg-card/95 backdrop-blur shadow-lg pl-4 pr-1.5 py-1.5 animate-in fade-in-0 slide-in-from-bottom-2 duration-200 motion-reduce:slide-in-from-bottom-0"
      >
        {error ? (
          <span role="alert" className="text-xs text-destructive max-w-xs truncate">
            {error}
          </span>
        ) : (
          <span
            role="status"
            className={`text-xs inline-flex items-center gap-1.5 transition-colors duration-150 ${
              saved && !dirty ? 'text-emerald-600 dark:text-emerald-400 pr-2.5' : 'text-muted-foreground'
            }`}
          >
            {saved && !dirty && <Check className="size-3.5" aria-hidden />}
            <Morph>{saved && !dirty ? 'Saved' : 'Unsaved changes'}</Morph>
          </span>
        )}
        {dirty && (
          <>
            <button
              type="button"
              onClick={onDiscard}
              disabled={saving}
              className="h-8 px-3 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-[background-color,color] duration-150"
            >
              Discard
            </button>
            <ColoredButton type="button" color="blue" size="default" onClick={onSave} disabled={saving || disabled}>
              {saving && <Loader2 className="animate-spin" aria-hidden />}
              <Morph>{saving ? 'Saving' : 'Save changes'}</Morph>
            </ColoredButton>
          </>
        )}
      </div>
    </div>
  );
}
