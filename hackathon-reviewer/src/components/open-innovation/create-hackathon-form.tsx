'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useHackathon } from '@/contexts/hackathon-context';

const input =
  'w-full h-9 px-3 rounded-lg border border-border/70 bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

export function CreateHackathonForm({ onCancel }: { onCancel?: () => void }) {
  const router = useRouter();
  const { refreshHackathons } = useHackathon();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => nameRef.current?.focus(), []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/hackathons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      await refreshHackathons();
      router.push(`/organize/${data.hackathon.id}`);
    } catch (err) {
      setError((err as Error).message || 'Could not create the hackathon.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-xl border border-border/70 bg-card p-4 sm:p-5 space-y-4 animate-in fade-in-0 slide-in-from-top-1 duration-200" noValidate>
      <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-3">
        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">Name</span>
          <input ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Spring Builders Week" className={input} />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">One-line brief</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={400} placeholder="Build anything that helps people learn" className={input} />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Opens for submissions right away with five AI judges. You can change both next.</p>
        <div className="flex items-center gap-2">
          {onCancel && (
            <button type="button" onClick={onCancel} className="h-9 px-3.5 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors">
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={busy || !name.trim()}
            className="h-9 px-4 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-4 animate-spin" aria-label="Creating" /> : 'Create hackathon'}
          </button>
        </div>
      </div>
    </form>
  );
}
