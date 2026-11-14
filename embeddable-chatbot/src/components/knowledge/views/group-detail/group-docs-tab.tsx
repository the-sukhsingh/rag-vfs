import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Plus,
  Maximize2,
  ArrowUpDown,
  Trash2,
  Unlink,
  X,
} from 'lucide-react';
import { DocumentItem, GroupItem } from '../../knowledge-data';
import { GenericDocIcon } from '../../knowledge-icons';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export interface GroupDocsTabProps {
  activeGroup: GroupItem;
  groupDocs: DocumentItem[];
  onSelectDoc: (id: string) => void;
  onUnlinkDoc?: (id: string) => void;
  onDeleteDoc?: (id: string) => void;
  onAttachDocClick: () => void;
  mounted: boolean;
}

export function GroupDocsTab({
  activeGroup,
  groupDocs,
  onSelectDoc,
  onUnlinkDoc,
  onDeleteDoc,
  onAttachDocClick,
  mounted,
}: GroupDocsTabProps) {
  const [docSearch, setDocSearch] = useState('');
  const [docFormatFilter, setDocFormatFilter] = useState<string>('all');
  const [docSortCol, setDocSortCol] = useState<'name' | 'format' | 'size' | 'queries' | 'accuracy'>('name');
  const [docSortDir, setDocSortDir] = useState<'asc' | 'desc'>('asc');
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
  const [confirmDeleteDocId, setConfirmDeleteDocId] = useState<string | null>(null);
  const deleteDocBtnRef = useRef<HTMLDivElement>(null);

  // Click-outside listener for delete confirmation
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (confirmDeleteDocId && deleteDocBtnRef.current && !deleteDocBtnRef.current.contains(target)) {
        setConfirmDeleteDocId(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmDeleteDocId(null);
        setIsDocsModalOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmDeleteDocId]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (isDocsModalOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isDocsModalOpen]);

  // Processed docs: filter & sort
  const processedDocs = useMemo(() => {
    let result = [...groupDocs];
    if (docFormatFilter !== 'all') {
      result = result.filter((d) => d.format.toLowerCase() === docFormatFilter.toLowerCase());
    }
    if (docSearch.trim()) {
      const q = docSearch.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.format.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    result.sort((a, b) => {
      let cmp = 0;
      switch (docSortCol) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'format':
          cmp = a.format.localeCompare(b.format);
          break;
        case 'size':
          cmp = a.sizeBytes - b.sizeBytes;
          break;
        case 'queries':
          cmp = a.queryCount - b.queryCount;
          break;
        case 'accuracy':
          cmp = parseFloat(a.accuracy) - parseFloat(b.accuracy);
          break;
      }
      return docSortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [groupDocs, docFormatFilter, docSearch, docSortCol, docSortDir]);

  return (
    <div className="space-y-4">
      {/* Table Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-neutral-900">
              Knowledge Base Documents
            </h3>
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
              {processedDocs.length} linked
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Documents linked to {activeGroup.name} for deterministic retrieval grounding.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
          {/* Search input */}
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search docs or tags..."
              value={docSearch}
              onChange={(e) => setDocSearch(e.target.value)}
              className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
            />
          </div>

          {/* Format Filter - Fixed width w-[130px] prevents full-width expansion bug */}
          <Select value={docFormatFilter} onValueChange={setDocFormatFilter}>
            <SelectTrigger className="h-8 w-[130px] rounded-full bg-neutral-100/90 border-neutral-200/40 px-3 text-xs text-neutral-700 font-medium cursor-pointer shadow-none whitespace-nowrap shrink-0">
              <SelectValue placeholder="Format" />
            </SelectTrigger>
            <SelectContent align="end" className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
              <SelectItem value="all" className="rounded-lg text-xs py-1.5 cursor-pointer">All Formats</SelectItem>
              <SelectItem value="md" className="rounded-lg text-xs py-1.5 cursor-pointer">Markdown (.md)</SelectItem>
              <SelectItem value="pdf" className="rounded-lg text-xs py-1.5 cursor-pointer">PDF (.pdf)</SelectItem>
              <SelectItem value="json" className="rounded-lg text-xs py-1.5 cursor-pointer">JSON (.json)</SelectItem>
              <SelectItem value="txt" className="rounded-lg text-xs py-1.5 cursor-pointer">Text (.txt)</SelectItem>
            </SelectContent>
          </Select>

          {/* Attach Document Button */}
          <button
            onClick={onAttachDocClick}
            className="h-8 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span className="whitespace-nowrap">Attach Document</span>
          </button>

          {/* Maximize Table Button */}
          <button
            onClick={() => setIsDocsModalOpen(true)}
            className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
            title="Maximize Documents Table"
          >
            <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Sleek Minimal Table Design */}
      <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
        <table className="w-full min-w-[650px] text-left text-xs">
          <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
            <tr>
              <th
                onClick={() => {
                  if (docSortCol === 'name') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setDocSortCol('name'); setDocSortDir('asc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Document Name</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (docSortCol === 'format') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setDocSortCol('format'); setDocSortDir('asc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Format</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (docSortCol === 'size') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setDocSortCol('size'); setDocSortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Size</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (docSortCol === 'queries') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setDocSortCol('queries'); setDocSortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Total Queries</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (docSortCol === 'accuracy') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setDocSortCol('accuracy'); setDocSortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Accuracy</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th className="py-3 px-4 text-right font-medium text-neutral-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-neutral-800">
            {processedDocs.map((doc) => (
              <tr key={doc.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                <td className="py-3 px-4 font-medium">
                  <div className="flex items-center gap-2.5">
                    <GenericDocIcon format={doc.format} />
                    <button
                      onClick={() => onSelectDoc(doc.id)}
                      className="hover:underline text-neutral-900 font-medium text-left truncate max-w-xs cursor-pointer"
                    >
                      {doc.name}
                    </button>
                    {doc.tags?.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="hidden lg:inline-block rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-mono text-neutral-500"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-neutral-500 uppercase">
                  {doc.format}
                </td>
                <td className="py-3 px-4 font-mono text-neutral-500">
                  {doc.sizeFormatted}
                </td>
                <td className="py-3 px-4 font-mono text-neutral-800 font-medium">
                  {doc.queryCount.toLocaleString()}
                </td>
                <td className="py-3 px-4 font-mono">
                  <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                    {doc.accuracy}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div
                    className="inline-flex items-center gap-1.5 justify-end"
                    ref={confirmDeleteDocId === doc.id ? deleteDocBtnRef : undefined}
                  >
                    <button
                      onClick={() => onSelectDoc(doc.id)}
                      className="h-7 inline-flex items-center rounded-full bg-neutral-100 px-3 text-[11px] font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      View Doc
                    </button>
                    {confirmDeleteDocId === doc.id ? (
                      <button
                        onClick={() => {
                          if (onUnlinkDoc) {
                            onUnlinkDoc(doc.id);
                          } else if (onDeleteDoc) {
                            onDeleteDoc(doc.id);
                          }
                          setConfirmDeleteDocId(null);
                        }}
                        className="h-7 inline-flex items-center rounded-full bg-amber-600 hover:bg-amber-700 text-white px-3 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Confirm Unlink
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteDocId(doc.id)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-amber-600 transition-colors cursor-pointer shrink-0"
                        title="Unlink document from group (keeps file in library)"
                      >
                        <Unlink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {processedDocs.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-400 text-xs italic">
                  No documents match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FULLSCREEN MAXIMIZE MODAL */}
      {mounted && isDocsModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} • Knowledge Base Documents
                </h3>
                <p className="text-xs text-neutral-500">
                  Full multi-cluster knowledge base document partitions and retrieval metrics.
                </p>
              </div>
              <button
                onClick={() => setIsDocsModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Document Name</th>
                    <th className="py-3 px-4 font-medium">Format</th>
                    <th className="py-3 px-4 font-medium">Size</th>
                    <th className="py-3 px-4 font-medium">Total Queries</th>
                    <th className="py-3 px-4 font-medium">Accuracy</th>
                    <th className="py-3 px-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-medium flex items-center gap-2">
                        <GenericDocIcon format={doc.format} />
                        <span>{doc.name}</span>
                      </td>
                      <td className="py-3 px-4 font-mono uppercase text-neutral-500">{doc.format}</td>
                      <td className="py-3 px-4 font-mono text-neutral-500">{doc.sizeFormatted}</td>
                      <td className="py-3 px-4 font-mono font-medium">{doc.queryCount.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-emerald-700 font-semibold">{doc.accuracy}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setIsDocsModalOpen(false);
                            onSelectDoc(doc.id);
                          }}
                          className="h-7 inline-flex items-center rounded-full bg-neutral-100 px-3 text-xs text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Open Document
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
