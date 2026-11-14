import React, { useState, useRef, useEffect } from 'react';
import {
  Sliders,
  Cpu,
  Zap,
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ApiKeyItem, GroupItem } from '../../knowledge-data';
import { toast } from 'sonner';

export interface GroupSettingsTabProps {
  activeGroup: GroupItem;
  groupKeys: ApiKeyItem[];
  onUpdateGroup?: (updated: GroupItem) => void;
  onDeleteGroup: (groupId: string) => void;
  onBackToDashboard: () => void;
}

export function GroupSettingsTab({
  activeGroup,
  groupKeys,
  onUpdateGroup,
  onDeleteGroup,
  onBackToDashboard,
}: GroupSettingsTabProps) {
  const [editName, setEditName] = useState(activeGroup.name);
  const [editSlug, setEditSlug] = useState(activeGroup.slug);
  const [editDescription, setEditDescription] = useState(activeGroup.description);
  const [selectedModel, setSelectedModel] = useState('claude-3-5-sonnet');
  const [selectedEmbedding, setSelectedEmbedding] = useState('text-embedding-3-large');
  const [similarityThreshold, setSimilarityThreshold] = useState(0.78);
  const [topKChunks, setTopKChunks] = useState('8');
  const [hybridSearch, setHybridSearch] = useState(true);
  const [systemPrompt, setSystemPrompt] = useState(
    `You are the official ${activeGroup.name} knowledge assistant. Ground all factual assertions strictly on linked documents with deterministic citation verification.`
  );
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState(false);
  const deleteGroupBtnRef = useRef<HTMLButtonElement>(null);

  // Sync inputs when activeGroup changes
  useEffect(() => {
    setEditName(activeGroup.name);
    setEditSlug(activeGroup.slug);
    setEditDescription(activeGroup.description);
    setConfirmDeleteGroup(false);
  }, [activeGroup.id, activeGroup.name, activeGroup.slug, activeGroup.description]);

  // Click outside and escape key listener
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (confirmDeleteGroup && deleteGroupBtnRef.current && !deleteGroupBtnRef.current.contains(target)) {
        setConfirmDeleteGroup(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmDeleteGroup(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmDeleteGroup]);

  // Handler for Saving Group Settings
  const handleSaveSettings = () => {
    if (!editName.trim()) {
      toast.error('Group name cannot be empty');
      return;
    }
    const updated: GroupItem = {
      ...activeGroup,
      name: editName.trim(),
      slug: editSlug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
      description: editDescription.trim(),
    };
    onUpdateGroup?.(updated);
    toast.success(`Saved settings for ${updated.name}`);
  };

  // Handler for Executing Delete Group
  const handleExecuteDeleteGroup = () => {
    onDeleteGroup(activeGroup.id);
    setConfirmDeleteGroup(false);
    toast.success(`Permanently deleted ${activeGroup.name}`);
    onBackToDashboard();
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-neutral-900">
          Bot Group Settings & Configuration
        </h3>
        <p className="text-xs text-neutral-500 mt-0.5">
          Manage identity, model routing, retrieval parameters, and lifecycle for {activeGroup.name}.
        </p>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CARD 1: Identity & Metadata */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-neutral-600" />
            <h4 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
              Identity & Metadata
            </h4>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-neutral-600 font-medium mb-1">Group Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl bg-neutral-50 border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
              />
            </div>

            <div>
              <label className="block text-neutral-600 font-medium mb-1">URL Identifier / Slug</label>
              <div className="flex items-center rounded-xl bg-neutral-100 border border-neutral-200 px-3 py-2 text-xs font-mono text-neutral-600">
                <span>https://api.ragvfs.internal/v1/</span>
                <input
                  type="text"
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                  className="bg-transparent font-mono text-neutral-900 focus:outline-none flex-1 ml-0.5"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-600 font-medium mb-1">Description</label>
              <textarea
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full rounded-xl bg-neutral-50 border border-neutral-200 p-2.5 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 resize-none"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleSaveSettings}
                className="h-8 inline-flex items-center rounded-full bg-neutral-900 px-4 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
              >
                Save Identity Changes
              </button>
            </div>
          </div>
        </div>

        {/* CARD 2: Model Routing & RAG Defaults */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-neutral-600" />
            <h4 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
              Model Routing & RAG Defaults
            </h4>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block text-neutral-600 font-medium mb-1">Default Reasoning Engine</label>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger className="w-full rounded-xl bg-neutral-50 border-neutral-200 text-xs text-neutral-900 cursor-pointer shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
                  <SelectItem value="claude-3-5-sonnet" className="rounded-lg text-xs py-1.5 cursor-pointer">
                    Claude 3.5 Sonnet (Recommended)
                  </SelectItem>
                  <SelectItem value="gpt-4o" className="rounded-lg text-xs py-1.5 cursor-pointer">
                    GPT-4o (Omni)
                  </SelectItem>
                  <SelectItem value="gemini-1-5-pro" className="rounded-lg text-xs py-1.5 cursor-pointer">
                    Gemini 1.5 Pro
                  </SelectItem>
                  <SelectItem value="llama-3-3-70b" className="rounded-lg text-xs py-1.5 cursor-pointer">
                    Llama 3.3 70B (Edge Self-Hosted)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-neutral-600 font-medium mb-1">Embedding Partition</label>
              <Select value={selectedEmbedding} onValueChange={setSelectedEmbedding}>
                <SelectTrigger className="w-full rounded-xl bg-neutral-50 border-neutral-200 text-xs text-neutral-900 cursor-pointer shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
                  <SelectItem value="text-embedding-3-large" className="rounded-lg text-xs py-1.5 cursor-pointer">
                    text-embedding-3-large (3072 dims)
                  </SelectItem>
                  <SelectItem value="gemini-embedding-004" className="rounded-lg text-xs py-1.5 cursor-pointer">
                    gemini-embedding-004 (768 dims)
                  </SelectItem>
                  <SelectItem value="bge-large-en-v1-5" className="rounded-lg text-xs py-1.5 cursor-pointer">
                    bge-large-en-v1.5 (1024 dims)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-neutral-600 font-medium mb-1">System Grounding Prompt</label>
              <textarea
                rows={3}
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="w-full rounded-xl bg-neutral-50 border border-neutral-200 p-2.5 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 resize-none font-mono text-[11px]"
              />
            </div>
          </div>
        </div>

        {/* CARD 3: Vector Retrieval Thresholds */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-neutral-600" />
            <h4 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
              Retrieval & Vector Bounds
            </h4>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex items-center justify-between text-neutral-600 font-medium mb-1.5">
                <span>Cosine Similarity Cutoff</span>
                <span className="font-mono text-neutral-900 font-semibold">{similarityThreshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="0.95"
                step="0.01"
                value={similarityThreshold}
                onChange={(e) => setSimilarityThreshold(parseFloat(e.target.value))}
                className="w-full accent-neutral-900 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 font-mono mt-0.5">
                <span>0.50 (Loose recall)</span>
                <span>0.95 (Strict match)</span>
              </div>
            </div>

            <div>
              <label className="block text-neutral-600 font-medium mb-1">Top-K Retrieved Chunks</label>
              <Select value={topKChunks} onValueChange={setTopKChunks}>
                <SelectTrigger className="w-full rounded-xl bg-neutral-50 border-neutral-200 text-xs text-neutral-900 cursor-pointer shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
                  <SelectItem value="4" className="rounded-lg text-xs py-1.5 cursor-pointer">Top 4 Chunks (Ultra Fast)</SelectItem>
                  <SelectItem value="8" className="rounded-lg text-xs py-1.5 cursor-pointer">Top 8 Chunks (Balanced)</SelectItem>
                  <SelectItem value="12" className="rounded-lg text-xs py-1.5 cursor-pointer">Top 12 Chunks (High Recall)</SelectItem>
                  <SelectItem value="16" className="rounded-lg text-xs py-1.5 cursor-pointer">Top 16 Chunks (Exhaustive)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <span className="block font-medium text-neutral-800">Hybrid Keyword + Vector Search</span>
                <span className="text-[11px] text-neutral-400">Combines BM25 sparse index with KNN dense vector reranking.</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hybridSearch}
                onClick={() => setHybridSearch(!hybridSearch)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  hybridSearch ? 'bg-neutral-900' : 'bg-neutral-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    hybridSearch ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* CARD 4: Danger Zone */}
        <div className="rounded-2xl border border-red-200/80 bg-red-50/20 p-6 space-y-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <h4 className="text-xs font-semibold text-red-700 uppercase tracking-wider">
                Danger Zone
              </h4>
            </div>
            <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
              Permanently delete <strong className="text-neutral-900">{activeGroup.name}</strong>, unlink all attached documents, revoke all {groupKeys.length} API keys, and purge conversation logs.
            </p>
            <div className="mt-3 rounded-xl bg-red-100/50 p-3 text-[11px] text-red-800">
              ⚠️ This action cannot be reversed. Any active client chatbots pointing to this group will immediately return 404 unauthorized.
            </div>
          </div>

          {/* IN-PLACE RED CONFIRM DELETE BUTTON */}
          <div className="pt-4 flex justify-end">
            {confirmDeleteGroup ? (
              <button
                ref={deleteGroupBtnRef}
                onClick={handleExecuteDeleteGroup}
                className="h-9 inline-flex items-center gap-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white px-5 text-xs font-medium transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" />
                <span>Click again to confirm delete</span>
              </button>
            ) : (
              <button
                ref={deleteGroupBtnRef}
                onClick={() => setConfirmDeleteGroup(true)}
                className="h-9 inline-flex items-center rounded-full border border-red-300 bg-white hover:bg-red-50 text-red-600 px-4 text-xs font-medium transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
              >
                Delete Bot Group
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
