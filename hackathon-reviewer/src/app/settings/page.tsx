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
  ShieldCheck,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { AppSettings, DEFAULT_SETTINGS } from '@/lib/settings-types';

export default function SettingsPage() {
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
      <div className="max-w-4xl mx-auto py-20 text-center text-xs font-mono text-muted-foreground">
        Loading settings…
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1.5">
          <Link href="/leaderboard">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs font-mono text-muted-foreground hover:text-foreground gap-1.5 mb-2 -ml-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Leaderboard
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground leading-tight [text-wrap:balance]">
            Settings &amp; Engine Configuration
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-prose [text-wrap:pretty]">
            Manage your GitHub Personal Access Token, virtual file system parameters, rubric weighting, and notification webhooks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="text-xs text-[#4cc38a] flex items-center gap-1 font-mono">
              <Check className="w-3.5 h-3.5" /> Saved
            </span>
          )}
          <Button
            onClick={() => handleSave()}
            disabled={saving}
            size="sm"
            className="h-8 px-4 text-xs font-normal shadow-none"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Save changes'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="engine" className="space-y-6">
        <TabsList className="bg-secondary/40 p-1 rounded-md border border-border">
          <TabsTrigger value="engine" className="text-xs px-3 py-1 gap-1.5">
            <Key className="w-3.5 h-3.5" />
            GitHub &amp; Engine
          </TabsTrigger>
          <TabsTrigger value="rubrics" className="text-xs px-3 py-1 gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            Rubric Weights ({totalRubricPoints} pts)
          </TabsTrigger>
          <TabsTrigger value="webhooks" className="text-xs px-3 py-1 gap-1.5">
            <Webhook className="w-3.5 h-3.5" />
            Webhooks
          </TabsTrigger>
          <TabsTrigger value="data" className="text-xs px-3 py-1 gap-1.5">
            <Database className="w-3.5 h-3.5" />
            Data &amp; Reset
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Engine & GitHub PAT */}
        <TabsContent value="engine" className="space-y-6">
          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3.5">
              <CardTitle className="text-sm font-medium text-foreground">
                GitHub API Access Token
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                A GitHub Personal Access Token (PAT) raises your API rate limit from 60 requests/hr (anonymous) to 5,000 requests/hr, allowing rapid batch repository judging.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground font-mono">
                  Personal Access Token (classic or fine-grained)
                </label>
                <div className="flex gap-2">
                  <Input
                    type="password"
                    value={githubTokenInput}
                    onChange={(e) => setGithubTokenInput(e.target.value)}
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    className="h-8 text-xs font-mono bg-background"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleTestGitHub}
                    disabled={testingToken}
                    className="h-8 px-3 text-xs gap-1 border-border shrink-0"
                  >
                    {testingToken ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Test Connection
                  </Button>
                </div>
              </div>

              {testResult && (
                <div className="p-3 rounded-md bg-secondary/60 border border-border text-xs font-mono text-foreground leading-relaxed">
                  {testResult}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3.5">
              <CardTitle className="text-sm font-medium text-foreground">
                In-Memory Virtual File System (VFS) Parameters
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Configure traversal limits and memory allocation for cloned repositories.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">
                    Max Files Cloned to VFS per Repository
                  </label>
                  <Input
                    type="number"
                    min={10}
                    max={200}
                    value={settings.maxFilesToMount}
                    onChange={(e) =>
                      setSettings({ ...settings, maxFilesToMount: Number(e.target.value) })
                    }
                    className="h-8 text-xs font-mono bg-background"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Default: 60 files. Focuses on critical source files, configurations, and packages.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">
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
                    className="h-8 w-full bg-background border border-border rounded-md px-2 text-xs text-foreground"
                  >
                    <option value="strict">Strict (Require exact AST line citation proof)</option>
                    <option value="standard">Standard (AST citation + semantic vector score)</option>
                    <option value="lenient">Lenient (Permissive proof threshold)</option>
                  </select>
                  <p className="text-[11px] text-muted-foreground">
                    Controls whether full points require verified line citations.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" />
                    Inngest Workflow Engine
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground mt-0.5">
                    Durable serverless orchestration for repository evaluation, AST traversal, and webhook dispatching.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#4cc38a]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]"></span>
                  Active (3 Functions)
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-xs">
              <div className="space-y-1.5 font-mono text-[11px] divide-y divide-border/50">
                <div className="flex items-center justify-between py-1.5">
                  <div className="space-y-0.5">
                    <span className="font-medium text-foreground">evaluate-repository</span>
                    <p className="text-muted-foreground font-sans text-[11px]">Step-based VFS mounting, vector indexing &amp; scoring</p>
                  </div>
                  <span className="text-muted-foreground">Concurrency: 1 · Retries: 2</span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <div className="space-y-0.5">
                    <span className="font-medium text-foreground">batch-evaluate-repositories</span>
                    <p className="text-muted-foreground font-sans text-[11px]">Fanned-out batch evaluation queue manager</p>
                  </div>
                  <span className="text-muted-foreground">Fan-out event dispatch</span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <div className="space-y-0.5">
                    <span className="font-medium text-foreground">dispatch-evaluation-webhook</span>
                    <p className="text-muted-foreground font-sans text-[11px]">External Slack/Discord notification sender</p>
                  </div>
                  <span className="text-muted-foreground">Retries: 3</span>
                </div>
              </div>

              <div className="p-3 rounded-md bg-secondary/40 border border-border space-y-1.5">
                <div className="text-[11px] font-mono text-foreground font-medium">Local Inngest Dev Server Command:</div>
                <code className="block p-2 rounded bg-background border border-border text-[11px] font-mono text-foreground select-all">
                  npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
                </code>
                <p className="text-[10px] text-muted-foreground">
                  Starts the Inngest local dashboard on port 8288 for visual step inspection, event triggers, and function replays.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Rubrics Customizer */}
        <TabsContent value="rubrics" className="space-y-6">
          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-medium text-foreground">
                    Rubric Weighting Scheme
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground mt-0.5">
                    Customize the maximum points awarded per category. Total points scale the final score denominator.
                  </CardDescription>
                </div>
                <div className="font-mono text-sm font-medium text-foreground tabular-nums">
                  Total: {totalRubricPoints} pts
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="divide-y divide-border/60">
                {settings.rubricWeights.map((rubric, idx) => (
                  <div key={rubric.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5 max-w-md">
                      <div className="text-xs font-medium text-foreground">{rubric.name}</div>
                      <div className="text-[11px] text-muted-foreground">{rubric.description}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label className="text-xs text-muted-foreground font-mono">Max pts:</label>
                      <Input
                        type="number"
                        min={1}
                        max={50}
                        value={rubric.maxPoints}
                        onChange={(e) => updateRubricWeight(idx, Number(e.target.value))}
                        className="w-16 h-8 text-xs font-mono text-right bg-background"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Webhooks */}
        <TabsContent value="webhooks" className="space-y-6">
          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3.5">
              <CardTitle className="text-sm font-medium text-foreground">
                Outgoing Webhook Notification
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                POST scorecard summaries to Discord, Slack, or an external webhook runner when batch repository evaluations finish.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground font-mono">
                  Webhook Endpoint URL
                </label>
                <Input
                  value={settings.webhookUrl}
                  onChange={(e) => setSettings({ ...settings, webhookUrl: e.target.value })}
                  placeholder="https://discord.com/api/webhooks/... or https://hooks.slack.com/..."
                  className="h-8 text-xs font-mono bg-background"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="notifyToggle"
                  checked={settings.notifyOnCompletion}
                  onChange={(e) =>
                    setSettings({ ...settings, notifyOnCompletion: e.target.checked })
                  }
                  className="rounded border-border"
                />
                <label htmlFor="notifyToggle" className="text-xs text-foreground cursor-pointer">
                  Send webhook payload immediately when a batch job finishes
                </label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: Data & Reset */}
        <TabsContent value="data" className="space-y-6">
          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3.5">
              <CardTitle className="text-sm font-medium text-foreground">
                Data Export &amp; Backup
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Download all evaluated submissions, verified source line citations, and rubric scores in standard JSON format.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportData}
                className="h-8 px-3 text-xs gap-1.5 border-border"
              >
                <Download className="w-3.5 h-3.5" />
                Export evaluations.json
              </Button>
            </CardContent>
          </Card>

          <Card className="border-destructive/30 bg-destructive/5 shadow-none">
            <CardHeader className="pb-3.5">
              <CardTitle className="text-sm font-medium text-destructive">
                Danger Zone: Reset Database
              </CardTitle>
              <CardDescription className="text-xs text-destructive/80">
                Permanently clear all stored repository evaluations and active batch queue items.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button
                variant="destructive"
                size="sm"
                onClick={handleResetDatabase}
                className="h-8 px-3 text-xs gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset evaluations &amp; queue
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
