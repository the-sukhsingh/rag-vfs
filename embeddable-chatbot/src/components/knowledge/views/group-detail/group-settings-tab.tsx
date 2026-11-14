import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Sliders,
  Sparkles,
  ShieldCheck,
  Globe,
  AlertTriangle,
  Trash2,
  Plus,
  X,
  Check,
  RotateCcw,
  Save,
  MessageSquare,
  Bot,
  ExternalLink,
} from 'lucide-react';
import { ApiKeyItem, GroupItem } from '../../knowledge-data';
import { toast } from 'sonner';
import { MorphCopyButton } from '../../../ui/morph-copy-button';

export interface GroupSettingsTabProps {
  activeGroup: GroupItem;
  groupKeys: ApiKeyItem[];
  onUpdateGroup?: (updated: GroupItem) => void;
  onDeleteGroup: (groupId: string) => void;
  onBackToDashboard: () => void;
}

type ToneOption = 'professional' | 'friendly' | 'concise' | 'technical';

const TONE_PRESETS: Array<{
  id: ToneOption;
  label: string;
  desc: string;
  sample: string;
}> = [
  {
    id: 'friendly',
    label: 'Friendly',
    desc: 'Warm, approachable, empathetic customer tone.',
    sample: '“Happy to help! According to our refund terms (Lines 12-18), you qualify for a full refund.”',
  },
  {
    id: 'professional',
    label: 'Professional',
    desc: 'Measured, precise enterprise B2B demeanor.',
    sample: '“Per official policy specifications (Section 4, Lines 42-68), all terms are strictly enforced.”',
  },
  {
    id: 'concise',
    label: 'Concise',
    desc: 'Ultra-direct, minimal tokens, bulleted clarity.',
    sample: '“• Return window: 30 days.\n• Processing SLA: 3-5 business days.\n• Line source: L14-L19.”',
  },
  {
    id: 'technical',
    label: 'Technical',
    desc: 'Engineering-focused, code-oriented syntax.',
    sample: '“Assertion matched in /docs/vfs.ts#L42. Returns 200 OK with deterministic SHA-256 seal.”',
  },
];

export function GroupSettingsTab({
  activeGroup,
  groupKeys,
  onUpdateGroup,
  onDeleteGroup,
  onBackToDashboard,
}: GroupSettingsTabProps) {
  const [isJustSaved, setIsJustSaved] = useState(false);
  // 1. General Identity
  const [name, setName] = useState(activeGroup.name || '');
  const [slug, setSlug] = useState(activeGroup.slug || '');
  const [description, setDescription] = useState(activeGroup.description || '');

  // 2. Persona & Tone
  const [botName, setBotName] = useState(activeGroup.botName || `${activeGroup.name} Assistant`);
  const [tone, setTone] = useState<ToneOption>(activeGroup.tone || 'friendly');
  const [welcomeMessage, setWelcomeMessage] = useState(
    activeGroup.welcomeMessage ||
      'Hello! I am your verified support assistant. All answers are deterministically verified.'
  );
  const [systemPrompt, setSystemPrompt] = useState(
    activeGroup.systemPrompt ||
      `You are the official ${activeGroup.name} assistant. Cite exact file names and audited line numbers for all assertions.`
  );

  // 3. Verification & Guardrails
  const [verificationThreshold, setVerificationThreshold] = useState<number>(
    activeGroup.verificationThreshold ?? 80
  );
  const [fallbackMessage, setFallbackMessage] = useState(
    activeGroup.fallbackMessage ||
      'I searched our verified documentation, but no official policy covers that specific inquiry. Please contact support.'
  );
  const [bannedKeywords, setBannedKeywords] = useState<string[]>(
    activeGroup.bannedKeywords || ['discount code', 'bypass', 'unlimited free']
  );
  const [newKeywordInput, setNewKeywordInput] = useState('');

  // 4. Widget & Origins
  const [allowedOrigins, setAllowedOrigins] = useState<string[]>(
    activeGroup.allowedOrigins || ['*']
  );
  const [newOriginInput, setNewOriginInput] = useState('');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left'>(
    activeGroup.position || 'bottom-right'
  );
  const [quickPrompts, setQuickPrompts] = useState<string[]>(
    activeGroup.quickPrompts || ['What is the refund policy?', 'Show pricing tiers', 'Data encryption standards?']
  );
  const [newPromptInput, setNewPromptInput] = useState('');

  // Danger zone state
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState(false);
  const [deleteConfirmationSlug, setDeleteConfirmationSlug] = useState('');
  const deleteBtnRef = useRef<HTMLDivElement>(null);

  // Sync state when activeGroup changes
  useEffect(() => {
    setName(activeGroup.name || '');
    setSlug(activeGroup.slug || '');
    setDescription(activeGroup.description || '');
    setBotName(activeGroup.botName || `${activeGroup.name} Assistant`);
    setTone(activeGroup.tone || 'friendly');
    setWelcomeMessage(
      activeGroup.welcomeMessage ||
        'Hello! I am your verified support assistant. All answers are deterministically verified.'
    );
    setSystemPrompt(
      activeGroup.systemPrompt ||
        `You are the official ${activeGroup.name} assistant. Cite exact file names and audited line numbers for all assertions.`
    );
    setVerificationThreshold(activeGroup.verificationThreshold ?? 80);
    setFallbackMessage(
      activeGroup.fallbackMessage ||
        'I searched our verified documentation, but no official policy covers that specific inquiry. Please contact support.'
    );
    setBannedKeywords(activeGroup.bannedKeywords || ['discount code', 'bypass', 'unlimited free']);
    setAllowedOrigins(activeGroup.allowedOrigins || ['*']);
    setPosition(activeGroup.position || 'bottom-right');
    setQuickPrompts(
      activeGroup.quickPrompts || ['What is the refund policy?', 'Show pricing tiers', 'Data encryption standards?']
    );
    setConfirmDeleteGroup(false);
    setDeleteConfirmationSlug('');
  }, [activeGroup]);

  // Dirty state tracker
  const isDirty = useMemo(() => {
    return (
      name !== (activeGroup.name || '') ||
      slug !== (activeGroup.slug || '') ||
      description !== (activeGroup.description || '') ||
      botName !== (activeGroup.botName || `${activeGroup.name} Assistant`) ||
      tone !== (activeGroup.tone || 'friendly') ||
      welcomeMessage !== (activeGroup.welcomeMessage || '') ||
      systemPrompt !== (activeGroup.systemPrompt || '') ||
      verificationThreshold !== (activeGroup.verificationThreshold ?? 80) ||
      fallbackMessage !== (activeGroup.fallbackMessage || '') ||
      position !== (activeGroup.position || 'bottom-right') ||
      JSON.stringify(bannedKeywords) !== JSON.stringify(activeGroup.bannedKeywords || []) ||
      JSON.stringify(allowedOrigins) !== JSON.stringify(activeGroup.allowedOrigins || []) ||
      JSON.stringify(quickPrompts) !== JSON.stringify(activeGroup.quickPrompts || [])
    );
  }, [
    name,
    slug,
    description,
    botName,
    tone,
    welcomeMessage,
    systemPrompt,
    verificationThreshold,
    fallbackMessage,
    bannedKeywords,
    allowedOrigins,
    position,
    quickPrompts,
    activeGroup,
  ]);

  // Keyboard shortcut Ctrl+S / Cmd+S listener to save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (isDirty) {
          handleSave();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDirty, name, slug, description, botName, tone, welcomeMessage, systemPrompt, verificationThreshold, fallbackMessage, bannedKeywords, allowedOrigins, position, quickPrompts]);

  // Reset handler
  const handleReset = () => {
    setName(activeGroup.name || '');
    setSlug(activeGroup.slug || '');
    setDescription(activeGroup.description || '');
    setBotName(activeGroup.botName || `${activeGroup.name} Assistant`);
    setTone(activeGroup.tone || 'friendly');
    setWelcomeMessage(activeGroup.welcomeMessage || '');
    setSystemPrompt(activeGroup.systemPrompt || '');
    setVerificationThreshold(activeGroup.verificationThreshold ?? 80);
    setFallbackMessage(activeGroup.fallbackMessage || '');
    setBannedKeywords(activeGroup.bannedKeywords || ['discount code', 'bypass', 'unlimited free']);
    setAllowedOrigins(activeGroup.allowedOrigins || ['*']);
    setPosition(activeGroup.position || 'bottom-right');
    setQuickPrompts(activeGroup.quickPrompts || []);
    toast('Settings reset to saved values');
  };

  // Save handler
  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Group name cannot be empty');
      return;
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-') || 'bot-group';

    const updated: GroupItem = {
      ...activeGroup,
      name: name.trim(),
      slug: cleanSlug,
      description: description.trim(),
      botName: botName.trim(),
      tone,
      welcomeMessage: welcomeMessage.trim(),
      systemPrompt: systemPrompt.trim(),
      verificationThreshold,
      fallbackMessage: fallbackMessage.trim(),
      bannedKeywords,
      allowedOrigins,
      position,
      quickPrompts,
    };

    onUpdateGroup?.(updated);
    setIsJustSaved(true);
    setTimeout(() => setIsJustSaved(false), 2000);
  };

  // Banned keyword actions
  const handleAddKeyword = () => {
    const kw = newKeywordInput.trim().toLowerCase();
    if (!kw) return;
    if (bannedKeywords.includes(kw)) {
      setNewKeywordInput('');
      return;
    }
    setBannedKeywords([...bannedKeywords, kw]);
    setNewKeywordInput('');
  };

  const handleRemoveKeyword = (kw: string) => {
    setBannedKeywords(bannedKeywords.filter((k) => k !== kw));
  };

  // Origin actions
  const handleAddOrigin = () => {
    const origin = newOriginInput.trim();
    if (!origin) return;
    if (allowedOrigins.includes(origin)) {
      setNewOriginInput('');
      return;
    }
    setAllowedOrigins([...allowedOrigins, origin]);
    setNewOriginInput('');
  };

  const handleRemoveOrigin = (orig: string) => {
    setAllowedOrigins(allowedOrigins.filter((o) => o !== orig));
  };

  // Quick prompt actions
  const handleAddPrompt = () => {
    const p = newPromptInput.trim();
    if (!p) return;
    if (quickPrompts.includes(p)) {
      setNewPromptInput('');
      return;
    }
    setQuickPrompts([...quickPrompts, p]);
    setNewPromptInput('');
  };

  const handleRemovePrompt = (prompt: string) => {
    setQuickPrompts(quickPrompts.filter((p) => p !== prompt));
  };

  // Execute group deletion
  const handleExecuteDeleteGroup = () => {
    onDeleteGroup(activeGroup.id);
    setConfirmDeleteGroup(false);
    toast.success(`Permanently deleted ${activeGroup.name}`);
    onBackToDashboard();
  };

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Header & Title Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-neutral-900">Workspace Settings</h2>
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-mono text-neutral-600">
              {activeGroup.slug}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Configure persona, deterministic assertion thresholds, guardrails, and client embed rules.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          {isDirty && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-200/70 hover:bg-neutral-200 px-3.5 py-1.5 text-xs text-neutral-700 font-medium transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!isDirty && !isJustSaved}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer shadow-xs transition-all duration-200 ease-out active:scale-[0.98] ${
              isJustSaved
                ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                : isDirty
                ? 'bg-neutral-900 text-white hover:bg-neutral-800'
                : 'bg-neutral-200/60 text-neutral-400 cursor-not-allowed'
            }`}
          >
            <div className="relative w-3.5 h-3.5 flex items-center justify-center">
              <Save
                className={`h-3.5 w-3.5 transition-all duration-200 ease-out absolute ${
                  isJustSaved ? 'opacity-0 scale-75 -rotate-12' : 'opacity-100 scale-100 rotate-0'
                }`}
              />
              <Check
                className={`h-3.5 w-3.5 transition-all duration-200 ease-out absolute ${
                  isJustSaved ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-75 rotate-12'
                }`}
              />
            </div>
            <span className="relative overflow-hidden inline-flex">
              <span
                className={`transition-all duration-200 ease-out ${
                  isJustSaved ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
                }`}
              >
                {isDirty ? 'Save Changes' : 'Saved'}
              </span>
              <span
                aria-hidden={!isJustSaved}
                className={`absolute left-0 top-0 transition-all duration-200 ease-out ${
                  isJustSaved ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
                }`}
              >
                Saved!
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Floating Save Reminder for long forms */}
      {isDirty && (
        <div className="sticky top-4 z-30 rounded-2xl border border-neutral-900/10 bg-neutral-900/95 text-white p-3 px-5 shadow-xl backdrop-blur-md flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-medium">You have unsaved changes in this workspace.</span>
            <span className="hidden md:inline text-neutral-400 text-[11px] font-mono">
              Press Ctrl+S to save
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="text-xs text-neutral-400 hover:text-white px-2.5 py-1 transition cursor-pointer"
            >
              Discard
            </button>
            <button
              onClick={handleSave}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-all duration-200 ease-out active:scale-[0.98] ${
                isJustSaved
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white text-neutral-950 hover:bg-neutral-100'
              }`}
            >
              {isJustSaved ? 'Saved!' : 'Save Now'}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 1: IDENTITY & ENDPOINT SPECIFICATIONS */}
      {/* ========================================================================= */}
      <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
            <Sliders className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
              Identity & Public Endpoint
            </h3>
            <p className="text-[11px] text-neutral-500">
              The internal identifier and REST endpoint used by third-party widgets.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          {/* Group Name */}
          <div>
            <label className="block text-neutral-700 font-medium mb-1.5">
              Workspace Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Cloud SaaS"
              className="w-full rounded-xl bg-neutral-50/70 border border-neutral-200 px-3.5 py-2 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition"
            />
            <p className="text-[11px] text-neutral-400 mt-1">
              Internal label displayed in the knowledge base and sidebar.
            </p>
          </div>

          {/* Group Slug */}
          <div>
            <label className="block text-neutral-700 font-medium mb-1.5">
              Endpoint Slug Identifier
            </label>
            <div className="flex items-center rounded-xl bg-neutral-50/70 border border-neutral-200 px-3 py-2 text-xs font-mono text-neutral-600 focus-within:bg-white focus-within:ring-1 focus-within:ring-neutral-900 transition">
              <span className="text-neutral-400 select-none">docket.ai/api/v1/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="acme-saas"
                className="bg-transparent font-mono text-neutral-900 focus:outline-none flex-1 ml-0.5"
              />
              <MorphCopyButton
                textToCopy={`https://docket.ai/api/v1/query?groupId=${slug}`}
                iconOnly
                size="xs"
                variant="ghost"
                title="Copy Full Endpoint URL"
                className="ml-1"
              />
            </div>
            <p className="text-[11px] text-neutral-400 mt-1">
              Used in API calls as <code className="font-mono text-neutral-600">groupId</code> or URL routing.
            </p>
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-neutral-700 font-medium mb-1.5">
              Workspace Description & Scope
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context regarding the purpose and documents linked to this assistant..."
              className="w-full rounded-xl bg-neutral-50/70 border border-neutral-200 p-3 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition resize-none"
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: PERSONA, CONVERSATIONAL TONE & WELCOME GREETING */}
      {/* ========================================================================= */}
      <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
              Assistant Persona & Conversational Tone
            </h3>
            <p className="text-[11px] text-neutral-500">
              Customize how the bot presents itself to external customers and internal teams.
            </p>
          </div>
        </div>

        <div className="space-y-5 text-xs">
          {/* Bot Display Name */}
          <div>
            <label className="block text-neutral-700 font-medium mb-1.5">
              Client Widget Display Name
            </label>
            <input
              type="text"
              value={botName}
              onChange={(e) => setBotName(e.target.value)}
              placeholder="e.g. Acme Support Copilot"
              className="max-w-md w-full rounded-xl bg-neutral-50/70 border border-neutral-200 px-3.5 py-2 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition"
            />
            <p className="text-[11px] text-neutral-400 mt-1">
              Header title shown to visitors when the chatbot drawer expands.
            </p>
          </div>

          {/* Tone Presets Selector */}
          <div>
            <label className="block text-neutral-700 font-medium mb-2">
              Conversational Tone Preset
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {TONE_PRESETS.map((t) => {
                const isSelected = tone === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => setTone(t.id)}
                    className={`rounded-xl border p-3.5 cursor-pointer transition flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'border-neutral-900 bg-neutral-900 text-white shadow-xs'
                        : 'border-neutral-200/80 bg-neutral-50/50 hover:bg-neutral-100/70 text-neutral-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs tracking-tight">{t.label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-white" />}
                      </div>
                      <p
                        className={`text-[11px] mt-1 leading-snug ${
                          isSelected ? 'text-neutral-300' : 'text-neutral-500'
                        }`}
                      >
                        {t.desc}
                      </p>
                    </div>
                    <div
                      className={`rounded-lg p-2 text-[10px] font-mono leading-tight ${
                        isSelected ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {t.sample}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Welcome Message */}
          <div>
            <label className="block text-neutral-700 font-medium mb-1.5">
              Welcome Greeting Message
            </label>
            <textarea
              rows={2}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              placeholder="First greeting displayed upon opening the chat widget..."
              className="w-full rounded-xl bg-neutral-50/70 border border-neutral-200 p-3 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition resize-none"
            />
          </div>

          {/* System Grounding Prompt */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-neutral-700 font-medium">
                System Grounding Directive
              </label>
              <span className="text-[10px] text-neutral-400 font-mono">
                Appended to all POSIX RAG pipeline runs
              </span>
            </div>
            <textarea
              rows={3}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Instructions governing answer style, citation policy, and compliance..."
              className="w-full rounded-xl bg-neutral-50/70 border border-neutral-200 p-3 text-xs font-mono text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition resize-none leading-relaxed text-[11px]"
            />
            {/* Quick Directive Append Chips */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-[10px] text-neutral-400 font-medium">Quick Directives:</span>
              {[
                'Cite exact file & line numbers',
                'Never speculate on unverified pricing',
                'Format code examples cleanly',
                'Offer escalation link on uncertainty',
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    if (!systemPrompt.includes(chip)) {
                      setSystemPrompt((prev) => `${prev.trim()} ${chip}.`);
                    }
                  }}
                  className="rounded-full border border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900 px-2.5 py-0.5 text-[10px] transition cursor-pointer"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: DETERMINISTIC GUARDRAILS & VERIFICATION POLICY */}
      {/* ========================================================================= */}
      <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
              Deterministic Verification & Anti-Hallucination Guardrails
            </h3>
            <p className="text-[11px] text-neutral-500">
              Guarantees every output is asserted against audited document spans in POSIX VFS memory.
            </p>
          </div>
        </div>

        <div className="space-y-6 text-xs">
          {/* Verification Confidence Slider */}
          <div className="rounded-xl border border-neutral-100 bg-neutral-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium text-neutral-900 text-xs">
                  Line-Level Assertion Caliper Threshold
                </span>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Minimum citation confidence score required before returning an answer.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold ${
                    verificationThreshold >= 85
                      ? 'bg-emerald-100 text-emerald-800'
                      : verificationThreshold >= 70
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {verificationThreshold}% Confidence
                </span>
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <input
                type="range"
                min="50"
                max="95"
                step="5"
                value={verificationThreshold}
                onChange={(e) => setVerificationThreshold(parseInt(e.target.value, 10))}
                className="w-full accent-neutral-900 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                <span>50% (Loose recall)</span>
                <span className="text-neutral-700 font-medium">80% (Recommended Standard)</span>
                <span>95% (Strict Zero-Hallucination)</span>
              </div>
            </div>
          </div>

          {/* Fallback Message */}
          <div>
            <label className="block text-neutral-700 font-medium mb-1.5">
              Unverified Inquiry Fallback Message
            </label>
            <textarea
              rows={2}
              value={fallbackMessage}
              onChange={(e) => setFallbackMessage(e.target.value)}
              placeholder="Message sent when inquiry facts cannot be proven to an audited line..."
              className="w-full rounded-xl bg-neutral-50/70 border border-neutral-200 p-3 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition resize-none"
            />
            <p className="text-[11px] text-neutral-400 mt-1">
              Returned instantly if citation confidence falls below {verificationThreshold}%.
            </p>
          </div>

          {/* Banned Keywords Chips */}
          <div>
            <label className="block text-neutral-700 font-medium mb-1.5">
              Banned Keywords & Topic Guardrails
            </label>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              {bannedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 border border-neutral-200/80 px-3 py-1 text-xs text-neutral-800 font-mono"
                >
                  <span>{kw}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(kw)}
                    className="text-neutral-400 hover:text-red-600 transition cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 max-w-md">
              <input
                type="text"
                value={newKeywordInput}
                onChange={(e) => setNewKeywordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddKeyword();
                  }
                }}
                placeholder="Add restricted word or jailbreak term..."
                className="flex-1 rounded-full bg-neutral-50/70 border border-neutral-200 px-3.5 py-1.5 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition"
              />
              <button
                type="button"
                onClick={handleAddKeyword}
                className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs text-white hover:bg-neutral-800 transition cursor-pointer shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 4: CLIENT WIDGET, QUICK PROMPTS & CORS ORIGINS */}
      {/* ========================================================================= */}
      <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
            <Globe className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
              Client Widget & Cross-Origin Security (CORS)
            </h3>
            <p className="text-[11px] text-neutral-500">
              Domain whitelist and interface settings for embeddable customer widgets.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Widget Screen Position */}
          <div>
            <label className="block text-neutral-700 font-medium mb-1.5">
              Widget Screen Dock Position
            </label>
            <div className="inline-flex rounded-full bg-neutral-100 p-1 border border-neutral-200/80">
              <button
                type="button"
                onClick={() => setPosition('bottom-right')}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                  position === 'bottom-right'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                Bottom-Right (Standard)
              </button>
              <button
                type="button"
                onClick={() => setPosition('bottom-left')}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                  position === 'bottom-left'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                Bottom-Left
              </button>
            </div>
            <p className="text-[11px] text-neutral-400 mt-1">
              Coordinates on external customer sites where the floating button appears.
            </p>
          </div>

          {/* Allowed Web Origins (CORS) */}
          <div>
            <label className="block text-neutral-700 font-medium mb-1.5">
              Allowed Domain Origins (CORS Whitelist)
            </label>
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              {allowedOrigins.map((orig) => (
                <span
                  key={orig}
                  className="inline-flex items-center gap-1 rounded-full bg-neutral-100 border border-neutral-200 px-2.5 py-0.5 text-xs font-mono text-neutral-700"
                >
                  <span>{orig}</span>
                  {allowedOrigins.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOrigin(orig)}
                      className="text-neutral-400 hover:text-red-600 transition cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newOriginInput}
                onChange={(e) => setNewOriginInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddOrigin();
                  }
                }}
                placeholder="e.g. https://mycompany.com or *"
                className="flex-1 rounded-full bg-neutral-50/70 border border-neutral-200 px-3.5 py-1.5 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition"
              />
              <button
                type="button"
                onClick={handleAddOrigin}
                className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs text-white hover:bg-neutral-800 transition cursor-pointer shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Quick Starter Prompts */}
          <div className="md:col-span-2">
            <label className="block text-neutral-700 font-medium mb-1.5">
              Starter Quick Prompts
            </label>
            <p className="text-[11px] text-neutral-500 mb-2">
              Interactive question pills shown to the user when opening the chat widget.
            </p>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              {quickPrompts.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-1.5 rounded-full bg-neutral-50 border border-neutral-200 px-3 py-1 text-xs text-neutral-800"
                >
                  <MessageSquare className="h-3 w-3 text-neutral-400" />
                  <span>{p}</span>
                  <button
                    type="button"
                    onClick={() => handleRemovePrompt(p)}
                    className="text-neutral-400 hover:text-red-600 transition cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 max-w-lg">
              <input
                type="text"
                value={newPromptInput}
                onChange={(e) => setNewPromptInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPrompt();
                  }
                }}
                placeholder="Add suggested prompt (e.g. How do I upgrade?)..."
                className="flex-1 rounded-full bg-neutral-50/70 border border-neutral-200 px-3.5 py-1.5 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition"
              />
              <button
                type="button"
                onClick={handleAddPrompt}
                className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs text-white hover:bg-neutral-800 transition cursor-pointer shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Prompt</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 5: DANGER ZONE */}
      {/* ========================================================================= */}
      <div className="rounded-2xl border border-red-200 bg-red-50/20 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-red-100 pb-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100 text-red-700">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-red-800 uppercase tracking-wider">
              Danger Zone
            </h3>
            <p className="text-[11px] text-red-600">
              Irreversible workspace actions for {activeGroup.name}.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
          <div className="max-w-xl text-neutral-600 space-y-1">
            <p>
              Deleting this bot group will unlink all attached documents, revoke all{' '}
              <strong className="text-neutral-900">{groupKeys.length} API keys</strong>, and purge conversation logs.
            </p>
            <p className="text-[11px] text-neutral-500">
              Note: Unlinked documents will remain safely preserved in your overall knowledge library.
            </p>
          </div>

          <div ref={deleteBtnRef} className="shrink-0">
            {confirmDeleteGroup ? (
              <div className="flex flex-col gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-[11px] text-red-700 font-medium">
                  Type <span className="font-mono font-bold">{activeGroup.slug}</span> to confirm:
                </p>
                <input
                  type="text"
                  value={deleteConfirmationSlug}
                  onChange={(e) => setDeleteConfirmationSlug(e.target.value)}
                  placeholder={activeGroup.slug}
                  className="rounded-lg bg-white border border-red-300 px-2.5 py-1 text-xs font-mono text-neutral-900 focus:outline-none focus:ring-1 focus:ring-red-600"
                />
                <div className="flex items-center gap-2 justify-end pt-1">
                  <button
                    onClick={() => {
                      setConfirmDeleteGroup(false);
                      setDeleteConfirmationSlug('');
                    }}
                    className="px-3 py-1 text-[11px] text-neutral-600 hover:text-neutral-900 rounded-full bg-neutral-200/60 hover:bg-neutral-200 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleExecuteDeleteGroup}
                    disabled={deleteConfirmationSlug !== activeGroup.slug}
                    className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1 text-[11px] font-medium text-white hover:bg-red-700 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Permanently Delete</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDeleteGroup(true)}
                className="h-8 inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-white hover:bg-red-50 text-red-600 px-4 text-xs font-medium transition cursor-pointer shadow-xs whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Bot Group</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
