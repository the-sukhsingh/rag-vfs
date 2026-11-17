'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, RotateCcw, X } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { useHackathon } from '@/contexts/hackathon-context';
import type { Hackathon, HackathonStatus } from '@/lib/hackathon-types';
import type { HackathonOrganizer } from '@/lib/hackathons';
import type { Submission } from '@/lib/open-innovation/types';
import { JudgesSettings } from './judges-settings';
import { StatusBadge } from './hackathon-card';

const input =
  'w-full h-9 px-3 rounded-lg border border-border/70 bg-card/60 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

function Section({ id, title, help, children }: { id: string; title: string; help?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28 space-y-4 pt-8 border-t border-border/70 first:border-0 first:pt-0">
      <div className="space-y-0.5">
        <h2 id={`${id}-h`} className="text-base font-bold tracking-tight text-foreground">
          {title}
        </h2>
        {help && <p className="text-sm text-muted-foreground">{help}</p>}
      </div>
      {children}
    </section>
  );
}

function Details({ hackathon, onSaved }: { hackathon: Hackathon; onSaved: (h: Hackathon) => void }) {
  const [name, setName] = useState(hackathon.name);
  const [description, setDescription] = useState(hackathon.description);
  const [status, setStatus] = useState<HackathonStatus>(hackathon.status);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/hackathons/${hackathon.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, status }),
    });
    const data = await res.json();
    setBusy(false);
    if (data.success) {
      onSaved(data.hackathon);
      setMsg({ ok: true, text: 'Saved' });
    } else setMsg({ ok: false, text: data.error ?? 'Could not save.' });
  };

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-[minmax(0,1fr)_14rem] gap-4">
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-foreground">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className={input} />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-foreground">Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as HackathonStatus)} className={input}>
            <option value="upcoming">Upcoming (not open yet)</option>
            <option value="active">Open for submissions</option>
            <option value="completed">Finished (closed)</option>
          </select>
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className="block text-xs font-semibold text-foreground">Brief</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={400}
          className="w-full p-3 rounded-lg border border-border/70 bg-card/60 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40 resize-y"
        />
      </label>
      <div className="flex items-center gap-3">
        <ColoredButton type="button" color="blue" size="sm" onClick={save} disabled={busy} className="font-semibold text-xs">
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : 'Save details'}
        </ColoredButton>
        {msg && (
          <span role={msg.ok ? 'status' : 'alert'} className={`text-xs ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}`}>
            {msg.text}
          </span>
        )}
      </div>
    </div>
  );
}

function Organizers({ hackathonId, initial, me }: { hackathonId: string; initial: HackathonOrganizer[]; me: string }) {
  const [list, setList] = useState(initial);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const call = async (method: 'POST' | 'DELETE', target: string) => {
    setBusy(target);
    setError(null);
    const res = await fetch(`/api/hackathons/${hackathonId}/organizers`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: target }),
    });
    const data = await res.json();
    setBusy(null);
    if (data.success) {
      setList(data.organizers);
      if (method === 'POST') setEmail('');
    } else setError(data.error ?? 'Something went wrong.');
  };

  return (
    <div className="space-y-4">
      <ul className="rounded-xl border border-border/70 bg-card/60 divide-y divide-border/50">
        {list.map((o) => (
          <li key={o.email} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {o.name ?? o.email}
                {o.email === me && <span className="ml-2 text-xs font-normal text-muted-foreground">You</span>}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {o.name ? o.email : 'Invited. They can manage once they sign up as an organizer with this email.'}
                {o.participantAccount && ' This email has a participant account, which cannot manage hackathons.'}
              </p>
            </div>
            {o.email !== me && (
              <button
                type="button"
                onClick={() => call('DELETE', o.email)}
                disabled={busy === o.email}
                aria-label={`Remove ${o.email}`}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-40 shrink-0"
              >
                {busy === o.email ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" aria-hidden />}
              </button>
            )}
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (email.trim()) call('POST', email.trim());
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <label htmlFor="add-org" className="sr-only">
          Email of the organizer to add
        </label>
        <input id="add-org" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="co-organizer@example.com" className={`${input} sm:max-w-sm`} />
        <ColoredButton type="submit" color="neutral" size="sm" disabled={!email.trim() || busy === email.trim()} className="h-9 px-4 font-semibold">
          Add organizer
        </ColoredButton>
      </form>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

const SUB_STATUS = { queued: 'Queued', running: 'Reviewing', judged: 'Judged', failed: 'Incomplete' } as const;

function Submissions({ initial }: { initial: Submission[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ id: string; text: string; ok: boolean } | null>(null);

  const rerun = async (id: string) => {
    setBusy(id);
    setMsg(null);
    const res = await fetch(`/api/submissions/${id}/rerun`, { method: 'POST' });
    const data = await res.json();
    setBusy(null);
    setMsg({ id, ok: !!data.success, text: data.success ? 'Review restarted' : (data.error ?? 'Could not restart.') });
    router.refresh();
  };

  if (initial.length === 0) {
    return <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No submissions yet.</div>;
  }
  const sorted = [...initial].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  return (
    <div className="rounded-xl border border-border/70 bg-card/60 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground border-b border-border/70">
            <th className="font-medium py-2.5 pl-4">Project</th>
            <th className="font-medium py-2.5">Status</th>
            <th className="font-medium py-2.5 text-right">Score</th>
            <th className="font-medium py-2.5 pr-4 text-right">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {sorted.map((s) => (
            <tr key={s.id}>
              <td className="py-3 pl-4 pr-3">
                <Link href={`/submissions/${s.id}`} className="font-medium text-foreground hover:text-[#1E66F5]">
                  {s.teamName}
                </Link>
                {msg?.id === s.id && <p className={`text-xs ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}`}>{msg.text}</p>}
              </td>
              <td className="py-3 text-xs text-muted-foreground">{SUB_STATUS[s.status]}</td>
              <td className="py-3 text-right font-mono tabular-nums text-foreground">{s.score ?? '–'}</td>
              <td className="py-3 pr-4 text-right">
                {(s.status === 'judged' || s.status === 'failed') && (
                  <button
                    type="button"
                    onClick={() => rerun(s.id)}
                    disabled={busy === s.id}
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-border/70 text-xs font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-50"
                  >
                    {busy === s.id ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" aria-hidden />}
                    Re-run
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OrganizerConsole({
  hackathon: initial,
  organizers,
  submissions,
  me,
}: {
  hackathon: Hackathon;
  organizers: HackathonOrganizer[];
  submissions: Submission[];
  me: string;
}) {
  const [hackathon, setHackathon] = useState(initial);
  const { refreshHackathons } = useHackathon();
  const saved = (h: Hackathon) => {
    setHackathon(h);
    refreshHackathons();
  };
  const judged = submissions.filter((s) => s.status === 'judged').length;

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8">
      <Link href="/organize" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden />
        Your hackathons
      </Link>

      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <StatusBadge status={hackathon.status} />
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{hackathon.name}</h1>
          <p className="text-sm text-muted-foreground">
            {submissions.length} {submissions.length === 1 ? 'project' : 'projects'}, {judged} judged.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/hackathons/${hackathon.id}`} className="inline-flex items-center h-9 px-4 rounded-full border border-border/70 bg-card text-sm font-medium text-foreground hover:bg-muted/60">
            Public page
          </Link>
          <Link href={`/hackathons/${hackathon.id}#arena-h`} className="inline-flex items-center h-9 px-4 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-sm font-semibold">
            Open arena
          </Link>
        </div>
      </header>

      <nav aria-label="Sections" className="flex flex-wrap gap-1 text-sm">
        {[
          ['details', 'Details'],
          ['judges', 'Judges and arena'],
          ['organizers', 'Organizers'],
          ['submissions', 'Submissions'],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="h-8 px-3 inline-flex items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60">
            {label}
          </a>
        ))}
      </nav>

      <div className="space-y-10">
        <Section id="details" title="Details" help="What participants see, and whether the hackathon takes submissions.">
          <Details hackathon={hackathon} onSaved={saved} />
        </Section>
        <Section id="judges" title="Judges and arena" help="The AI judge panel every project gets, and how arena matches are decided.">
          <JudgesSettings hackathon={hackathon} onSaved={saved} />
        </Section>
        <Section id="organizers" title="Organizers" help="Everyone listed here can manage this hackathon. Add people by the email they sign in with.">
          <Organizers hackathonId={hackathon.id} initial={organizers} me={me} />
        </Section>
        <Section id="submissions" title="Submissions" help="Scores are shown here even while a project is in an open arena match. Re-run a review after a failure.">
          <Submissions initial={submissions} />
        </Section>
      </div>
    </div>
  );
}
