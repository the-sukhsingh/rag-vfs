'use client';

import { useEffect, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { Morph } from '@/components/ui/morph';

/** Copies the absolute URL of a path on this site, e.g. the link organizers send to participants. */
export function CopyLink({
  path,
  label = 'Copy link',
  className = '',
}: {
  path: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!copied && !failed) return;
    const t = setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 2000);
    return () => clearTimeout(t);
  }, [copied, failed]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(true);
    } catch {
      setFailed(true);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-border/70 bg-card text-sm font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150 ${className}`}
    >
      {copied ? <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden /> : <Link2 className="size-3.5 text-muted-foreground" aria-hidden />}
      <Morph aria-live="polite">{copied ? 'Link copied' : failed ? 'Copy failed' : label}</Morph>
    </button>
  );
}
