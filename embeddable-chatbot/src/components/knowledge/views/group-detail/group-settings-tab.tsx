import React, { useState, useRef, useEffect, useMemo, useId } from 'react';
import { X } from 'lucide-react';
import { ApiKeyItem, GroupItem } from '../../knowledge-data';
import { MorphCopyButton } from '../../../ui/morph-copy-button';
import { UnsavedChangesBar, type SaveStatus } from './unsaved-changes-bar';
import { Switch } from '@/components/ui/switch';

export interface GroupSettingsTabProps {
  activeGroup: GroupItem;
  groupKeys: ApiKeyItem[];
  /** Resolves false if the save failed; a void return is treated as saved. */
  onUpdateGroup?: (updated: GroupItem) => void | Promise<boolean>;
  onDeleteGroup: (groupId: string) => void;
  onBackToDashboard: () => void;
}

type ToneOption = 'professional' | 'friendly' | 'concise' | 'technical';

const TONE_PRESETS: Array<{ id: ToneOption; label: string; desc: string; sample: string }> = [
  {
    id: 'friendly',
    label: 'Friendly',
    desc: 'Warm and approachable',
    sample: 'Happy to help! You can get a full refund within 14 days of purchase.',
  },
  {
    id: 'professional',
    label: 'Professional',
    desc: 'Measured and precise',
    sample: 'Refunds are available within 14 days of purchase, as set out in our refund policy.',
  },
  {
    id: 'concise',
    label: 'Concise',
    desc: 'Short and to the point',
    sample: 'Full refund within 14 days of purchase.',
  },
  {
    id: 'technical',
    label: 'Technical',
    desc: 'Exact, for developers',
    sample: 'Refund window: 14 days from the purchase timestamp. Request via POST /v1/refunds.',
  },
];

const INSTRUCTION_SUGGESTIONS = [
  'Cite exact file & line numbers',
  'Never speculate on unverified pricing',
  'Format code examples cleanly',
  'Offer escalation link on uncertainty',
];
/** What each settings field shows for a group, with defaults filled in for unset ones. */
function settingsBaseline(group: GroupItem) {
  return {
    name: group.name || '',
    slug: group.slug || '',
    description: group.description || '',
    botName: group.botName || `${group.name} Assistant`,
    tone: (group.tone || 'friendly') as ToneOption,
    welcomeMessage:
      group.welcomeMessage || 'Hello! I am your verified support assistant. All answers are deterministically verified.',
    systemPrompt:
      group.systemPrompt ||
      `You are the official ${group.name} assistant. Cite exact file names and audited line numbers for all assertions.`,
    verificationThreshold: group.verificationThreshold ?? 80,
    deepSearch: group.deepSearch ?? false,
    fallbackMessage:
      group.fallbackMessage ||
      'I searched our verified documentation, but no official policy covers that specific inquiry. Please contact support.',
    bannedKeywords: group.bannedKeywords || ['discount code', 'bypass', 'unlimited free'],
    allowedOrigins: group.allowedOrigins || ['*'],
    position: (group.position || 'bottom-right') as 'bottom-right' | 'bottom-left',
    quickPrompts: group.quickPrompts || ['What is the refund policy?', 'Show pricing tiers', 'Data encryption standards?'],
  };
}
type SettingsBaseline = ReturnType<typeof settingsBaseline>;

export function GroupSettingsTab({
  activeGroup,
  groupKeys,
  onUpdateGroup,
  onDeleteGroup,
  onBackToDashboard,
}: GroupSettingsTabProps) {
  // Save lifecycle for the floating bar. "saved" starts only once the server confirms,
  // so the confirmation isn't used up while the request is still in flight.
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
  }, []);
  const showStatusFor = (status: SaveStatus, ms: number) => {
    setSaveStatus(status);
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    statusTimerRef.current = setTimeout(() => setSaveStatus('idle'), ms);
  };

  // Every field starts from, resets to, and is compared against the same baseline,
  // so a group with unset fields isn't "dirty" the moment the tab opens. Keyed on the
  // values, not the object: a re-sync that returns the same settings (e.g. after a
  // failed save) must not wipe the user's unsaved edits.
  const baseKey = JSON.stringify(settingsBaseline(activeGroup));
  const base = useMemo(() => JSON.parse(baseKey) as SettingsBaseline, [baseKey]);

  // 1. General Identity
  const [name, setName] = useState(base.name);
  const [slug, setSlug] = useState(base.slug);
  const [description, setDescription] = useState(base.description);

  // 2. Persona & Tone
  const [botName, setBotName] = useState(base.botName);
  const [tone, setTone] = useState<ToneOption>(base.tone);
  const [welcomeMessage, setWelcomeMessage] = useState(base.welcomeMessage);
  const [systemPrompt, setSystemPrompt] = useState(base.systemPrompt);

  // 3. Verification & Guardrails
  const [verificationThreshold, setVerificationThreshold] = useState<number>(base.verificationThreshold);
  const [deepSearch, setDeepSearch] = useState<boolean>(base.deepSearch);
  const [fallbackMessage, setFallbackMessage] = useState(base.fallbackMessage);
  const [bannedKeywords, setBannedKeywords] = useState<string[]>(base.bannedKeywords);

  // 4. Widget & Origins
  const [allowedOrigins, setAllowedOrigins] = useState<string[]>(base.allowedOrigins);
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left'>(base.position);
  const [quickPrompts, setQuickPrompts] = useState<string[]>(base.quickPrompts);

  // Danger zone state
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState(false);
  const [deleteConfirmationSlug, setDeleteConfirmationSlug] = useState('');

  const applyBaseline = (b: SettingsBaseline) => {
    setName(b.name);
    setSlug(b.slug);
    setDescription(b.description);
    setBotName(b.botName);
    setTone(b.tone);
    setWelcomeMessage(b.welcomeMessage);
    setSystemPrompt(b.systemPrompt);
    setVerificationThreshold(b.verificationThreshold);
    setDeepSearch(b.deepSearch);
    setFallbackMessage(b.fallbackMessage);
    setBannedKeywords(b.bannedKeywords);
    setAllowedOrigins(b.allowedOrigins);
    setPosition(b.position);
    setQuickPrompts(b.quickPrompts);
  };

  // Sync state when activeGroup changes
  useEffect(() => {
    applyBaseline(base);
    setConfirmDeleteGroup(false);
    setDeleteConfirmationSlug('');
  }, [base]);

  // Dirty state tracker
  const isDirty = useMemo(() => {
    const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((v, i) => v === b[i]);
    return (
      name !== base.name ||
      slug !== base.slug ||
      description !== base.description ||
      botName !== base.botName ||
      tone !== base.tone ||
      welcomeMessage !== base.welcomeMessage ||
      systemPrompt !== base.systemPrompt ||
      verificationThreshold !== base.verificationThreshold ||
      deepSearch !== base.deepSearch ||
      fallbackMessage !== base.fallbackMessage ||
      position !== base.position ||
      !sameList(bannedKeywords, base.bannedKeywords) ||
      !sameList(allowedOrigins, base.allowedOrigins) ||
      !sameList(quickPrompts, base.quickPrompts)
    );
  }, [
    base,
    name,
    slug,
    description,
    botName,
    tone,
    welcomeMessage,
    systemPrompt,
    verificationThreshold,
    deepSearch,
    fallbackMessage,
    bannedKeywords,
    allowedOrigins,
    position,
    quickPrompts,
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
  }, [isDirty, name, slug, description, botName, tone, welcomeMessage, systemPrompt, verificationThreshold, deepSearch, fallbackMessage, bannedKeywords, allowedOrigins, position, quickPrompts]);

  // Discard: back to exactly what the dirty check compares against.
  const handleReset = () => applyBaseline(base);

  // Save handler
  const handleSave = async () => {
    if (!name.trim() || saveStatus === 'saving') {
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
      deepSearch,
      fallbackMessage: fallbackMessage.trim(),
      bannedKeywords,
      allowedOrigins,
      position,
      quickPrompts,
    };

    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    setSaveStatus('saving');
    const ok = await onUpdateGroup?.(updated);
    // The bar confirms briefly, then slides away. On failure the edits stay and the
    // bar says so, so the user can retry.
    if (ok === false) showStatusFor('error', 4000);
    else showStatusFor('saved', 1600);
  };

  // Execute group deletion
  const handleExecuteDeleteGroup = () => {
    onDeleteGroup(activeGroup.id);
    setConfirmDeleteGroup(false);
    onBackToDashboard();
  };

  const ids = useId();
  const selectedTone = TONE_PRESETS.find((t) => t.id === tone) ?? TONE_PRESETS[0];

  return (
    <div className="pb-24">
      <header className="pb-6">
        <h2 className="text-base font-semibold text-neutral-900">Settings</h2>
        <p className="mt-1 text-[13px] text-neutral-500">
          How this assistant answers, what it refuses, and where it can be embedded.
        </p>
      </header>

      <div className="divide-y divide-neutral-200/70 border-t border-neutral-200/70">
        <Section title="General" description="How this group is named and addressed.">
          <Field label="Name" htmlFor={`${ids}-name`}>
            <input
              id={`${ids}-name`}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme Cloud SaaS"
              className={inputClass}
            />
          </Field>

          <Field label="Slug" htmlFor={`${ids}-slug`} hint="Sent as groupId in API calls.">
            <div className={`${inputClass} flex items-center gap-0.5 pr-1 font-mono focus-within:border-neutral-400 focus-within:ring-[3px] focus-within:ring-neutral-900/[0.06]`}>
              <span className="select-none text-neutral-400">docket.ai/api/v1/</span>
              <input
                id={`${ids}-slug`}
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="acme-saas"
                className="min-w-0 flex-1 bg-transparent text-neutral-900 focus:outline-none"
              />
              <MorphCopyButton
                textToCopy={`https://docket.ai/api/v1/query?groupId=${slug}`}
                iconOnly
                size="xs"
                variant="ghost"
                title="Copy endpoint URL"
              />
            </div>
          </Field>

          <Field label="Description" htmlFor={`${ids}-desc`} optional>
            <textarea
              id={`${ids}-desc`}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this assistant covers, for your team."
              className={textareaClass}
            />
          </Field>
        </Section>

        <Section title="Assistant" description="How the bot introduces itself and how it talks.">
          <Field label="Display name" htmlFor={`${ids}-bot`} hint="Shown in the widget header.">
            <input
              id={`${ids}-bot`}
              type="text"
              value={botName}
              onChange={(e) => setBotName(e.target.value)}
              placeholder="Acme Support"
              className={inputClass}
            />
          </Field>

          <Field label="Tone">
            <div role="radiogroup" aria-label="Tone" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TONE_PRESETS.map((t) => {
                const selected = tone === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTone(t.id)}
                    className={`rounded-lg border px-3 py-2 text-left transition-[border-color,box-shadow,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                      selected
                        ? 'border-neutral-900 bg-white shadow-[0_0_0_1px_rgb(23,23,23)]'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <span className="block text-[13px] font-medium text-neutral-900">{t.label}</span>
                    <span className="block text-[12px] leading-snug text-neutral-500">{t.desc}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[12px] italic text-neutral-500">“{selectedTone.sample}”</p>
          </Field>

          <Field label="Welcome message" htmlFor={`${ids}-welcome`}>
            <textarea
              id={`${ids}-welcome`}
              rows={2}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              placeholder="The first message visitors see."
              className={textareaClass}
            />
          </Field>

          <Field label="Instructions" htmlFor={`${ids}-prompt`} hint="Added to every answer request.">
            <textarea
              id={`${ids}-prompt`}
              rows={4}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Style, citation and compliance rules for answers."
              className={`${textareaClass} leading-relaxed`}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {INSTRUCTION_SUGGESTIONS.filter((chip) => !systemPrompt.includes(chip)).map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setSystemPrompt((prev) => `${prev.trim()} ${chip}.`.trim())}
                  className="rounded-md px-2 py-0.5 text-[12px] text-neutral-500 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </Field>
        </Section>

        <Section title="Answers" description="When the bot answers, and what it says when it can't.">
          <div className="flex items-start justify-between gap-6">
            <div>
              <label htmlFor={`${ids}-deep`} className="text-[13px] font-medium text-neutral-800">
                Deep search
              </label>
              <p id={`${ids}-deep-hint`} className="mt-1 text-[12px] leading-snug text-neutral-500">
                Lets the assistant search and read your documents step by step before answering. Slower and uses
                more tokens.
              </p>
            </div>
            <Switch
              id={`${ids}-deep`}
              checked={deepSearch}
              onCheckedChange={setDeepSearch}
              aria-describedby={`${ids}-deep-hint`}
              className="mt-0.5 data-[state=checked]:bg-neutral-900 data-[state=unchecked]:bg-neutral-200"
            />
          </div>
          <Field label="Verification threshold" htmlFor={`${ids}-threshold`}>
            <div className="flex items-center gap-4">
              <input
                id={`${ids}-threshold`}
                type="range"
                min="50"
                max="95"
                step="5"
                value={verificationThreshold}
                onChange={(e) => setVerificationThreshold(parseInt(e.target.value, 10))}
                className="h-1.5 flex-1 cursor-pointer accent-neutral-900"
              />
              <span className="w-10 text-right font-mono text-[13px] tabular-nums text-neutral-900">
                {verificationThreshold}%
              </span>
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-neutral-400">
              <span>Lenient</span>
              <span>Strict</span>
            </div>
            <p className="mt-1.5 text-[12px] text-neutral-500">
              Answers whose citations score below {verificationThreshold}% are replaced by the fallback message. 80% is
              recommended.
            </p>
          </Field>

          <Field label="Fallback message" htmlFor={`${ids}-fallback`}>
            <textarea
              id={`${ids}-fallback`}
              rows={2}
              value={fallbackMessage}
              onChange={(e) => setFallbackMessage(e.target.value)}
              placeholder="Sent when the docs don't cover a question."
              className={textareaClass}
            />
          </Field>

          <Field label="Blocked topics" htmlFor={`${ids}-banned`} hint="Questions containing these get the fallback message.">
            <TagInput
              id={`${ids}-banned`}
              values={bannedKeywords}
              onChange={setBannedKeywords}
              normalize={(v) => v.toLowerCase()}
              placeholder="Add a word or phrase"
              mono
            />
          </Field>
        </Section>

        <Section title="Widget" description="Where the chat can run and what it offers first.">
          <Field label="Allowed domains" htmlFor={`${ids}-origins`} hint="Use * to allow any site.">
            <TagInput
              id={`${ids}-origins`}
              values={allowedOrigins}
              onChange={setAllowedOrigins}
              placeholder="https://example.com"
              minCount={1}
              mono
            />
          </Field>

          <Field label="Position">
            <div role="radiogroup" aria-label="Widget position" className="inline-flex rounded-lg bg-neutral-100 p-0.5">
              {(
                [
                  ['bottom-right', 'Bottom right'],
                  ['bottom-left', 'Bottom left'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={position === value}
                  onClick={() => setPosition(value)}
                  className={`rounded-md px-3 py-1 text-[13px] transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                    position === value
                      ? 'bg-white font-medium text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)]'
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Suggested questions" htmlFor={`${ids}-prompts`} hint="Shown as buttons when the chat opens.">
            <TagInput
              id={`${ids}-prompts`}
              values={quickPrompts}
              onChange={setQuickPrompts}
              placeholder="How do I upgrade?"
            />
          </Field>
        </Section>

        <Section title="Delete group" description="This can't be undone." danger>
          <div className="space-y-3">
            <p className="text-[13px] leading-relaxed text-neutral-600">
              Deletes this group, revokes its {groupKeys.length} API {groupKeys.length === 1 ? 'key' : 'keys'} and its
              chat history. Its documents stay in your library.
            </p>
            {confirmDeleteGroup ? (
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor={`${ids}-confirm`} className="sr-only">
                  Type {activeGroup.slug} to confirm
                </label>
                <input
                  id={`${ids}-confirm`}
                  type="text"
                  autoFocus
                  value={deleteConfirmationSlug}
                  onChange={(e) => setDeleteConfirmationSlug(e.target.value)}
                  placeholder={`Type ${activeGroup.slug}`}
                  className={`${inputClass} w-56 font-mono`}
                />
                <button
                  type="button"
                  onClick={handleExecuteDeleteGroup}
                  disabled={deleteConfirmationSlug !== activeGroup.slug}
                  className="h-9 rounded-lg bg-red-600 px-3.5 text-[13px] font-medium text-white transition-[background-color,opacity] duration-150 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Delete permanently
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteGroup(false);
                    setDeleteConfirmationSlug('');
                  }}
                  className="h-9 rounded-lg px-3 text-[13px] text-neutral-600 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeleteGroup(true)}
                className="h-9 rounded-lg border border-red-200 bg-white px-3.5 text-[13px] font-medium text-red-600 transition-colors duration-150 hover:border-red-300 hover:bg-red-50"
              >
                Delete group
              </button>
            )}
          </div>
        </Section>
      </div>

      <UnsavedChangesBar dirty={isDirty} status={saveStatus} onDiscard={handleReset} onSave={handleSave} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

const inputClass =
  'h-9 w-full rounded-lg border border-neutral-200 bg-white px-3 text-[13px] text-neutral-900 placeholder:text-neutral-400 transition-[border-color,box-shadow] duration-150 focus:border-neutral-400 focus:outline-none focus:ring-[3px] focus:ring-neutral-900/[0.06]';

const textareaClass = inputClass.replace('h-9 ', '') + ' resize-none py-2';

/** One settings group: title and one-line purpose on the left, fields on the right. */
function Section({
  title,
  description,
  danger,
  children,
}: {
  title: string;
  description: string;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-x-10 gap-y-4 py-8 md:grid-cols-[200px_minmax(0,1fr)]">
      <div>
        <h3 className={`text-[14px] font-medium ${danger ? 'text-red-600' : 'text-neutral-900'}`}>{title}</h3>
        <p className="mt-1 text-[13px] leading-snug text-neutral-500">{description}</p>
      </div>
      <div className="max-w-xl space-y-6">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  optional,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-[13px] font-medium text-neutral-800">
            {label}
          </label>
        ) : (
          <span className="text-[13px] font-medium text-neutral-800">{label}</span>
        )}
        {optional && <span className="text-[12px] text-neutral-400">Optional</span>}
      </div>
      {children}
      {hint && <p className="mt-1.5 text-[12px] text-neutral-500">{hint}</p>}
    </div>
  );
}

/**
 * Chips and a text field in one box. Enter adds the draft, Backspace on an empty draft
 * removes the last chip, and duplicates are ignored.
 */
function TagInput({
  id,
  values,
  onChange,
  placeholder,
  normalize = (v) => v,
  minCount = 0,
  mono,
}: {
  id: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  normalize?: (value: string) => string;
  minCount?: number;
  mono?: boolean;
}) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const canRemove = values.length > minCount;

  const add = () => {
    const value = normalize(draft.trim());
    if (value && !values.includes(value)) onChange([...values, value]);
    setDraft('');
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-1.5 py-1.5 transition-[border-color,box-shadow] duration-150 focus-within:border-neutral-400 focus-within:ring-[3px] focus-within:ring-neutral-900/[0.06]"
    >
      {values.map((v) => (
        <span
          key={v}
          className={`inline-flex h-6 max-w-full items-center gap-1 rounded-md bg-neutral-100 pl-2 text-[12px] text-neutral-800 ${
            canRemove ? 'pr-0.5' : 'pr-2'
          } ${mono ? 'font-mono' : ''}`}
        >
          <span className="truncate">{v}</span>
          {canRemove && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(values.filter((x) => x !== v));
              }}
              aria-label={`Remove ${v}`}
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-neutral-400 transition-colors duration-150 hover:bg-neutral-200 hover:text-neutral-900"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add();
          } else if (e.key === 'Backspace' && !draft && canRemove) {
            onChange(values.slice(0, -1));
          }
        }}
        onBlur={add}
        placeholder={placeholder}
        className={`h-6 min-w-[10rem] flex-1 bg-transparent px-1.5 text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none ${
          mono ? 'font-mono' : ''
        }`}
      />
    </div>
  );
}