import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Copy,
  Trash2,
  RefreshCw,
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
import { toast } from 'sonner';

export interface DocumentDetailViewProps {
  activeDoc: DocumentItem;
  onClose: () => void;
  onDeleteDoc: (id: string) => void;
  onUpdateDoc?: (doc: DocumentItem) => void;
}

export function DocumentDetailView({
  activeDoc,
  onClose,
  onDeleteDoc,
  onUpdateDoc,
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
      toast.error('Document title cannot be empty');
      return;
    }
    if (trimmed !== activeDoc.name) {
      const updated: DocumentItem = { ...activeDoc, name: trimmed };
      onUpdateDoc?.(updated);
      toast.success(`Renamed document to "${trimmed}"`);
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
      toast.error(`Tag #${cleanTag} already exists`);
      setNewTagInput('');
      return;
    }
    const updatedTags = [...activeDoc.tags, cleanTag];
    const updated: DocumentItem = { ...activeDoc, tags: updatedTags };
    onUpdateDoc?.(updated);
    toast.success(`Added tag #${cleanTag}`);
    setNewTagInput('');
    setIsAddingTag(false);
  };

  // Remove tag
  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = activeDoc.tags.filter((t) => t !== tagToRemove);
    const updated: DocumentItem = { ...activeDoc, tags: updatedTags };
    onUpdateDoc?.(updated);
    toast.success(`Removed tag #${tagToRemove}`);
  };

  // Trigger Re-indexing simulation
  const handleReindex = () => {
    setIsReindexing(true);
    toast.info(`Re-indexing vector embeddings for "${activeDoc.name}"...`);
    setTimeout(() => {
      setIsReindexing(false);
      toast.success('Vector embeddings synchronized (SHA-256 verified)');
    }, 1200);
  };

  return (
    <div className="flex h-full w-full bg-white select-text">
      {/* ==================================================================== */}
      {/* COLUMN 1: DOCUMENT CONTENT VIEWER (CLEAN, MINIMAL, NO CHUNKS/CLOSE) */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto p-8 lg:p-10 border-r border-neutral-100">
        {/* Header Breadcrumb & Document Actions */}
        <div className="flex items-center justify-between pb-8 gap-4">
          {/* Breadcrumb with Editable Document Title */}
          <div className="flex items-center gap-2 text-xs text-neutral-400 min-w-0">
            <button
              onClick={onClose}
              className="hover:text-neutral-900 transition-colors duration-100 font-medium shrink-0 cursor-pointer"
            >
              Knowledge
            </button>
            <span className="shrink-0 text-neutral-300">/</span>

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
                  className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-900 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-neutral-900 w-64 max-w-full"
                />
                <button
                  onClick={handleSaveTitle}
                  title="Save title (Enter)"
                  className="rounded-full p-1 text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handleCancelEditTitle}
                  title="Cancel (Esc)"
                  className="rounded-full p-1 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => {
                  setTitleInput(activeDoc.name);
                  setIsEditingTitle(true);
                }}
                className="flex items-center gap-1.5 group cursor-pointer truncate rounded px-1.5 py-0.5 -mx-1.5 hover:bg-neutral-100 transition-colors"
                title="Click to rename document"
              >
                <span className="text-neutral-900 font-medium truncate">{activeDoc.name}</span>
                <Pencil className="h-3 w-3 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" strokeWidth={1.5} />
              </div>
            )}
          </div>

          {/* Right Header Controls: Search & Copy (Zero Chunks Switcher, Zero Close Button) */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Live Document Text Search */}
            <div className="flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-1.5 text-xs text-neutral-600 focus-within:ring-2 focus-within:ring-neutral-900">
              <Search className="h-3.5 w-3.5 text-neutral-400 shrink-0" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Search text..."
                value={docSearchQuery}
                onChange={(e) => setDocSearchQuery(e.target.value)}
                className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-36 sm:w-48"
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

            {/* Copy Content Button */}
            <button
              onClick={() => {
                navigator.clipboard.writeText(activeDoc.content);
                toast.success('Document copied to clipboard');
              }}
              className="flex items-center gap-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200/80 px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors cursor-pointer"
              title="Copy markdown content"
            >
              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Copy</span>
            </button>
          </div>
        </div>

        {/* Document Content Paper Card */}
        <div className="max-w-3xl mx-auto w-full flex-1 pb-16">
          <div className="rounded-3xl bg-neutral-50/70 border border-neutral-200/60 p-8 sm:p-12 text-neutral-800 font-sans text-sm leading-relaxed whitespace-pre-wrap selection:bg-neutral-200">
            {docSearchQuery ? (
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

      {/* ==================================================================== */}
      {/* COLUMN 2: REDESIGNED METADATA SIDEBAR (CLEAN, STRUCTURED & INTERACTIVE) */}
      {/* ==================================================================== */}
      <div className="w-80 shrink-0 bg-neutral-50/40 flex flex-col justify-between p-6 sm:p-7 overflow-y-auto">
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
                <span className="font-mono font-medium text-neutral-900">{activeDoc.lineCount} lines</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <span className="text-neutral-500">Indexed</span>
                <span className="text-neutral-700 font-mono text-[11px]">{activeDoc.uploadedAt}</span>
              </div>
              <div className="flex items-center justify-between py-0.5 border-t border-neutral-100 pt-1.5">
                <span className="text-neutral-500">Integrity</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  Verified SHA-256
                </span>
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
            </div>
          </div>

          {/* SECTION 3: Tags Management (Add, Delete & Edit Tags) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                Tags ({activeDoc.tags.length})
              </span>
              {!isAddingTag && (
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
            disabled={isReindexing}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white hover:bg-neutral-100 border border-neutral-200/80 text-neutral-800 px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-neutral-600 ${isReindexing ? 'animate-spin text-neutral-900' : ''}`} strokeWidth={1.5} />
            <span>{isReindexing ? 'Syncing...' : 'Re-index Vectors'}</span>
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
                toast.success(`Deleted "${activeDoc.name}"`);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer animate-in fade-in-0 duration-150"
            >
              <Trash2 className="h-3.5 w-3.5 text-white" strokeWidth={1.5} />
              <span>Click again to confirm delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
