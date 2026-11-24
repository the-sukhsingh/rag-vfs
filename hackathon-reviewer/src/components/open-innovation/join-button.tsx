'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { coloredButtonVariants } from '@/components/ui/colored-button-variants';

/** Joins the hackathon, then continues to `next` (or just refreshes the page). */
export function JoinButton({ hackathonId, next, label = 'Request to join' }: { hackathonId: string; next?: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function join() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/hackathons/${hackathonId}/join`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error ?? 'Could not send the request. Try again.');
        return;
      }
      if (next) router.push(next);
      else router.refresh();
    } catch {
      setError('Could not send the request. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={join} disabled={busy} className={coloredButtonVariants({ color: 'blue', size: 'lg' })}>
        {busy ? 'Joining…' : label}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
