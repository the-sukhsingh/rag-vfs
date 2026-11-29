'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { Morph } from '@/components/ui/morph';
import type { Hackathon } from '@/lib/hackathon-types';
import type { Submission } from '@/lib/open-innovation/types';

type Fields = 'teamName' | 'repoUrl' | 'demoUrl' | 'liveUrl' | 'pitch';

const inputClass =
  'w-full text-sm h-9 px-3 rounded-lg border bg-card/60 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40 transition-colors shadow-2xs';

/** Submit a project, or edit and resubmit an existing one (which re-runs the review). */
export function SubmitProjectForm({ hackathon, existing, proofCode }: { hackathon: Hackathon; existing?: Submission; proofCode?: string }) {
  const router = useRouter();
  const editing = !!existing;
  const [values, setValues] = useState<Record<Fields, string>>({
    teamName: existing?.teamName ?? '',
    repoUrl: existing?.repoUrl ?? '',
    demoUrl: existing?.demoUrl ?? '',
    liveUrl: existing?.liveUrl ?? '',
    pitch: existing?.pitch ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (k: Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch(editing ? `/api/submissions/${existing!.id}` : '/api/submissions', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, hackathonId: hackathon.id }),
      });
      const data = await res.json();
      if (!data.success) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? 'The submission failed.');
        if (res.status === 409 && data.submissionId) router.push(`/submissions/${data.submissionId}`);
        return;
      }
      router.push(`/submissions/${editing ? existing!.id : data.submission.id}`);
      router.refresh();
    } catch {
      setFormError('Could not reach the server. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const field = (k: Fields, label: React.ReactNode, hint: string, input: React.ReactNode) => (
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
      <Link href={`/hackathons/${hackathon.id}`} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden />
        {hackathon.name}
      </Link>
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          {editing ? 'Edit your project' : 'Submit your project'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {editing
            ? 'Saving updates your entry. It is not judged until the organizers run judging, and any earlier score is cleared.'
            : 'Build anything. You submit once. The organizers start judging, and the review appears on your project page.'}
        </p>
      </div>

      {proofCode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1.5 text-sm">
          <p className="font-semibold text-foreground">Prove the repository is yours</p>
          <p className="text-xs text-muted-foreground">
            The organizers require this. Add the line below to your repository's README, push it, then submit. It is unique to you and this hackathon.
          </p>
          <code className="block select-all rounded-lg bg-background px-3 py-2 font-mono text-xs text-foreground">{proofCode}</code>
        </div>
      )}

      <form onSubmit={submit} className="space-y-5" noValidate>
        {field(
          'teamName',
          'Team or project name',
          'Shown on the leaderboard and in the arena.',
          <input id="f-teamName" value={values.teamName} onChange={set('teamName')} maxLength={80} className={`${inputClass} ${border('teamName')}`} aria-describedby="f-teamName-hint" aria-invalid={!!errors.teamName} />,
        )}
        {field(
          'repoUrl',
          'GitHub repository',
          editing ? 'Fixed after your first submission. Push your changes to this same repository.' : 'It is cloned and read, never run. It must be public.',
          <input id="f-repoUrl" value={values.repoUrl} readOnly={editing} onChange={set('repoUrl')} placeholder="https://github.com/team/project" className={`${inputClass} font-mono text-xs ${border('repoUrl')} ${editing ? 'opacity-70 cursor-not-allowed' : ''}`} aria-describedby="f-repoUrl-hint" aria-invalid={!!errors.repoUrl} />,
        )}
        {field(
          'demoUrl',
          'Demo video on YouTube',
          'Must be public. Unlisted and private videos cannot be reviewed.',
          <input id="f-demoUrl" value={values.demoUrl} onChange={set('demoUrl')} placeholder="https://www.youtube.com/watch?v=…" className={`${inputClass} font-mono text-xs ${border('demoUrl')}`} aria-describedby="f-demoUrl-hint" aria-invalid={!!errors.demoUrl} />,
        )}
        {field(
          'liveUrl',
          <>
            Live link <span className="font-normal text-muted-foreground">(optional)</span>
          </>,
          'Where the project runs, if it does. The agents visit it once and the judges see what it shows. Leave it empty for libraries and tools.',
          <input id="f-liveUrl" type="url" inputMode="url" value={values.liveUrl} onChange={set('liveUrl')} placeholder="https://your-project.app" className={`${inputClass} font-mono text-xs ${border('liveUrl')}`} aria-describedby="f-liveUrl-hint" aria-invalid={!!errors.liveUrl} />,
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
            aria-invalid={!!errors.pitch}
          />,
        )}

        {formError && (
          <div role="alert" className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {formError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4 pt-1">
          <p className="text-xs text-muted-foreground">
            When an organizer runs judging, code, demo and live link are reviewed in parallel, then fact-checked, then scored by {hackathon.config.judges.length} judges.
          </p>
          <ColoredButton type="submit" color="blue" size="sm" disabled={submitting} className="h-9 px-4 font-semibold gap-1.5 shrink-0">
            {submitting && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
            <Morph>{submitting ? (editing ? 'Saving' : 'Submitting') : editing ? 'Save changes' : 'Submit project'}</Morph>
          </ColoredButton>
        </div>
      </form>
    </div>
  );
}
