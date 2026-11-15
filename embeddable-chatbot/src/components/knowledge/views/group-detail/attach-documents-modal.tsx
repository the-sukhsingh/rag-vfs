import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, FileText, Loader2, Search, UploadCloud, X } from 'lucide-react';
import type { DocumentItem } from '../../knowledge-data';
import { GenericDocIcon } from '../../knowledge-icons';

export type AttachDocumentsResult = { ok: true } | { ok: false; error: string };

interface AttachDocumentsModalProps {
  groupName: string;
  /** The whole library. */
  documents: DocumentItem[];
  /** Documents already in this group (shown, but not selectable). */
  attachedIds: Set<string>;
  onAttach: (documentIds: string[]) => Promise<AttachDocumentsResult>;
  /** Opens the file picker for a brand-new document. */
  onUploadNew: () => void;
  onClose: () => void;
}

/** A document can be attached once it exists on the server and its text is extracted. */
function unavailableReason(d: DocumentItem): string | null {
  if (d.id.startsWith('upload-') || d.status === 'extracting') return 'Uploading';
  if (d.status === 'error' && !d.content) return 'Failed';
  return null;
}

export function AttachDocumentsModal({
  groupName,
  documents,
  attachedIds,
  onAttach,
  onUploadNew,
  onClose,
}: AttachDocumentsModalProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, submitting]);

  // Attachable documents first, then ones already in the group.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents
      .filter(
        (d) =>
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.format.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      )
      .sort((a, b) => Number(attachedIds.has(a.id)) - Number(attachedIds.has(b.id)));
  }, [documents, query, attachedIds]);

  const selectable = visible.filter((d) => !attachedIds.has(d.id) && !unavailableReason(d));
  const allVisibleSelected = selectable.length > 0 && selectable.every((d) => selected.has(d.id));
  const availableCount = documents.filter((d) => !attachedIds.has(d.id)).length;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAllVisible = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const d of selectable) {
        if (allVisibleSelected) next.delete(d.id);
        else next.add(d.id);
      }
      return next;
    });

  const handleAttach = async () => {
    if (selected.size === 0 || submitting) return;
    setSubmitting(true);
    setError(null);
    const result = await onAttach(Array.from(selected));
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
        aria-labelledby="attach-docs-title"
        className="w-full max-w-lg max-h-[80vh] flex flex-col rounded-3xl bg-white border border-neutral-200/80 shadow-2xl animate-in fade-in-0 zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <h2 id="attach-docs-title" className="text-sm font-semibold text-neutral-900">
              Attach documents
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Add documents from your library to <span className="font-medium text-neutral-700">{groupName}</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + select all */}
        <div className="px-6 pt-4 pb-3 space-y-3">
          <div className="flex items-center gap-2 rounded-full bg-neutral-100/90 border border-neutral-200/60 h-10 px-3.5 text-xs focus-within:ring-2 focus-within:ring-neutral-900">
            <Search className="h-3.5 w-3.5 text-neutral-400 shrink-0" strokeWidth={1.5} />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, format or tag…"
              aria-label="Search documents"
              className="flex-1 bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="text-neutral-400 hover:text-neutral-700 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {selectable.length > 0 && (
            <div className="flex items-center justify-between text-[11px] text-neutral-500 px-1">
              <span>
                {availableCount} available · {attachedIds.size} already in group
              </span>
              <button
                type="button"
                onClick={toggleAllVisible}
                className="font-medium text-neutral-700 hover:text-neutral-950 cursor-pointer"
              >
                {allVisibleSelected ? 'Clear selection' : `Select all${query ? ' matching' : ''}`}
              </button>
            </div>
          )}
        </div>

        {/* List */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-2 [scrollbar-width:thin]">
          {documents.length === 0 ? (
            <div className="flex flex-col items-center text-center py-10 px-6 gap-2">
              <FileText className="h-6 w-6 text-neutral-300" strokeWidth={1.5} />
              <p className="text-sm font-medium text-neutral-900">Your library is empty</p>
              <p className="text-xs text-neutral-500">Upload a document to attach it to this group.</p>
            </div>
          ) : visible.length === 0 ? (
            <p className="text-center text-xs text-neutral-400 py-10">No documents match "{query}".</p>
          ) : (
            <ul role="listbox" aria-multiselectable="true" aria-label="Documents" className="space-y-0.5">
              {visible.map((doc) => {
                const inGroup = attachedIds.has(doc.id);
                const reason = inGroup ? 'In group' : unavailableReason(doc);
                const isSelected = selected.has(doc.id);
                const disabled = !!reason;
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={disabled}
                      disabled={disabled}
                      onClick={() => toggle(doc.id)}
                      className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                        disabled
                          ? 'cursor-default opacity-60'
                          : isSelected
                          ? 'bg-neutral-100 cursor-pointer'
                          : 'hover:bg-neutral-50 cursor-pointer'
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`h-4 w-4 shrink-0 rounded-[5px] border inline-flex items-center justify-center transition-colors ${
                          isSelected || inGroup
                            ? 'bg-neutral-900 border-neutral-900 text-white'
                            : 'border-neutral-300 bg-white'
                        }`}
                      >
                        {(isSelected || inGroup) && <Check className="h-3 w-3" strokeWidth={2.5} />}
                      </span>
                      <GenericDocIcon format={doc.format} isSelected={false} />
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-medium text-neutral-900 truncate">{doc.name}</span>
                        <span className="block text-[11px] text-neutral-500 truncate">
                          {doc.sizeFormatted}
                          {doc.groups.length > 0 && ` · in ${doc.groups.join(', ')}`}
                        </span>
                      </span>
                      {reason && (
                        <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-500">
                          {reason}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-neutral-100 px-6 py-4 space-y-2">
          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onUploadNew();
              }}
              disabled={submitting}
              className="h-9 inline-flex items-center gap-1.5 rounded-full px-3 text-xs font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer disabled:opacity-50"
            >
              <UploadCloud className="h-3.5 w-3.5" strokeWidth={1.5} />
              Upload new
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="h-9 rounded-full px-4 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200/80 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAttach}
                disabled={selected.size === 0 || submitting}
                className="h-9 inline-flex items-center gap-1.5 rounded-full px-4 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {submitting
                  ? 'Attaching…'
                  : selected.size === 0
                  ? 'Attach'
                  : `Attach ${selected.size} document${selected.size === 1 ? '' : 's'}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
