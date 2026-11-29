'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { ArrowLeft, ExternalLink, ListChecks, Loader2, Mail, RotateCcw, Swords, X } from 'lucide-react';
import { JoinRequests } from '@/components/open-innovation/join-requests';
import { useHackathon } from '@/contexts/hackathon-context';
import type { Hackathon, HackathonStatus } from '@/lib/hackathon-types';
import type { HackathonOrganizer } from '@/lib/hackathons';
import type { Submission, SubmissionFlag } from '@/lib/open-innovation/types';
import { ColoredButton } from '@/components/ui/colored-button';
import { Morph } from '@/components/ui/morph';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CopyLink } from './copy-link';
import { ArenaBoard } from './arena-board';
import { ShortlistBoard } from './shortlist-board';
import { BillingPanel } from './billing-panel';
import { JudgesSettings } from './judges-settings';
import { SaveBar } from './save-bar';
import { StatusBadge } from './hackathon-card';

const input =
  'w-full h-9 px-3 rounded-lg border border-border/70 bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

function Card({ title, help, children }: { title: string; help?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
      <div className="space-y-0.5">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {help && <p className="text-xs text-muted-foreground">{help}</p>}
      </div>
      {children}
    </section>
  );
}

/* ---------- Settings ---------- */

const STATUS_OPTIONS: { value: HackathonStatus; label: string; help: string }[] = [
  { value: 'upcoming', label: 'Upcoming', help: 'Visible, not taking submissions yet' },
  { value: 'active', label: 'Open for submissions', help: 'Participants can submit and edit' },
  { value: 'completed', label: 'Finished', help: 'Closed; results stay public' },
];

function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function Details({ hackathon, onSaved }: { hackathon: Hackathon; onSaved: (h: Hackathon) => void }) {
  const [name, setName] = useState(hackathon.name);
  const [description, setDescription] = useState(hackathon.description);
  const [status, setStatus] = useState<HackathonStatus>(hackathon.status);
  const [deadline, setDeadline] = useState(toLocalInput(hackathon.submissionDeadline));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty =
    name !== hackathon.name ||
    description !== hackathon.description ||
    status !== hackathon.status ||
    deadline !== toLocalInput(hackathon.submissionDeadline);

  const touch = () => {
    setSaved(false);
    setError(null);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/hackathons/${hackathon.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, status, submissionDeadline: deadline ? new Date(deadline).toISOString() : null }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error ?? 'Could not save.');
      onSaved(data.hackathon);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError((err as Error).message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    setName(hackathon.name);
    setDescription(hackathon.description);
    setStatus(hackathon.status);
    setDeadline(toLocalInput(hackathon.submissionDeadline));
    setError(null);
  };

  return (
    <Card title="Details" help="What participants see, and whether the hackathon takes submissions.">
      <div className="grid sm:grid-cols-[minmax(0,1fr)_15rem] gap-3">
        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">Name</span>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              touch();
            }}
            maxLength={80}
            aria-invalid={!name.trim()}
            className={input}
          />
        </label>
        <div className="space-y-1.5">
          <span id="status-label" className="block text-xs font-medium text-muted-foreground">
            Status
          </span>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v as HackathonStatus);
              touch();
            }}
          >
            <SelectTrigger aria-labelledby="status-label">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">{STATUS_OPTIONS.find((o) => o.value === status)?.help}</p>
        </div>
      </div>
      <label className="block space-y-1.5">
        <span className="block text-xs font-medium text-muted-foreground">Submission deadline <span className="font-normal">(optional)</span></span>
        <input
          type="datetime-local"
          value={deadline}
          onChange={(e) => {
            setDeadline(e.target.value);
            touch();
          }}
          className={`${input} sm:w-64`}
        />
        <p className="text-xs text-muted-foreground">After this time nobody can submit or edit a project, even while the hackathon is open. Shown in your local time zone. Leave empty for no deadline.</p>
      </label>
      <label className="block space-y-1.5">
        <span className="block text-xs font-medium text-muted-foreground">Brief</span>
        <textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            touch();
          }}
          rows={3}
          maxLength={400}
          className="w-full p-3 rounded-lg border border-border/70 bg-background text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40 resize-y"
        />
      </label>
      {!name.trim() && <p className="text-xs text-destructive">Give the hackathon a name before saving.</p>}
      <SaveBar dirty={dirty} saving={saving} saved={saved} error={error} onSave={save} onDiscard={discard} disabled={!name.trim()} />
    </Card>
  );
}

function initials(nameOrEmail: string) {
  const base = nameOrEmail.includes('@') ? nameOrEmail.split('@')[0] : nameOrEmail;
  const parts = base.split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}

function Organizers({ hackathonId, initial, me }: { hackathonId: string; initial: HackathonOrganizer[]; me: string }) {
  const [list, setList] = useState(initial);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const call = async (method: 'POST' | 'DELETE', target: string) => {
    setBusy(target);
    setError(null);
    try {
      const res = await fetch(`/api/hackathons/${hackathonId}/organizers`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: target }),
      });
      const data = await res.json();
      if (data.success) {
        setList(data.organizers);
        if (method === 'POST') setEmail('');
      } else setError(data.error ?? 'Something went wrong.');
    } catch {
      setError('Could not reach the server. Try again.');
    } finally {
      setBusy(null);
    }
  };

  // You first, then people who have signed up, then pending invites
  const sorted = [...list].sort((a, b) => Number(b.email === me) - Number(a.email === me) || Number(!!b.name) - Number(!!a.name) || a.email.localeCompare(b.email));
  const adding = busy !== null && busy === email.trim();

  return (
    <section className="rounded-xl border border-border/70 bg-card overflow-hidden" aria-labelledby="orgs-h">
      <header className="px-4 pt-4 pb-3">
        <h2 id="orgs-h" className="text-sm font-semibold text-foreground">
          Organizers <span className="ml-1 font-normal text-muted-foreground tabular-nums">{list.length}</span>
        </h2>
        <p className="text-xs text-muted-foreground">Everyone here can manage this hackathon.</p>
      </header>

      <ul className="divide-y divide-border/60 border-t border-border/60">
        {sorted.map((o) => {
          const invited = !o.name;
          return (
            <li key={o.email} className="group flex items-center gap-3 px-4 py-2.5">
              <span
                className={`size-8 shrink-0 grid place-items-center rounded-full text-[11px] font-semibold ${
                  invited ? 'border border-dashed border-border text-muted-foreground' : 'bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400'
                }`}
                aria-hidden
              >
                {initials(o.name ?? o.email)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm text-foreground">
                  <span className="truncate font-medium">{o.name ?? o.email}</span>
                  {o.email === me && <span className="shrink-0 h-5 px-1.5 inline-flex items-center rounded-md bg-muted text-[11px] text-muted-foreground">You</span>}
                  {invited && !o.participantAccount && (
                    <span
                      className="shrink-0 h-5 px-1.5 inline-flex items-center rounded-md bg-amber-500/10 text-[11px] font-medium text-amber-700 dark:text-amber-400"
                      title="They can manage once they sign up as an organizer with this email"
                    >
                      Invited
                    </span>
                  )}
                  {o.participantAccount && (
                    <span
                      className="shrink-0 h-5 px-1.5 inline-flex items-center rounded-md bg-destructive/10 text-[11px] font-medium text-destructive"
                      title="This email has a participant account, which cannot manage hackathons"
                    >
                      Participant account
                    </span>
                  )}
                </p>
                {o.name && <p className="text-xs text-muted-foreground truncate">{o.email}</p>}
              </div>
              {o.email !== me && (
                <button
                  type="button"
                  onClick={() => call('DELETE', o.email)}
                  disabled={busy === o.email}
                  aria-label={`Remove ${o.name ?? o.email}`}
                  // Shown on row hover or focus; always visible on touch screens, which have no hover
                  className="size-8 shrink-0 grid place-items-center rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-40 transition-[background-color,color,opacity] duration-150 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100"
                >
                  {busy === o.email ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <X className="size-4" aria-hidden />}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (email.trim()) call('POST', email.trim());
        }}
        className="border-t border-border/60 p-3"
      >
        <label htmlFor="add-org" className="sr-only">
          Email of the organizer to invite
        </label>
        <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-background pl-3 pr-1 focus-within:ring-2 focus-within:ring-[#1E66F5]/40 transition-[box-shadow] duration-150">
          <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            id="add-org"
            type="email"
            autoComplete="off"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            placeholder="Invite by email"
            aria-invalid={!!error}
            aria-describedby={error ? 'add-org-error' : undefined}
            className="h-9 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!email.trim() || adding}
            className="h-7 px-3 rounded-md bg-muted text-xs font-medium text-foreground hover:bg-muted/70 enabled:active:scale-[0.96] transition-[background-color,transform,opacity] duration-150 disabled:opacity-40"
          >
            {adding ? <Loader2 className="size-3.5 animate-spin" aria-label="Inviting" /> : 'Invite'}
          </button>
        </div>
        {error && (
          <p id="add-org-error" role="alert" className="mt-2 px-1 text-xs text-destructive">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

/* ---------- Submissions ---------- */

const SUB_STATUS: Record<Submission['status'], { label: string; tone: string }> = {
  submitted: { label: 'Awaiting judging', tone: 'text-amber-700 dark:text-amber-400 bg-amber-500/10' },
  queued: { label: 'Queued', tone: 'text-muted-foreground bg-muted/70' },
  running: { label: 'Reviewing', tone: 'text-[#1E66F5] dark:text-blue-400 bg-[#1E66F5]/10' },
  judged: { label: 'Judged', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  failed: { label: 'Incomplete', tone: 'text-destructive bg-destructive/10' },
};

const STALE_MS = 30 * 60_000;

const FLAG_TONE: Record<SubmissionFlag['severity'], string> = {
  info: 'text-muted-foreground bg-muted/70',
  warn: 'text-amber-700 dark:text-amber-400 bg-amber-500/10',
  high: 'text-destructive bg-destructive/10',
};

function Submissions({ initial, hackathonId, flags, locked, onUpgrade }: { initial: Submission[]; hackathonId: string; flags: Record<string, SubmissionFlag[]>; locked: boolean; onUpgrade: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [bulk, setBulk] = useState<{ text: string; ok: boolean } | null>(null);
  const waiting = initial.filter((s) => s.status === 'submitted').length;

  const judgeAll = async () => {
    setBusy('all');
    setBulk(null);
    try {
      const res = await fetch(`/api/hackathons/${encodeURIComponent(hackathonId)}/judging`, { method: 'POST' });
      const data = await res.json();
      if (!data.success) setBulk({ ok: false, text: data.error ?? 'Could not start judging.' });
      else setBulk({ ok: !data.stoppedBecause, text: `Started ${data.started} of ${data.waiting}.${data.stoppedBecause ? ' ' + data.stoppedBecause : ''}` });
    } catch {
      setBulk({ ok: false, text: 'Could not reach the server.' });
    } finally {
      setBusy(null);
      router.refresh();
    }
  };
  const [msg, setMsg] = useState<{ id: string; text: string; ok: boolean } | null>(null);

  const rerun = async (id: string) => {
    setBusy(id);
    setMsg(null);
    const res = await fetch(`/api/submissions/${id}/rerun`, { method: 'POST' });
    const data = await res.json();
    setBusy(null);
    setMsg({ id, ok: !!data.success, text: data.success ? 'Judging started' : (data.error ?? 'Could not restart.') });
    router.refresh();
  };

  if (initial.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">No submissions yet</p>
          <p className="text-sm text-muted-foreground">Send participants the hackathon link. They can sign up and submit from that page.</p>
        </div>
        <CopyLink path={`/hackathons/${hackathonId}`} label="Copy participant link" />
      </div>
    );
  }
  const sorted = [...initial].sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || b.createdAt.localeCompare(a.createdAt));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card px-4 py-3">
        <p className="text-xs text-muted-foreground max-w-xl">
          {locked ? (
            <>
              Judging starts once this hackathon is on a paid plan.{' '}
              <button type="button" onClick={onUpgrade} className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline">
                Upgrade to start judging
              </button>
            </>
          ) : (
            'Projects are not judged when teams submit. They wait here until you run judging, one at a time or all together. Each run uses one review credit.'
          )}
        </p>
        <div className="flex items-center gap-3">
          {bulk && <span role="status" className={`text-xs ${bulk.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}`}>{bulk.text}</span>}
          <button
            type="button"
            onClick={judgeAll}
            disabled={locked || busy !== null || waiting === 0}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#1E66F5] text-white text-xs font-medium hover:bg-[#1E66F5]/90 active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-40"
          >
            {busy === 'all' && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
            Judge all waiting ({waiting})
          </button>
        </div>
      </div>
    <div className="rounded-xl border border-border/70 bg-card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground border-b border-border/70">
            <th className="font-medium py-2.5 pl-4">Project</th>
            <th className="font-medium py-2.5 px-3">Status</th>
            <th className="font-medium py-2.5 px-3 text-right">Score</th>
            <th className="font-medium py-2.5 pr-4 text-right">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {sorted.map((s) => (
            <tr key={s.id} className="hover:bg-muted/20 transition-colors">
              <td className="py-3 pl-4 pr-3 min-w-[12rem]">
                <Link href={`/submissions/${s.id}`} className="font-medium text-foreground hover:text-[#1E66F5] dark:hover:text-blue-400 transition-colors">
                  {s.teamName}
                </Link>
                {(s.runCount ?? 1) > 1 && <span className="ml-2 text-[11px] text-muted-foreground" title="Reviews run for this project">run {s.runCount}</span>}
                {(flags[s.id] ?? []).length > 0 && (
                  <ul className="mt-1.5 space-y-1" aria-label="Things to check">
                    {flags[s.id].map((f, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <span className={`mt-0.5 shrink-0 inline-flex h-4 px-1.5 items-center rounded text-[10px] font-medium uppercase ${FLAG_TONE[f.severity]}`}>{f.severity}</span>
                        <span>{f.message}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {msg?.id === s.id && <p className={`text-xs ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}`}>{msg.text}</p>}
              </td>
              <td className="py-3 px-3 whitespace-nowrap">
                <span className={`inline-flex h-5 px-2 items-center whitespace-nowrap rounded-full text-[11px] font-medium ${SUB_STATUS[s.status].tone}`}>{SUB_STATUS[s.status].label}</span>
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-foreground">{s.score ?? '–'}</td>
              <td className="py-3 pr-4 text-right whitespace-nowrap">
                {(s.status === 'submitted' || s.status === 'judged' || s.status === 'failed' || ((s.status === 'queued' || s.status === 'running') && Date.now() - Date.parse(s.updatedAt) > STALE_MS)) && (
                  <button
                    type="button"
                    onClick={() => rerun(s.id)}
                    disabled={locked || busy === s.id}
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 whitespace-nowrap rounded-full border border-border/70 text-xs font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-50"
                  >
                    {busy === s.id ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" aria-hidden />}
                    {s.status === 'queued' || s.status === 'running' ? 'Restart stuck review' : s.status === 'submitted' ? 'Run judging' : 'Re-run'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-4 py-2.5 border-t border-border/60 text-[11px] text-muted-foreground">
        Scores show here even while a project is in the arena. Re-run a review after a failure.
      </p>
    </div>
    </div>
  );
}

/* ---------- Page ---------- */

const TABS = [
  ['submissions', 'Submissions'],
  ['participants', 'Participants'],
  ['arena', 'Arena'],
  ['judging', 'Judging'],
  ['billing', 'Plan & top-ups'],
  ['settings', 'Settings'],
] as const;
type TabId = (typeof TABS)[number][0];

// Anchors from before the tabs existed
const LEGACY: Record<string, TabId> = { details: 'settings', organizers: 'settings', judges: 'judging' };

export function OrganizerConsole({
  hackathon: initial,
  organizers,
  submissions,
  flags,
  me,
}: {
  hackathon: Hackathon;
  organizers: HackathonOrganizer[];
  submissions: Submission[];
  flags: Record<string, SubmissionFlag[]>;
  me: string;
}) {
  const [hackathon, setHackathon] = useState(initial);
  const [tab, setTab] = useState<TabId>('submissions');
  const [pending, setPending] = useState(0);
  const { refreshHackathons } = useHackathon();

  useEffect(() => {
    const h = window.location.hash.slice(1);
    const id = LEGACY[h] ?? (TABS.some(([t]) => t === h) ? (h as TabId) : null);
    if (id) setTab(id);
  }, []);

  // The Participants tab shows how many requests wait, before it is opened
  useEffect(() => {
    fetch(`/api/hackathons/${hackathon.id}/participants`)
      .then((r) => r.json())
      .then((d) => d.success && setPending(d.participants.filter((p: { status: string }) => p.status === 'pending').length))
      .catch(() => {});
  }, [hackathon.id]);

  const change = (v: string) => {
    setTab(v as TabId);
    window.history.replaceState(null, '', `#${v}`);
  };
  const saved = (h: Hackathon) => {
    setHackathon(h);
    refreshHackathons();
  };

  const shortlistMode = hackathon.config.mode === 'shortlist';
  const judged = submissions.filter((s) => s.status === 'judged').length;
  const reviewing = submissions.filter((s) => s.status === 'queued' || s.status === 'running').length;
  const awaiting = submissions.filter((s) => s.status === 'submitted').length;
  const failed = submissions.filter((s) => s.status === 'failed').length;
  const stats = [
    ['Projects', submissions.length],
    ['Judged', judged],
    ...(awaiting > 0 ? ([['Awaiting judging', awaiting]] as const) : []),
    ...(reviewing > 0 ? ([['Reviewing', reviewing]] as const) : []),
    ...(failed > 0 ? ([['Incomplete', failed]] as const) : []),
  ] as const;

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-6">
      <Link href="/organize" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="size-3.5" aria-hidden />
        Hackathons
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground truncate">{hackathon.name}</h1>
              <StatusBadge status={hackathon.status} />
            </div>
            {hackathon.description && <p className="text-sm text-muted-foreground line-clamp-2 max-w-xl">{hackathon.description}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CopyLink path={`/hackathons/${hackathon.id}`} label="Copy participant link" />
            <ColoredButton type="button" color="blue" size="lg" className="h-9" onClick={() => change('arena')}>
              {shortlistMode ? <ListChecks aria-hidden /> : <Swords aria-hidden />}
              {shortlistMode ? 'Manage shortlist' : 'Manage arena'}
            </ColoredButton>
          </div>
        </div>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          {stats.map(([label, n], i) => (
            <span key={label} className="inline-flex items-center gap-2">
              {i > 0 && <span aria-hidden className="size-0.5 rounded-full bg-muted-foreground/50" />}
              <span>
                <Morph className={`font-semibold tabular-nums ${label === 'Incomplete' ? 'text-destructive' : 'text-foreground'}`}>{String(n)}</Morph> {label.toLowerCase()}
              </span>
            </span>
          ))}
          <span aria-hidden className="size-0.5 rounded-full bg-muted-foreground/50" />
          <button
            type="button"
            onClick={() => change('billing')}
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <span className="font-semibold text-foreground">{hackathon.quota.planName}</span>
            <span className="tabular-nums">
              ({hackathon.quota.used}/{hackathon.quota.limit} reviews)
            </span>
          </button>
        </p>

        {hackathon.quota.remaining <= 1 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-foreground">
              {hackathon.quota.remaining === 0
                ? `This hackathon has used all ${hackathon.quota.limit} reviews on its ${hackathon.quota.planName} pass.`
                : `Only 1 review credit remaining on this hackathon's ${hackathon.quota.planName} pass.`}
            </span>
            <button
              type="button"
              onClick={() => change('billing')}
              className="font-semibold text-[#1E66F5] dark:text-blue-400 hover:underline"
            >
              {hackathon.planId === 'sandbox' ? 'Upgrade hackathon' : 'Top up +25 reviews ($29)'}
            </button>
          </div>
        )}
      </header>
      <TabsPrimitive.Root value={tab} onValueChange={change}>
        <TabsPrimitive.List aria-label="Sections" className="flex gap-6 border-b border-border/70">
          {TABS.map(([id, label]) => (
            <TabsPrimitive.Trigger
              key={id}
              value={id}
              className="relative py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground transition-colors focus-visible:outline-none focus-visible:text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-transparent data-[state=active]:after:bg-[#1E66F5]"
            >
              {id === 'arena' && shortlistMode ? 'Shortlist' : label}
              {id === 'participants' && pending > 0 && (
                <span className="ml-1.5 rounded-full bg-amber-500/15 px-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400 tabular-nums" aria-label={`${pending} pending`}>{pending}</span>
              )}
              {id === 'submissions' && submissions.length > 0 && (
                <span className="ml-1.5 text-xs font-normal text-muted-foreground tabular-nums">{submissions.length}</span>
              )}
            </TabsPrimitive.Trigger>
          ))}
          <Link
            href={`/hackathons/${hackathon.id}`}
            className="ml-auto self-center inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Participant view
            <ExternalLink className="size-3" aria-hidden />
          </Link>
        </TabsPrimitive.List>

        <TabsPrimitive.Content value="submissions" className="pt-5 focus-visible:outline-none animate-in fade-in-0 duration-200">
          <Submissions initial={submissions} hackathonId={hackathon.id} flags={flags} locked={hackathon.planId === 'sandbox'} onUpgrade={() => change('billing')} />
        </TabsPrimitive.Content>
        <TabsPrimitive.Content value="participants" className="pt-5 focus-visible:outline-none animate-in fade-in-0 duration-200">
          <JoinRequests hackathonId={hackathon.id} onPendingChange={setPending} />
        </TabsPrimitive.Content>
        <TabsPrimitive.Content value="arena" className="pt-6 focus-visible:outline-none animate-in fade-in-0 duration-200">
          {shortlistMode ? <ShortlistBoard hackathon={hackathon} submissions={submissions} /> : <ArenaBoard hackathon={hackathon} />}
        </TabsPrimitive.Content>
        <TabsPrimitive.Content value="judging" className="pt-6 focus-visible:outline-none animate-in fade-in-0 duration-200">
          <JudgesSettings hackathon={hackathon} onSaved={saved} />
        </TabsPrimitive.Content>
        <TabsPrimitive.Content value="billing" className="pt-5 focus-visible:outline-none animate-in fade-in-0 duration-200">
          <BillingPanel hackathon={hackathon} />
        </TabsPrimitive.Content>
        <TabsPrimitive.Content value="settings" className="pt-5 space-y-4 focus-visible:outline-none animate-in fade-in-0 duration-200">
          <Details hackathon={hackathon} onSaved={saved} />
          <Organizers hackathonId={hackathon.id} initial={organizers} me={me} />
        </TabsPrimitive.Content>
      </TabsPrimitive.Root>
    </div>
  );
}
