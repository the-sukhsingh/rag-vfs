'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Key,
  Sliders,
  Webhook,
  Database,
  Check,
  Loader2,
  Trash2,
  Download,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { AppSettings, DEFAULT_SETTINGS } from '@/lib/settings-types';

type TabKey = 'engine' | 'rubrics' | 'webhooks' | 'data';

interface TabItem {
  id: TabKey;
  label: string;
  icon: React.ElementType;
}

const TABS: TabItem[] = [
  { id: 'engine', label: 'Engine & GitHub', icon: Key },
  { id: 'rubrics', label: 'Rubric Weights', icon: Sliders },
  { id: 'webhooks', label: 'Webhooks', icon: Webhook },
  { id: 'data', label: 'Data & Reset', icon: Database },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('engine');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [githubTokenInput, setGithubTokenInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testingToken, setTestingToken] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setSettings(data.settings);
          if (data.settings.githubToken) {
            setGithubTokenInput(data.settings.githubToken);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (updatedValues?: Partial<AppSettings>) => {
    setSaving(true);
    setSavedSuccess(false);

    const payload: Partial<AppSettings> = {
      ...settings,
      ...updatedValues,
      githubToken: githubTokenInput.trim(),
    };

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch {
      alert('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestGitHub = async () => {
    setTestingToken(true);
    setTestResult(null);
    try {
      const token = githubTokenInput.trim();
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github.v3+json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('https://api.github.com/rate_limit', { headers });
      const data = await res.json();
      if (res.ok && data.rate) {
        setTestResult(
          `Connection verified! Rate limit: ${data.rate.remaining}/${data.rate.limit} requests remaining. Resets at ${new Date(
            data.rate.reset * 1000
          ).toLocaleTimeString()}.`
        );
      } else {
        setTestResult(`GitHub API returned error: ${data.message || 'Unknown error'}`);
      }
    } catch (err: any) {
      setTestResult(`Connection failed: ${err.message}`);
    } finally {
      setTestingToken(false);
    }
  };

  const updateRubricWeight = (index: number, points: number) => {
    const list = [...settings.rubricWeights];
    list[index] = { ...list[index], maxPoints: points };
    setSettings({ ...settings, rubricWeights: list });
  };

  const totalRubricPoints = settings.rubricWeights.reduce(
    (sum, r) => sum + Number(r.maxPoints || 0),
    0
  );

  const handleExportData = () => {
    fetch('/api/evaluations')
      .then((r) => r.json())
      .then((data) => {
        const blob = new Blob([JSON.stringify(data.evaluations || [], null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `evaluations-export-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
  };

  const handleResetDatabase = async () => {
    if (!confirm('Are you sure you want to delete all stored evaluations and batch queue?')) {
      return;
    }
    await fetch('/api/evaluations', { method: 'DELETE' });
    await fetch('/api/queue', { method: 'DELETE' });
    alert('Database and queue have been reset.');
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto pt-32 pb-24 text-center text-xs font-mono text-muted-foreground">
        Loading settings…
      </div>
    );
  }

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-6">
      {/* Top Navigation & Save Action */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-mono transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Leaderboard</span>
        </Link>

        <div className="flex items-center gap-2.5">
          {savedSuccess && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-mono">
              <Check className="size-3.5" />
              <span>Saved</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#1E66F5] hover:bg-[#1E66F5]/90 disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : 'Save changes'}
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground">
          Configure GitHub PAT, virtual file system parameters, rubric weighting, and export options.
        </p>
      </div>

      {/* Tactile Resumely-Style Tabs Strip */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100/80 dark:bg-neutral-900/80 border border-slate-200/80 dark:border-neutral-800 w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h-8 px-3 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? 'bg-white dark:bg-card text-slate-900 dark:text-foreground shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground'
              }`}
            >
              <Icon className="size-3.5" />
              <span>
                {tab.id === 'rubrics'
                  ? `${tab.label} (${totalRubricPoints} pts)`
                  : tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Engine & GitHub */}
      {activeTab === 'engine' && (
        <div className="space-y-4">
          {/* GitHub Access Token Card */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-4 shadow-xs">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                GitHub API Access Token
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                A Personal Access Token (PAT) raises your rate limit from 60 req/hr to 5,000 req/hr for batch judging.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={githubTokenInput}
                  onChange={(e) => setGithubTokenInput(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="flex-1 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                />
                <button
                  type="button"
                  onClick={handleTestGitHub}
                  disabled={testingToken}
                  className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer shrink-0 shadow-xs"
                >
                  {testingToken ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="size-3.5" />
                  )}
                  <span>Test Connection</span>
                </button>
              </div>

              {testResult && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-900/80 border border-slate-200/80 dark:border-neutral-800 text-xs font-mono text-slate-700 dark:text-slate-300 leading-relaxed">
                  {testResult}
                </div>
              )}
            </div>
          </div>

          {/* VFS Parameters Card */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-4 shadow-xs">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                In-Memory Virtual File System (VFS)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure memory allocation and verification strictness for cloned codebases.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Max Files Cloned to VFS
                </label>
                <input
                  type="number"
                  min={10}
                  max={200}
                  value={settings.maxFilesToMount}
                  onChange={(e) =>
                    setSettings({ ...settings, maxFilesToMount: Number(e.target.value) })
                  }
                  className="w-full h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Default: 60 files. Focuses on critical source files and configurations.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Verification Strictness
                </label>
                <select
                  value={settings.verificationStrictness}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      verificationStrictness: e.target.value as any,
                    })
                  }
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                >
                  <option value="strict">Strict (Require exact AST line citation proof)</option>
                  <option value="standard">Standard (AST citation + semantic vector score)</option>
                  <option value="lenient">Lenient (Permissive proof threshold)</option>
                </select>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Controls whether full points require verified line citations.
                </p>
              </div>
            </div>
          </div>

          {/* Inngest Engine Status */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="size-4 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                  Inngest Workflow Engine
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active (3 Functions)
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Durable serverless orchestration for repository evaluation, AST traversal, and webhook dispatching.
            </p>

            <div className="pt-2 border-t border-slate-100 dark:border-border/50 space-y-2">
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Local Inngest Dev Server Command:
              </div>
              <code className="block p-2.5 rounded-lg bg-slate-50 dark:bg-neutral-900 border border-slate-200/80 dark:border-neutral-800 text-[11px] font-mono text-slate-800 dark:text-slate-200 overflow-x-auto select-all">
                npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
              </code>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Rubric Weights */}
      {activeTab === 'rubrics' && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                Rubric Weighting Scheme
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize maximum points awarded per track. Scales the total score ceiling.
              </p>
            </div>
            <div className="font-mono text-xs font-extrabold text-[#1E66F5] tabular-nums shrink-0">
              Total: {totalRubricPoints} pts
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-neutral-800/80 pt-1">
            {settings.rubricWeights.map((rubric, idx) => (
              <div
                key={rubric.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 max-w-md">
                  <div className="text-xs font-semibold text-slate-900 dark:text-foreground">
                    {rubric.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {rubric.description}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-slate-400 font-mono">Max pts:</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={rubric.maxPoints}
                    onChange={(e) => updateRubricWeight(idx, Number(e.target.value))}
                    className="w-16 h-8 px-2 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-right text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Webhooks */}
      {activeTab === 'webhooks' && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-4 shadow-xs">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
              Outgoing Webhook Notifications
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              POST scorecard summaries to Discord, Slack, or an external webhook runner when batch evaluations finish.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Webhook Endpoint URL
              </label>
              <input
                value={settings.webhookUrl}
                onChange={(e) => setSettings({ ...settings, webhookUrl: e.target.value })}
                placeholder="https://discord.com/api/webhooks/... or https://hooks.slack.com/..."
                className="w-full h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
              />
            </div>

            <label className="flex items-center gap-2 pt-1 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                id="notifyToggle"
                checked={settings.notifyOnCompletion}
                onChange={(e) =>
                  setSettings({ ...settings, notifyOnCompletion: e.target.checked })
                }
                className="rounded border-slate-300 text-[#1E66F5] focus:ring-[#1E66F5]"
              />
              <span>Send webhook payload immediately when a batch job finishes</span>
            </label>
          </div>
        </div>
      )}

      {/* Tab 4: Data & Reset */}
      {activeTab === 'data' && (
        <div className="space-y-4">
          {/* Data Export Card */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-3.5 shadow-xs">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                Data Export &amp; Backup
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download all evaluated submissions, verified source line citations, and rubric scores in standard JSON format.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportData}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer shadow-xs"
            >
              <Download className="size-3.5" />
              <span>Export evaluations.json</span>
            </button>
          </div>

          {/* Danger Zone */}
          <div className="rounded-2xl border border-rose-200/80 dark:border-rose-950/50 bg-rose-50/20 dark:bg-rose-950/10 p-5 space-y-3.5 shadow-xs">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-rose-700 dark:text-rose-400">
                Danger Zone: Reset Database
              </h2>
              <p className="text-xs text-rose-600/80 dark:text-rose-400/70">
                Permanently clear all stored repository evaluations and active batch queue items.
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetDatabase}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Trash2 className="size-3.5" />
              <span>Reset evaluations &amp; queue</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
