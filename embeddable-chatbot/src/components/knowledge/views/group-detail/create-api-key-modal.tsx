import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Check, Copy, KeyRound, Loader2, X } from 'lucide-react';
import { writeClipboard } from '@/components/ui/morph-copy-button';

export type ApiKeyType = 'publishable' | 'secret';

export type CreateApiKeyResult =
  | { ok: true; rawKey: string; displayKey: string }
  | { ok: false; error: string };

interface CreateApiKeyModalProps {
  groupName: string;
  /** Preselects the key type, e.g. when opened from a snippet that needs a secret key. */
  initialKeyType?: ApiKeyType;
  onCreate: (name: string, keyType: ApiKeyType) => Promise<CreateApiKeyResult>;
  onClose: () => void;
}

/**
 * Two steps: name the key, then reveal it once.
 *
 * The raw key only exists in this component's state, between the create
 * response and the first successful copy (or closing). After that it is
 * dropped and only the masked form is shown. The server stores a SHA-256 hash
 * and never returns the key again, so it can't be recovered, only replaced.
 */
export function CreateApiKeyModal({ groupName, initialKeyType = 'publishable', onCreate, onClose }: CreateApiKeyModalProps) {
  const [step, setStep] = useState<'form' | 'reveal'>('form');
  const [name, setName] = useState('');
  const [keyType, setKeyType] = useState<ApiKeyType>(initialKeyType);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [rawKey, setRawKey] = useState<string | null>(null);
  const [displayKey, setDisplayKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const copyRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    if (step === 'reveal') copyRef.current?.focus();
  }, [step]);

  // Drop the key from memory however the modal goes away.
  useEffect(() => () => setRawKey(null), []);

  const close = () => {
    setRawKey(null);
    onClose();
  };

  // Escape only cancels the form; on the reveal step closing must be deliberate.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && step === 'form' && !submitting) close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    setError(null);
    const result = await onCreate(trimmed, keyType);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setRawKey(result.rawKey);
    setDisplayKey(result.displayKey);
    setStep('reveal');
  };

  const handleCopy = async () => {
    if (!rawKey) return;
    if (await writeClipboard(rawKey)) {
      // One copy only: forget the key as soon as it's on the clipboard.
      setRawKey(null);
      setCopied(true);
      setCopyFailed(false);
      setConfirmClose(false);
    } else {
      setCopyFailed(true);
    }
  };

  const handleCopySnippet = async () => {
    if (!rawKey) return;
    const snippet = `<script src="${window.location.origin}/widget.js" data-key="${rawKey}"></script>`;
    if (await writeClipboard(snippet)) {
      setRawKey(null);
      setCopied(true);
      setCopyFailed(false);
      setConfirmClose(false);
    } else {
      setCopyFailed(true);
    }
  };

  const handleDone = () => {
    if (!copied && !confirmClose) {
      setConfirmClose(true);
      return;
    }
    close();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && step === 'form' && !submitting) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-key-title"
        className="w-full max-w-md rounded-3xl bg-white border border-neutral-200/80 shadow-2xl p-6 animate-in fade-in-0 zoom-in-95 duration-150"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
              <KeyRound className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div>
              <h2 id="create-key-title" className="text-sm font-semibold text-neutral-900">
                {step === 'form' ? 'Generate API key' : 'Save your API key'}
              </h2>
              <p className="text-xs text-neutral-500">{groupName}</p>
            </div>
          </div>
          {step === 'form' && (
            <button
              type="button"
              onClick={close}
              disabled={submitting}
              aria-label="Cancel"
              className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {step === 'form' ? (
          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="key-name" className="text-xs font-medium text-neutral-700">
                Name
              </label>
              <input
                id="key-name"
                ref={nameRef}
                type="text"
                value={name}
                maxLength={80}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Marketing site widget"
                className="w-full h-10 rounded-full bg-neutral-100/90 border border-neutral-200/60 px-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-neutral-700">Type</legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { value: 'publishable', label: 'Publishable', hint: 'For browser widgets. Checked against allowed origins.' },
                    { value: 'secret', label: 'Secret', hint: 'For your servers only. Never put it in client code.' },
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt.value}
                    className={`cursor-pointer rounded-2xl border p-3 transition-colors ${
                      keyType === opt.value
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="key-type"
                      value={opt.value}
                      checked={keyType === opt.value}
                      onChange={() => setKeyType(opt.value)}
                      className="sr-only"
                    />
                    <span className="block text-xs font-medium text-neutral-900">{opt.label}</span>
                    <span className="block text-[11px] text-neutral-500 mt-0.5 leading-snug">{opt.hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="text-xs text-red-600">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={close}
                disabled={submitting}
                className="h-9 rounded-full px-4 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200/80 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim() || submitting}
                className="h-9 inline-flex items-center gap-1.5 rounded-full px-4 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {submitting ? 'Generating…' : 'Generate key'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex gap-2.5 rounded-2xl bg-amber-50 border border-amber-200/70 p-3 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" strokeWidth={1.75} />
              <p className="leading-relaxed">
                This is the only time the key is shown, and you can copy it once. We store only a hash, so
                it can't be recovered. If you lose it, delete it and generate a new one.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <code
                aria-label={rawKey ? 'Your new API key' : 'API key (hidden)'}
                className="flex-1 min-w-0 h-10 inline-flex items-center rounded-full bg-neutral-100/90 border border-neutral-200/60 px-4 font-mono text-xs text-neutral-900 overflow-x-auto whitespace-nowrap select-none"
              >
                {rawKey ?? displayKey}
              </code>
              <button
                ref={copyRef}
                type="button"
                onClick={handleCopy}
                disabled={!rawKey}
                className={`h-10 inline-flex items-center gap-2 rounded-full px-4 text-xs font-medium border transition-colors shrink-0 cursor-pointer disabled:cursor-default ${
                  copied
                    ? 'bg-neutral-100 border-neutral-200/60 text-neutral-500'
                    : 'bg-neutral-900 border-neutral-900 text-white hover:bg-neutral-800'
                }`}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                {copied ? 'Copied' : 'Copy key'}
              </button>
            </div>

            {keyType === 'publishable' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-700">Embed snippet</span>
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    disabled={!rawKey}
                    className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900 disabled:opacity-50 cursor-pointer disabled:cursor-default"
                  >
                    <Copy className="h-3 w-3" strokeWidth={1.75} />
                    Copy snippet
                  </button>
                </div>
                <pre className="rounded-2xl bg-neutral-950 text-emerald-400 font-mono text-[11px] p-3 overflow-x-auto whitespace-pre-wrap break-all select-all">
                  {`<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/widget.js" data-key="${rawKey ?? displayKey}"></script>`}
                </pre>
                <p className="text-[11px] text-neutral-500">Paste before the closing body tag. Nothing else is needed.</p>
              </div>
            )}

            <p aria-live="polite" className="text-xs min-h-4">
              {copyFailed ? (
                <span className="text-red-600">Couldn't copy. Allow clipboard access and try again.</span>
              ) : copied ? (
                <span className="text-neutral-500">Copied to your clipboard. The key is no longer shown.</span>
              ) : confirmClose ? (
                <span className="text-red-600">You haven't copied the key. Close anyway? It can't be shown again.</span>
              ) : null}
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleDone}
                className={`h-9 rounded-full px-4 text-xs font-medium transition-colors cursor-pointer ${
                  confirmClose && !copied
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200/80'
                }`}
              >
                {confirmClose && !copied ? 'Close without copying' : 'Done'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
