'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { useHackathon } from '@/contexts/hackathon-context';

const input =
  'w-full h-9 px-3 rounded-lg border border-border/70 bg-card/60 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

export function CreateHackathonForm() {
  const router = useRouter();
  const { refreshHackathons } = useHackathon();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <form onSubmit={submit} className="rounded-2xl border border-border/70 bg-card/60 p-5 space-y-4 shadow-2xs" noValidate>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-foreground">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Spring Builders Week" className={input} />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-foreground">One-line brief</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={400} placeholder="Build anything that helps people learn" className={input} />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">It opens for submissions right away with five default judges. You can change both next.</p>
        <ColoredButton type="submit" color="blue" size="sm" disabled={busy || !name.trim()} className="h-9 px-4 font-semibold shrink-0">
          {busy ? <Loader2 className="size-4 animate-spin" /> : 'Create hackathon'}
        </ColoredButton>
      </div>
    </form>
  );
}
