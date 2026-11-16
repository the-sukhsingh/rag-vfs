'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import type { Hackathon } from '@/lib/hackathon-types';

type Fields = 'teamName' | 'repoUrl' | 'demoUrl' | 'pitch';

const inputClass =
  'w-full text-sm h-9 px-3 rounded-lg border bg-card/60 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40 transition-colors shadow-2xs';

export function SubmitProjectForm({ hackathon }: { hackathon: Hackathon }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<Fields, string>>({ teamName: '', repoUrl: '', demoUrl: '', pitch: '' });
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);

  const set = (k: Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setNeedsLogin(false);
    setSubmitting(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, hackathonId: hackathon.id }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setNeedsLogin(true);
        return;
      }
      if (!data.success) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? 'The submission failed.');
        if (data.submissionId) router.push(`/submissions/${data.submissionId}`);
        return;
      }
      router.push(`/submissions/${data.submission.id}`);
    } catch {
      setFormError('Could not reach the server. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const field = (k: Fields, label: string, hint: string, input: React.ReactNode) => (
    <div className="space-y-1.5">
      <label htmlFor={`f-${k}`} className="block text-xs font-semibold text-foreground">
        {label}
      </label>
      {input}
      <p className={`text-xs ${errors[k] ? 'text-destructive' : 'text-muted-foreground'}`} id={`f-${k}-hint`}>
        {errors[k] ?? hint}
      </p>
    </div>
  );

  const border = (k: Fields) => (errors[k] ? 'border-destructive/60' : 'border-border/70');

  return (
    <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">Submit your project</h1>
        <p className="text-sm text-muted-foreground">
          {hackathon.name} is open innovation: build anything. You submit once, then watch the agents review it.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-5" noValidate>
        {field(
          'teamName',
          'Team or project name',
          'Shown on the leaderboard and in the arena.',
          <input id="f-teamName" value={values.teamName} onChange={set('teamName')} maxLength={80} className={`${inputClass} ${border('teamName')}`} aria-describedby="f-teamName-hint" />,
        )}
        {field(
          'repoUrl',
          'GitHub repository',
          'Public, or private if the organizer configured a GitHub token. It is cloned and read, never run.',
          <input id="f-repoUrl" value={values.repoUrl} onChange={set('repoUrl')} placeholder="https://github.com/team/project" className={`${inputClass} font-mono text-xs ${border('repoUrl')}`} aria-describedby="f-repoUrl-hint" />,
        )}
        {field(
          'demoUrl',
          'Demo video on YouTube',
          'Must be public. Unlisted and private videos cannot be reviewed.',
          <input id="f-demoUrl" value={values.demoUrl} onChange={set('demoUrl')} placeholder="https://www.youtube.com/watch?v=…" className={`${inputClass} font-mono text-xs ${border('demoUrl')}`} aria-describedby="f-demoUrl-hint" />,
        )}
        {field(
          'pitch',
          'Pitch',
          'What you built and who it is for, in a few sentences. The judges read this.',
          <textarea
            id="f-pitch"
            value={values.pitch}
            onChange={set('pitch')}
            rows={4}
            maxLength={1200}
            className={`w-full text-sm leading-relaxed p-3 rounded-lg border bg-card/60 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40 shadow-2xs resize-y ${border('pitch')}`}
            aria-describedby="f-pitch-hint"
          />,
        )}

        {needsLogin && (
          <div className="p-3 rounded-lg bg-muted/60 border border-border/70 text-sm text-foreground">
            Sign in to submit.{' '}
            <Link href="/login" className="font-medium text-[#1E66F5] hover:underline">
              Go to sign in
            </Link>
          </div>
        )}
        {formError && (
          <div role="alert" className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {formError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4 pt-1">
          <p className="text-xs text-muted-foreground">
            Code and demo are reviewed in parallel, then fact-checked, then scored by {hackathon.config?.judges.length ?? 5} judges.
          </p>
          <ColoredButton type="submit" color="blue" size="sm" disabled={submitting} className="h-9 px-4 font-semibold gap-1.5 shrink-0">
            {submitting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Submitting</span>
              </>
            ) : (
              <span>Submit project</span>
            )}
          </ColoredButton>
        </div>
      </form>
    </div>
  );
}
