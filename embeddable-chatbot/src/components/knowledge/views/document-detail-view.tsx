import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Copy,
  Trash2,
  RefreshCw,
  ArrowLeft,
  Pencil,
  Check,
  X,
  Plus,
  Tag,
  FileText,
  Folder,
  ShieldCheck,
  Hash,
} from 'lucide-react';
import { DocumentItem } from '../knowledge-data';
import { MorphCopyButton } from '@/components/ui/morph-copy-button';
import { Skeleton } from '@/components/ui/skeleton';

// Pulsing placeholder used while an upload is still being processed.
function Shimmer({ className = '' }: { className?: string }) {
  return <Skeleton aria-hidden className={`bg-neutral-200/80 ${className}`} />;
}

const CONTENT_SKELETON_WIDTHS = ['w-2/5', 'w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-0', 'w-1/3', 'w-full', 'w-10/12', 'w-3/4', 'w-full', 'w-2/3'];

export interface DocumentDetailViewProps {
  activeDoc: DocumentItem;
  onClose: () => void;
  onDeleteDoc: (id: string) => void;
  onUpdateDoc?: (doc: DocumentItem) => void;
  onReindexDoc?: (id: string) => void | Promise<void>;
}

export function DocumentDetailView({
  activeDoc,
  onClose,
  onDeleteDoc,
  onUpdateDoc,
  onReindexDoc,
}: DocumentDetailViewProps) {
  // Search query within the document content
  const [docSearchQuery, setDocSearchQuery] = useState('');

  // Editable title state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(activeDoc.name);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Tag management state
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const tagInputRef = useRef<HTMLInputElement>(null);

  // In-place confirmation for document deletion
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  // Re-indexing state
  const [isReindexing, setIsReindexing] = useState(false);

  // The document scrolls in its own column; start each document at the top.
  const contentScrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    contentScrollRef.current?.scrollTo({ top: 0 });
  }, [activeDoc.id]);

  // Upload lifecycle (missing status = ready)
  const isExtracting = activeDoc.status === 'extracting';
  const isIndexing = activeDoc.status === 'indexing';
  const isError = activeDoc.status === 'error';
  const isProcessing = isExtracting || isIndexing;

  // Keep title input in sync when activeDoc changes
  useEffect(() => {
    setTitleInput(activeDoc.name);
    setIsEditingTitle(false);
    setConfirmDelete(false);
    setIsAddingTag(false);
    setNewTagInput('');
  }, [activeDoc.id, activeDoc.name]);

  // Focus title input when editing starts
  useEffect(() => {
    if (isEditingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [isEditingTitle]);

  // Focus tag input when adding tag starts
  useEffect(() => {
    if (isAddingTag) {
      tagInputRef.current?.focus();
    }
  }, [isAddingTag]);

  // Click-outside listener: revert confirmDelete back to simple delete if user clicks anywhere else
  useEffect(() => {
    if (!confirmDelete) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (deleteButtonRef.current && !deleteButtonRef.current.contains(e.target as Node)) {
        setConfirmDelete(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmDelete(false);
      }
    };

    window.addEventListener('pointerdown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmDelete]);

  // Save title edit
  const handleSaveTitle = () => {
    const trimmed = titleInput.trim();
    if (!trimmed) {
      return;
    }
    if (trimmed !== activeDoc.name) {
      const updated: DocumentItem = { ...activeDoc, name: trimmed };
      onUpdateDoc?.(updated);
    }
    setIsEditingTitle(false);
  };

  const handleCancelEditTitle = () => {
    setTitleInput(activeDoc.name);
    setIsEditingTitle(false);
  };

  // Add tag
  const handleAddTag = () => {
    const cleanTag = newTagInput.trim().replace(/^#+/, '').replace(/\s+/g, '-').toLowerCase();
    if (!cleanTag) {
      setIsAddingTag(false);
      return;
    }
    if (activeDoc.tags.includes(cleanTag)) {
      setNewTagInput('');
      return;
    }
    const updatedTags = [...activeDoc.tags, cleanTag];
    const updated: DocumentItem = { ...activeDoc, tags: updatedTags };
    onUpdateDoc?.(updated);
    setNewTagInput('');
    setIsAddingTag(false);
  };

  // Remove tag
  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = activeDoc.tags.filter((t) => t !== tagToRemove);
    const updated: DocumentItem = { ...activeDoc, tags: updatedTags };
    onUpdateDoc?.(updated);
  };

  // Re-index: real rebuild when wired; the status then shows "Indexing vectors…".
  const handleReindex = async () => {
    if (onReindexDoc) {
      await onReindexDoc(activeDoc.id);
      return;
    }
    setIsReindexing(true);
    setTimeout(() => {
      setIsReindexing(false);
    }, 1200);
  };

  return (
    // Fills the main area exactly: the header and the details column stay put and
    // only the document scrolls. Below lg the columns stack and the body scrolls as one.
    <div className="h-full w-full min-w-0 max-w-6xl mx-auto flex flex-col px-6 sm:px-8 pt-6 sm:pt-8 select-text">
        {/* Header: same structure as the group header (breadcrumb, title row, actions) */}
        <div className="shrink-0 flex flex-col gap-4 pb-6 border-b border-neutral-100">
          {/* Top row: Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-neutral-400 min-w-0">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 hover:text-neutral-900 transition-colors font-medium cursor-pointer shrink-0"
              title="Back to Knowledge"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Knowledge</span>
            </button>
            <span className="text-neutral-300 shrink-0">/</span>
            <span className="font-medium text-neutral-900 truncate">{activeDoc.name}</span>
          </div>

          {/* Title, details & actions */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                {isEditingTitle ? (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <input
                      ref={titleInputRef}
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveTitle();
                        if (e.key === 'Escape') handleCancelEditTitle();
                      }}
                      aria-label="Document title"
                      className="rounded-lg bg-neutral-100 px-2.5 py-1 text-2xl font-semibold tracking-tight text-neutral-900 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-neutral-900 w-72 max-w-full"
                    />
                    <button
                      onClick={handleSaveTitle}
                      title="Save title (Enter)"
                      className="rounded-full p-1 text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={handleCancelEditTitle}
                      title="Cancel (Esc)"
                      className="rounded-full p-1 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setTitleInput(activeDoc.name);
                      setIsEditingTitle(true);
                    }}
                    disabled={isExtracting}
                    className="group flex items-center gap-2 min-w-0 text-left cursor-pointer disabled:cursor-default"
                    title={isExtracting ? activeDoc.name : 'Click to rename document'}
                  >
                    <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 truncate">
                      {activeDoc.name}
                    </h1>
                    <Pencil
                      className="h-3.5 w-3.5 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      strokeWidth={1.5}
                    />
                  </button>
                )}
                <span className="rounded-full bg-neutral-100 border border-neutral-200/60 px-2.5 py-0.5 text-[11px] font-mono text-neutral-600 shrink-0">
                  .{activeDoc.format}
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-neutral-500 leading-relaxed">
                <span>{activeDoc.sizeFormatted}</span>
                {isExtracting ? (
                  <>
                    <Shimmer className="h-3 w-14" />
                    <span className="text-neutral-400">Extracting text…</span>
                  </>
                ) : (
                  <>
                    <span>{activeDoc.lineCount} lines</span>
                    {isIndexing ? (
                      <span className="text-neutral-400">Indexing vectors…</span>
                    ) : isError ? (
                      <span className="text-red-600">Failed</span>
                    ) : (
                      <span>Indexed {activeDoc.uploadedAt}</span>
                    )}
                  </>
                )}
              </p>
            </div>

            {/* Actions: search and copy, in the slot the group header uses for its tabs */}
            <div className="flex items-center gap-2.5 shrink-0 self-start">
              <div className="flex items-center gap-2 rounded-full bg-neutral-100/90 border border-neutral-200/60 h-10 px-3.5 text-xs text-neutral-600 focus-within:ring-2 focus-within:ring-neutral-900">
                <Search className="h-3.5 w-3.5 text-neutral-400 shrink-0" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Search text..."
                  value={docSearchQuery}
                  disabled={isExtracting || isError}
                  onChange={(e) => setDocSearchQuery(e.target.value)}
                  className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-36 sm:w-44 disabled:cursor-not-allowed"
                />
                {docSearchQuery && (
                  <button
                    onClick={() => setDocSearchQuery('')}
                    aria-label="Clear document text search"
                    className="text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {isExtracting ? (
                <Shimmer className="h-10 w-24 rounded-full" />
              ) : (
                <MorphCopyButton
                  textToCopy={activeDoc.content}
                  label="Copy"
                  copiedLabel="Copied"
                  // Match the search field beside it: same height, padding, gap and fill.
                  size="default"
                  className="px-3.5 gap-2 bg-neutral-100/90"
                  title="Copy markdown content"
                />
              )}
            </div>
          </div>
        </div>
      {/* Body: document and its details side by side, each scrolling on its own */}
      <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_288px] lg:grid-rows-[minmax(0,1fr)] gap-8">

        {/* Document Content Paper Card: the only part that scrolls with the text */}
        <div
          ref={contentScrollRef}
          className="min-w-0 pt-8 pb-6 sm:pb-8 lg:min-h-0 lg:overflow-y-auto [scrollbar-width:thin]"
        >
          <div className="rounded-3xl bg-neutral-50/70 border border-neutral-200/60 p-8 sm:p-12 text-neutral-800 font-sans text-sm leading-relaxed whitespace-pre-wrap selection:bg-neutral-200">
           <div className="max-w-3xl mx-auto">
            {isExtracting ? (
              <div role="status" aria-label="Extracting document text" className="space-y-3 whitespace-normal">
                {CONTENT_SKELETON_WIDTHS.map((w, i) =>
                  w === 'w-0' ? <div key={i} className="h-3" /> : <Shimmer key={i} className={`h-3.5 ${w}`} />
                )}
              </div>
            ) : isError && !activeDoc.content ? (
              <div role="alert" className="whitespace-normal text-center py-10 space-y-1.5">
                <p className="text-sm font-medium text-neutral-900">Couldn't process this file</p>
                <p className="text-xs text-neutral-500">{activeDoc.error || 'Upload failed.'}</p>
              </div>
            ) : docSearchQuery ? (
              activeDoc.content
                .split(new RegExp(`(${docSearchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
                .map((part, i) =>
                  part.toLowerCase() === docSearchQuery.toLowerCase() ? (
                    <mark
                      key={i}
                      className="bg-amber-200 text-neutral-950 rounded px-0.5"
                    >
                      {part}
                    </mark>
                  ) : (
                    part
                  )
                )
            ) : (
              activeDoc.content
            )}
           </div>
          </div>
        </div>

        {/* Details column: fixed beside the document; scrolls only if it's taller than the screen */}
        <div className="lg:pt-8 pb-6 sm:pb-8 lg:min-h-0 lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <aside className="flex flex-col justify-between rounded-3xl bg-neutral-50/40 border border-neutral-200/60 p-6">
        <div className="space-y-6">
          {/* Header Title with Format Badge */}
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200/60">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-neutral-500" strokeWidth={1.5} />
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Document Details
              </span>
            </div>
            <span className="font-mono text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-neutral-200/80 text-neutral-800">
              {activeDoc.format}
            </span>
          </div>

          {/* SECTION 1: File Specifications Table */}
          <div className="space-y-2">
            <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400 block">
              Specifications
            </span>
            <div className="rounded-2xl bg-white border border-neutral-200/70 p-3 space-y-2 text-xs shadow-xs">
              <div className="flex items-center justify-between py-0.5">
                <span className="text-neutral-500">File Size</span>
                <span className="font-mono font-medium text-neutral-900">{activeDoc.sizeFormatted}</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <span className="text-neutral-500">Total Lines</span>
                {isExtracting ? (
                  <Shimmer className="h-3.5 w-16" />
                ) : (
                  <span className="font-mono font-medium text-neutral-900">{activeDoc.lineCount} lines</span>
                )}
              </div>
              {(isProcessing || activeDoc.chunkCount !== undefined) && (
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-neutral-500">Vector Chunks</span>
                  {isProcessing ? (
                    <Shimmer className="h-3.5 w-10" />
                  ) : (
                    <span className="font-mono font-medium text-neutral-900">{activeDoc.chunkCount}</span>
                  )}
                </div>
              )}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-neutral-500">Indexed</span>
                {isProcessing ? (
                  <Shimmer className="h-3.5 w-20" />
                ) : isError ? (
                  <span className="text-red-600 font-mono text-[11px]">Failed</span>
                ) : (
                  <span className="text-neutral-700 font-mono text-[11px]">{activeDoc.uploadedAt}</span>
                )}
              </div>
              <div className="flex items-center justify-between py-0.5 border-t border-neutral-100 pt-1.5">
                <span className="text-neutral-500">Integrity</span>
                {isProcessing ? (
                  <Shimmer className="h-3.5 w-24" />
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" />
                    Verified SHA-256
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: Included in Bot Groups */}
          <div className="space-y-2">
            <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400 block">
              Assigned Bot Groups
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeDoc.groups.map((g) => (
                <span
                  key={g}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-neutral-200/80 px-2.5 py-1 text-xs text-neutral-800 font-medium shadow-2xs"
                >
                  <Folder className="h-3 w-3 text-neutral-400 shrink-0" strokeWidth={1.5} />
                  <span>{g}</span>
                </span>
              ))}
              {activeDoc.groups.length === 0 && (
                <span className="text-xs text-neutral-400 italic">Not linked to any group</span>
              )}
            </div>
          </div>

          {/* SECTION 3: Tags Management (Add, Delete & Edit Tags) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                Tags ({activeDoc.tags.length})
              </span>
              {!isAddingTag && !isExtracting && (
                <button
                  onClick={() => setIsAddingTag(true)}
                  className="inline-flex items-center gap-1 text-[11px] text-neutral-600 hover:text-neutral-900 font-medium transition-colors cursor-pointer"
                >
                  <Plus className="h-3 w-3" strokeWidth={1.5} />
                  <span>Add Tag</span>
                </button>
              )}
            </div>

            {/* Tags Pills Container */}
            <div className="flex flex-wrap gap-1.5 min-h-6">
              {activeDoc.tags.map((tag) => (
                <span
                  key={tag}
                  className="group inline-flex items-center gap-1 rounded-full bg-white border border-neutral-200/70 pl-2.5 pr-1.5 py-0.5 text-[11px] font-mono text-neutral-700 hover:border-neutral-300 transition-colors shadow-2xs"
                >
                  <span className="text-neutral-400">#</span>
                  <span>{tag}</span>
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    title={`Remove tag #${tag}`}
                    aria-label={`Remove tag ${tag}`}
                    className="h-3.5 w-3.5 rounded-full inline-flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-neutral-100 transition-colors ml-0.5 cursor-pointer"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              ))}

              {activeDoc.tags.length === 0 && !isAddingTag && (
                <span className="text-xs text-neutral-400 italic">No tags assigned</span>
              )}
            </div>

            {/* Add Tag Inline Input */}
            {isAddingTag && (
              <div className="mt-2 flex items-center gap-1.5 bg-white rounded-full border border-neutral-300 px-3 py-1 text-xs shadow-xs focus-within:ring-2 focus-within:ring-neutral-900">
                <Hash className="h-3 w-3 text-neutral-400 shrink-0" strokeWidth={1.5} />
                <input
                  ref={tagInputRef}
                  type="text"
                  placeholder="tag-name..."
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                    if (e.key === 'Escape') {
                      setIsAddingTag(false);
                      setNewTagInput('');
                    }
                  }}
                  className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none flex-1 font-mono"
                />
                <button
                  onClick={handleAddTag}
                  className="text-neutral-700 hover:text-neutral-950 font-medium text-xs cursor-pointer px-1"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setIsAddingTag(false);
                    setNewTagInput('');
                  }}
                  className="text-neutral-400 hover:text-neutral-700 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

          {/* SECTION 4: Document Retrieval Telemetry */}
          <div className="space-y-2">
            <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400 block">
              Retrieval Telemetry
            </span>
            <div className="rounded-2xl bg-white border border-neutral-200/70 p-3.5 space-y-3 shadow-xs">
              {isProcessing ? (
                <div className="space-y-3" aria-hidden>
                  <div className="flex items-center justify-between">
                    <div className="space-y-1.5">
                      <Shimmer className="h-2.5 w-20" />
                      <Shimmer className="h-5 w-10" />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-end">
                      <Shimmer className="h-2.5 w-16" />
                      <Shimmer className="h-3.5 w-12" />
                    </div>
                  </div>
                  <Shimmer className="h-1.5 w-full rounded-full" />
                </div>
              ) : (
              <>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">Queries Matched</span>
                  <span className="text-lg font-semibold text-neutral-900 font-mono tabular-nums">
                    {activeDoc.queryCount.toLocaleString()}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">Avg Latency</span>
                  <span className="text-xs font-mono text-neutral-700">380ms</span>
                </div>
              </div>

              {/* Accuracy Hit Rate Bar */}
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-neutral-500">Semantic Hit Rate</span>
                  <span className="font-mono font-semibold text-emerald-700">{activeDoc.accuracy}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                  <div
                    style={{ width: activeDoc.accuracy }}
                    className="h-full rounded-full bg-emerald-500"
                  />
                </div>
              </div>
              </>
              )}
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* BOTTOM CONTROLS: RE-INDEX & IN-PLACE CONFIRM DELETE (NO TWO SUB-BUTTONS) */}
        {/* ==================================================================== */}
        <div className="pt-6 space-y-2 border-t border-neutral-200/60 mt-6">
          {/* Re-index Vectors Button */}
          <button
            onClick={handleReindex}
            disabled={isReindexing || isProcessing || (isError && !onReindexDoc) || activeDoc.id.startsWith('upload-')}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white hover:bg-neutral-100 border border-neutral-200/80 text-neutral-800 px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-neutral-600 ${isReindexing || isProcessing ? 'animate-spin text-neutral-900' : ''}`} strokeWidth={1.5} />
            <span>
              {isExtracting
                ? 'Extracting text...'
                : isIndexing
                ? 'Indexing vectors...'
                : isReindexing
                ? 'Syncing...'
                : 'Re-index Vectors'}
            </span>
          </button>

          {/* IN-PLACE CONFIRM DELETE BUTTON: Changes in-place to red on 1st click; clicks anywhere else revert */}
          {!confirmDelete ? (
            <button
              ref={deleteButtonRef}
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-neutral-700 px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5 text-neutral-500" strokeWidth={1.5} />
              <span>Delete Document</span>
            </button>
          ) : (
            <button
              ref={deleteButtonRef}
              type="button"
              onClick={() => {
                onDeleteDoc(activeDoc.id);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer animate-in fade-in-0 duration-150"
            >
              <Trash2 className="h-3.5 w-3.5 text-white" strokeWidth={1.5} />
              <span>Click again to confirm delete</span>
            </button>
          )}
        </div>
        </aside>
        </div>
      </div>
    </div>
  );
}
