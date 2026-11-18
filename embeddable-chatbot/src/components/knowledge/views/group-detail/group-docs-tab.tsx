import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, Plus, Unlink } from 'lucide-react';
import {
  EmptyRow,
  SortTh,
  TableFrame,
  TableHead,
  TablePager,
  Th,
  applySort,
  tableClass,
  tbodyClass,
  tdClass,
  trClass,
  useCycleSort,
  usePaged,
} from '../../table-kit';
import { DocumentItem, GroupItem } from '../../knowledge-data';
import { GenericDocIcon } from '../../knowledge-icons';
import { AttachDocumentsModal, type AttachDocumentsResult } from './attach-documents-modal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type DocSortCol = 'name' | 'format' | 'size' | 'queries' | 'accuracy';

const SORT_COLUMNS: { col: DocSortCol; label: string }[] = [
  { col: 'name', label: 'Document' },
  { col: 'format', label: 'Format' },
  { col: 'size', label: 'Size' },
  { col: 'queries', label: 'Queries' },
  { col: 'accuracy', label: 'Accuracy' },
];

export interface GroupDocsTabProps {
  activeGroup: GroupItem;
  groupDocs: DocumentItem[];
  onSelectDoc: (id: string) => void;
  onUnlinkDoc?: (id: string) => void;
  onDeleteDoc?: (id: string) => void;
  onAttachDocClick: () => void;
  /** The whole library, for picking existing documents to attach. */
  allDocuments?: DocumentItem[];
  onAttachDocs?: (documentIds: string[]) => Promise<AttachDocumentsResult>;
  mounted: boolean;
}

export function GroupDocsTab({
  activeGroup,
  groupDocs,
  onSelectDoc,
  onUnlinkDoc,
  onDeleteDoc,
  onAttachDocClick,
  allDocuments,
  onAttachDocs,
  mounted,
}: GroupDocsTabProps) {
  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const attachedIds = useMemo(() => new Set(groupDocs.map((d) => d.id)), [groupDocs]);
  const [docSearch, setDocSearch] = useState('');
  const [docFormatFilter, setDocFormatFilter] = useState<string>('all');
  const [docSort, toggleDocSort] = useCycleSort<DocSortCol>({ col: 'name', dir: 'asc' });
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
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmDeleteDocId]);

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
    return applySort(result, docSort, (a, b, col) => {
      switch (col) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'format':
          return a.format.localeCompare(b.format);
        case 'size':
          return a.sizeBytes - b.sizeBytes;
        case 'queries':
          return a.queryCount - b.queryCount;
        case 'accuracy':
          return parseFloat(a.accuracy) - parseFloat(b.accuracy);
      }
    });  }, [groupDocs, docFormatFilter, docSearch, docSort]);

  const paged = usePaged(processedDocs, [docSearch, docFormatFilter, docSort]);

  return (
    <div className="space-y-4">
      {mounted && isAttachOpen && onAttachDocs && allDocuments && (
        <AttachDocumentsModal
          groupName={activeGroup.name}
          documents={allDocuments}
          attachedIds={attachedIds}
          onAttach={onAttachDocs}
          onUploadNew={onAttachDocClick}
          onClose={() => setIsAttachOpen(false)}
        />
      )}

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

          {/* Attach Document Button: pick from the library (upload is offered inside) */}
          <button
            onClick={() => (onAttachDocs && allDocuments ? setIsAttachOpen(true) : onAttachDocClick())}
            className="h-8 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span className="whitespace-nowrap">Attach Document</span>
          </button>

        </div>
      </div>

      <TableFrame
        label="Documents"
        footer={<TablePager paged={paged} noun="documents" />}
      >
        <table className={tableClass}>
          <TableHead>
            {SORT_COLUMNS.map(({ col, label }) => (
              <SortTh key={col} label={label} col={col} sort={docSort} onSort={toggleDocSort} />
            ))}
            <Th align="right" className="w-36">
              Actions
            </Th>
          </TableHead>          <tbody className={tbodyClass}>
            {paged.rows.map((doc) => (
              <tr key={doc.id} className={trClass}>
                <td className={`${tdClass} font-medium`}>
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
                <td className={`${tdClass} font-mono text-neutral-500 uppercase`}>
                  {doc.format}
                </td>
                <td className={`${tdClass} font-mono text-neutral-500`}>
                  {doc.sizeFormatted}
                </td>
                <td className={`${tdClass} font-mono text-neutral-800 font-medium`}>
                  {doc.queryCount.toLocaleString()}
                </td>
                <td className={`${tdClass} font-mono`}>
                  <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                    {doc.accuracy}
                  </span>
                </td>
                <td className={`${tdClass} text-right`}>
                  <div
                    className="inline-flex items-center gap-1.5 justify-end"
                    ref={confirmDeleteDocId === doc.id ? deleteDocBtnRef : undefined}
                  >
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
              <EmptyRow colSpan={6}>No documents match your filter.</EmptyRow>
            )}
          </tbody>
        </table>
      </TableFrame>
    </div>
  );
}
