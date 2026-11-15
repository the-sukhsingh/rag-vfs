import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FolderPlus, Loader2, X } from 'lucide-react';

export type CreateGroupResult = { ok: true; groupId: string } | { ok: false; error: string };

interface CreateGroupModalProps {
  onCreate: (name: string, slug: string) => Promise<CreateGroupResult>;
  onClose: () => void;
}

/** Lowercase, hyphenated, a-z0-9 only: the same rules the server applies. */
function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/**
 * Name a new group. The slug (used by the embed widget URL) follows the name
 * until the user edits it, after which it's left alone.
 */
export function CreateGroupModal({ onCreate, onClose }: CreateGroupModalProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, submitting]);

  const effectiveSlug = slugEdited ? toSlug(slug) : toSlug(name);
  const canSubmit = name.trim().length > 0 && effectiveSlug.length > 0 && !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    const result = await onCreate(name.trim(), effectiveSlug);
    setSubmitting(false);
    if (result.ok) onClose();
    else setError(result.error);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-group-title"
        className="w-full max-w-sm rounded-3xl bg-white shadow-2xl p-6 animate-in fade-in-0 zoom-in-95 duration-150"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
              <FolderPlus className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div>
              <h2 id="create-group-title" className="text-sm font-semibold text-neutral-900">
                New group
              </h2>
              <p className="text-xs text-neutral-500">A bot with its own documents, keys and settings.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cancel"
            className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="group-name" className="text-xs font-medium text-neutral-700">
              Name
            </label>
            <input
              id="group-name"
              ref={nameRef}
              type="text"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Support Bot"
              className="w-full h-10 rounded-full bg-neutral-100/90 px-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="group-slug" className="text-xs font-medium text-neutral-700">
              Slug
            </label>
            <div className="flex items-center h-10 rounded-full bg-neutral-100/90 px-4 text-sm focus-within:ring-2 focus-within:ring-neutral-900">
              <span className="text-neutral-400 select-none">/</span>
              <input
                id="group-slug"
                type="text"
                value={slugEdited ? slug : effectiveSlug}
                maxLength={60}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(e.target.value);
                }}
                placeholder="support-bot"
                className="ml-0.5 flex-1 bg-transparent font-mono text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-neutral-400">Identifies this group in the embed widget. Must be unique.</p>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-9 rounded-full px-4 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200/80 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="h-9 inline-flex items-center gap-1.5 rounded-full px-4 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {submitting ? 'Creating…' : 'Create group'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
