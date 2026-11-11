import React, { useState } from 'react';
import {
  Search,
  Copy,
  X,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { DocumentItem } from '../knowledge-data';
import { toast } from 'sonner';

export interface DocumentDetailViewProps {
  activeDoc: DocumentItem;
  onClose: () => void;
  onDeleteDoc: (id: string) => void;
}

export function DocumentDetailView({
  activeDoc,
  onClose,
  onDeleteDoc,
}: DocumentDetailViewProps) {
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [showChunkView, setShowChunkView] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="flex h-full w-full">
      {/* Column 1: Document View (4/5 width) */}
      <div className="w-4/5 flex flex-col h-full overflow-y-auto p-8">
        {/* Header breadcrumb & search */}
        <div className="flex items-center justify-between pb-6">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <button
              onClick={onClose}
              className="hover:text-neutral-800 transition-colors duration-100"
            >
              Knowledge
            </button>
            <span>/</span>
            <span className="text-neutral-700 font-medium">{activeDoc.name}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Live search input */}
            <div className="flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-1.5 text-xs text-neutral-600">
              <Search className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Search document text..."
                value={docSearchQuery}
                onChange={(e) => setDocSearchQuery(e.target.value)}
                className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-48"
              />
              {docSearchQuery && (
                <button
                  onClick={() => setDocSearchQuery('')}
                  className="text-neutral-400 hover:text-neutral-700"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* View Switcher: Document vs Semantic Chunks */}
            <div className="flex items-center rounded-full bg-neutral-100 p-0.5 text-xs">
              <button
                onClick={() => setShowChunkView(false)}
                className={`rounded-full px-3 py-1 font-medium transition-colors duration-100 ${
                  !showChunkView
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Source
              </button>
              <button
                onClick={() => setShowChunkView(true)}
                className={`rounded-full px-3 py-1 font-medium transition-colors duration-100 ${
                  showChunkView
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                VFS Chunks ({activeDoc.chunks?.length || 2})
              </button>
            </div>

            <button
              onClick={() => {
                navigator.clipboard.writeText(activeDoc.content);
                toast.success('Document copied to clipboard');
              }}
              className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
            >
              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Copy</span>
            </button>

            <button
              onClick={onClose}
              title="Close document"
              aria-label="Close document"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Main Content Viewer (4/5 width container) */}
        <div className="max-w-3xl mx-auto w-full flex-1">
          {!showChunkView ? (
            <div className="rounded-2xl bg-neutral-50 p-8 text-neutral-800 font-sans text-sm leading-relaxed whitespace-pre-wrap selection:bg-neutral-300">
              {docSearchQuery ? (
                activeDoc.content
                  .split(new RegExp(`(${docSearchQuery})`, 'gi'))
                  .map((part, i) =>
                    part.toLowerCase() === docSearchQuery.toLowerCase() ? (
                      <mark
                        key={i}
                        className="bg-neutral-300 text-neutral-950 rounded px-0.5"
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
          ) : (
            /* Semantic Chunks Breakdown View */
            <div className="space-y-4">
              <div className="text-xs text-neutral-500 mb-2">
                POSIX Virtual File System deterministic vector partitions for this document.
              </div>
              {(activeDoc.chunks || [
                {
                  id: 'chk-1',
                  title: 'Primary Section',
                  content: activeDoc.content.slice(0, 300),
                  byteRange: 'bytes 0-300',
                },
              ]).map((chunk, idx) => (
                <div
                  key={chunk.id}
                  className="rounded-2xl bg-neutral-50 p-6 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-neutral-900">
                      Chunk #{idx + 1}: {chunk.title}
                    </span>
                    <span className="font-mono text-neutral-400 text-[11px]">
                      {chunk.byteRange}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-700 leading-relaxed font-mono whitespace-pre-wrap">
                    {chunk.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Column 2: Metadata & Controls (1/5 width) */}
      <div className="w-1/5 bg-neutral-50 flex flex-col justify-between p-6">
        <div className="space-y-6">
          {/* File Metadata */}
          <div>
            <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-3">
              Metadata
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Format</span>
                <span className="font-mono text-neutral-900 uppercase font-medium">
                  {activeDoc.format}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Size</span>
                <span className="font-mono text-neutral-900 font-medium">
                  {activeDoc.sizeFormatted}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Lines</span>
                <span className="font-mono text-neutral-900 font-medium">
                  {activeDoc.lineCount}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Uploaded</span>
                <span className="text-neutral-900">{activeDoc.uploadedAt}</span>
              </div>
            </div>
          </div>

          {/* Included in Groups */}
          <div>
            <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-3">
              Included In Groups
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {activeDoc.groups.map((g) => (
                <span
                  key={g}
                  className="rounded-full bg-neutral-200/80 px-2.5 py-1 text-[11px] text-neutral-800 font-medium"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Tags
              </h3>
              <button
                onClick={() => setIsAddingTag((v) => !v)}
                className="text-[10px] text-neutral-500 hover:text-neutral-900"
              >
                + Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activeDoc.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-neutral-200/60 px-2.5 py-0.5 text-[10px] text-neutral-600 font-mono"
                >
                  #{t}
                </span>
              ))}
            </div>

            {isAddingTag && (
              <div className="mt-2 flex items-center gap-1">
                <input
                  type="text"
                  placeholder="tag-name"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  className="flex-1 rounded-full bg-neutral-200/70 px-2.5 py-1 text-[11px] text-neutral-900 focus:outline-none"
                />
                <button
                  onClick={() => {
                    if (newTagInput.trim()) {
                      activeDoc.tags.push(newTagInput.trim());
                      setNewTagInput('');
                      setIsAddingTag(false);
                      toast.success('Tag added');
                    }
                  }}
                  className="rounded-full bg-neutral-900 px-2 py-1 text-[10px] text-white"
                >
                  Save
                </button>
              </div>
            )}
          </div>

          {/* Analytics */}
          <div>
            <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-3">
              Document Analytics
            </h3>
            <div className="rounded-2xl bg-neutral-100 p-3 space-y-3">
              <div>
                <span className="text-[10px] text-neutral-500 block">Queries Matched</span>
                <span className="text-base font-semibold text-neutral-900 font-mono">
                  {activeDoc.queryCount.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">Retrieval Hit Rate</span>
                <span className="text-xs font-semibold text-neutral-900 font-mono">
                  {activeDoc.accuracy}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">Avg Latency</span>
                <span className="text-xs font-mono text-neutral-700">380ms</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="pt-6 space-y-2">
          <button
            onClick={() => {
              toast.success(`Re-indexing vectors for ${activeDoc.name}...`);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-200/80 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-300/80"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Re-index Vectors</span>
          </button>

          {/* Safe Confirmation Delete state */}
          {confirmDelete ? (
            <div className="rounded-2xl bg-neutral-200 p-2 space-y-1.5 text-center">
              <span className="text-[11px] font-medium text-neutral-900 block">
                Confirm deletion?
              </span>
              <div className="flex gap-1 justify-center">
                <button
                  onClick={() => {
                    onDeleteDoc(activeDoc.id);
                    setConfirmDelete(false);
                    toast.success(`Deleted ${activeDoc.name}`);
                  }}
                  className="rounded-full bg-neutral-900 px-3 py-1 text-xs text-white"
                >
                  Yes, delete
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-700 hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Delete Document</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

