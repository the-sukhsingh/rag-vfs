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
  Cpu,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { AppSettings, DEFAULT_SETTINGS, GROQ_MODELS, RubricWeightConfig } from '@/lib/settings-types';
import AnimatedSwitcher, { SwitcherItem } from '@/components/custom/animated-switcher';
import { motion } from 'motion/react';

type TabKey = 'engine' | 'rubrics' | 'webhooks' | 'data';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('engine');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [githubTokenInput, setGithubTokenInput] = useState('');
  const [groqApiKeyInput, setGroqApiKeyInput] = useState('');
  const [groqModelInput, setGroqModelInput] = useState('llama-3.3-70b-versatile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testingToken, setTestingToken] = useState(false);
  const [testingGroq, setTestingGroq] = useState(false);
  const [groqTestResult, setGroqTestResult] = useState<{
    success: boolean;
    message: string;
    error?: string;
  } | null>(null);
  const [hasServerGroqKey, setHasServerGroqKey] = useState(false);
  const [isEnvGroqKey, setIsEnvGroqKey] = useState(false);
  const [hasServerGithubToken, setHasServerGithubToken] = useState(false);
  const [isEnvGithubToken, setIsEnvGithubToken] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setSettings(data.settings);
          if (data.settings.githubToken) {
            setGithubTokenInput(data.settings.githubToken);
          }
          if (data.settings.groqApiKey) {
            setGroqApiKeyInput(data.settings.groqApiKey);
          }
          if (data.settings.groqModel) {
            setGroqModelInput(data.settings.groqModel);
          }
          if (data.settings.hasGroqApiKey) {
            setHasServerGroqKey(true);
          }
          if (data.settings.isEnvGroqKey) {
            setIsEnvGroqKey(true);
          }
          if (data.settings.hasGithubToken) {
            setHasServerGithubToken(true);
          }
          if (data.settings.isEnvGithubToken) {
            setIsEnvGithubToken(true);
          }
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (updatedValues?: Partial<AppSettings>) => {
    setSaving(true);
    setSavedSuccess(false);

    const payload: Partial<AppSettings> = {
      ...settings,
      ...updatedValues,
      githubToken: githubTokenInput.trim(),
      groqApiKey: groqApiKeyInput.trim(),
      groqModel: groqModelInput,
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
        if (data.settings.groqApiKey || data.settings.hasGroqApiKey) {
          setHasServerGroqKey(true);
        }
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch {
      alert('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestGroq = async () => {
    setTestingGroq(true);
    setGroqTestResult(null);
    try {
      const res = await fetch('/api/groq/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: groqApiKeyInput.trim(),
          model: groqModelInput,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setGroqTestResult({
          success: true,
          message: data.message || `Connected in ${data.latencyMs}ms!`,
        });
      } else {
        setGroqTestResult({
          success: false,
          message: data.error || 'Connection failed to Groq API.',
          error: data.error,
        });
      }
    } catch (err: any) {
      setGroqTestResult({
        success: false,
        message: 'Network error connecting to Groq test endpoint.',
        error: err.message,
      });
    } finally {
      setTestingGroq(false);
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

  const updateRubricField = (
    index: number,
    field: keyof RubricWeightConfig,
    value: string | number
  ) => {
    const list = [...settings.rubricWeights];
    list[index] = { ...list[index], [field]: value };
    setSettings({ ...settings, rubricWeights: list });
  };

  const handleAddRubric = () => {
    const newId = `track_${Date.now().toString(36)}`;
    const newRubric: RubricWeightConfig = {
      id: newId,
      name: `Custom Track ${settings.rubricWeights.length + 1}`,
      maxPoints: 10,
      description: 'Requirements, evaluation criteria, and expected code patterns for this track.',
    };
    setSettings({
      ...settings,
      rubricWeights: [...settings.rubricWeights, newRubric],
    });
  };

  const handleRemoveRubric = (index: number) => {
    if (settings.rubricWeights.length <= 1) {
      alert('You must retain at least one rubric track.');
      return;
    }
    const list = settings.rubricWeights.filter((_, i) => i !== index);
    setSettings({ ...settings, rubricWeights: list });
  };

  const handleResetRubrics = () => {
    if (confirm('Reset rubric tracks back to default Kiroween hackathon criteria?')) {
      setSettings({
        ...settings,
        rubricWeights: DEFAULT_SETTINGS.rubricWeights,
      });
    }
  };

  const handleApplyPreset = (presetName: 'kiroween' | 'standard100' | 'aiAgentic') => {
    if (presetName === 'kiroween') {
      setSettings({ ...settings, rubricWeights: DEFAULT_SETTINGS.rubricWeights });
    } else if (presetName === 'standard100') {
      setSettings({
        ...settings,
        rubricWeights: [
          {
            id: 'auth',
            name: 'Authentication & Security',
            maxPoints: 15,
            description: 'Dual JWT, bcrypt/argon2 hashing, refresh rotation, secure cookies, anti-enumeration',
          },
          {
            id: 'routes',
            name: 'API Design & Protected Routes',
            maxPoints: 20,
            description: 'Route guards, Bearer tokens, RESTful conventions, validation schemas (Zod/Joi)',
          },
          {
            id: 'logic',
            name: 'Core Business & Domain Logic',
            maxPoints: 25,
            description: 'Concurrency control, ACID database transactions, atomicity, state machine consistency',
          },
          {
            id: 'structure',
            name: 'Code Architecture & Quality',
            maxPoints: 15,
            description: 'Clean layered architecture (routes, services, models), strict TypeScript, error wrappers',
          },
          {
            id: 'hygiene',
            name: 'Testing & Repository Hygiene',
            maxPoints: 10,
            description: 'Automated test suite (unit/integration), comprehensive README, CI/CD, lint clean',
          },
          {
            id: 'frontend',
            name: 'Frontend UX & Polish',
            maxPoints: 15,
            description: 'Responsive SPA, client state synchronization, loading & error states, UI accessibility',
          },
        ],
      });
    } else if (presetName === 'aiAgentic') {
      setSettings({
        ...settings,
        rubricWeights: [
          {
            id: 'agent_core',
            name: 'Agent Architecture & Loops',
            maxPoints: 25,
            description: 'Autonomous agent loops, state machine, multi-step tool reasoning, execution graphs',
          },
          {
            id: 'rag_vfs',
            name: 'RAG & Context Management',
            maxPoints: 20,
            description: 'Vector embeddings, chunking strategy, in-memory virtual file systems, citation verification',
          },
          {
            id: 'tool_calling',
            name: 'Function & Tool Calling Quality',
            maxPoints: 20,
            description: 'Structured schema definition, error recovery, hallucination guards, deterministic fallback',
          },
          {
            id: 'code_quality',
            name: 'Production Code & System Design',
            maxPoints: 15,
            description: 'TypeScript strict mode, concurrency handling, background queues, rate limit management',
          },
          {
            id: 'ui_experience',
            name: 'Interactive UI & Generative Surface',
            maxPoints: 20,
            description: 'Real-time streaming, generative UI widgets, inspectable audit logs, responsive design',
          },
        ],
      });
    }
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

  const switcherItems: SwitcherItem<TabKey>[] = [
    { value: 'engine', label: 'AI Engine & GitHub', icon: Cpu },
    { value: 'rubrics', label: `Rubrics (${totalRubricPoints} pts)`, icon: Sliders },
    { value: 'webhooks', label: 'Webhooks', icon: Webhook },
    { value: 'data', label: 'Data & Reset', icon: Database },
  ];

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto pt-32 pb-24 text-center text-xs font-mono text-muted-foreground">
        Loading settings…
      </div>
    );
  }

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground">
          Configure Groq AI evaluation engine, GitHub PAT, virtual file system parameters, and rubric weighting.
        </p>
      </div>

      {/* Animated Switcher from Resumely + Save Changes Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <AnimatedSwitcher<TabKey>
          items={switcherItems}
          value={activeTab}
          onChange={setActiveTab}
        />

        <div className="flex items-center gap-2.5 shrink-0">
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

      {/* Tab Panels: Solid min-height & pure opacity fade to prevent vertical/horizontal layout shift */}
      <div className="min-h-[480px]">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        >
          {/* Tab 1: AI Engine & GitHub */}
          {activeTab === 'engine' && (
            <div className="space-y-4">
              {/* Groq LPU AI Evaluation Engine Card */}
              <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400">
                        <Cpu className="size-4" />
                      </div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                        Groq LPU™ AI Evaluation Engine
                      </h2>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border border-orange-200/60 dark:border-orange-800/50 font-mono">
                        Active LLM Judge
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ultra-low-latency LPU inference parses your cloned code, grades the 6 rubric tracks, and cites verified lines.
                    </p>
                  </div>

                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#1E66F5] hover:underline font-medium shrink-0"
                  >
                    <span>Get free Groq key</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Groq API Key
                      </label>
                      {hasServerGroqKey && (
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1">
                          <CheckCircle2 className="size-3" />
                          {isEnvGroqKey ? 'Configured in .env.local' : 'Saved in Database'}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={groqApiKeyInput}
                        onChange={(e) => setGroqApiKeyInput(e.target.value)}
                        placeholder={hasServerGroqKey ? '•••••••••••••••••••••••• (Key Active)' : 'gsk_xxxxxxxxxxxxxxxxxxxxxxxx'}
                        className="flex-1 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                      />
                      <button
                        type="button"
                        onClick={handleTestGroq}
                        disabled={testingGroq || (!groqApiKeyInput.trim() && !hasServerGroqKey)}
                        className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer shrink-0 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {testingGroq ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Zap className="size-3.5 text-orange-500" />
                        )}
                        <span>Test Groq</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Model Architecture
                    </label>
                    <select
                      value={groqModelInput}
                      onChange={(e) => setGroqModelInput(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                    >
                      {GROQ_MODELS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {groqTestResult && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-mono leading-relaxed flex items-start gap-2 ${groqTestResult.success
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                      }`}
                  >
                    {groqTestResult.success ? (
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                    ) : (
                      <AlertCircle className="size-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div>{groqTestResult.message}</div>
                      {groqTestResult.error && (
                        <div className="mt-1 text-[11px] opacity-80">{groqTestResult.error}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* GitHub Access Token Card */}
              <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                      GitHub API Access Token
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      A Personal Access Token (PAT) raises your rate limit from 60 req/hr to 5,000 req/hr for batch judging.
                    </p>
                  </div>
                  <a
                    href="https://github.com/settings/tokens"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#1E66F5] hover:underline font-medium shrink-0"
                  >
                    <span>Get token at github.com</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Personal Access Token (PAT)
                    </label>
                    {hasServerGithubToken && (
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1">
                        <CheckCircle2 className="size-3" />
                        {isEnvGithubToken ? 'Configured in .env.local' : 'Saved in Database'}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="password"
                      value={githubTokenInput}
                      onChange={(e) => setGithubTokenInput(e.target.value)}
                      placeholder={hasServerGithubToken ? '•••••••••••••••••••••••• (Token Active)' : 'ghp_xxxxxxxxxxxx or github_pat_xxxxxxxxxxxx'}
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
            <div className="space-y-4">
              {/* Header Card with Actions & Presets */}
              <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-blue-500/10 text-[#1E66F5]">
                        <Sliders className="size-4" />
                      </div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                        Hackathon Rubric Criteria &amp; Weighting Scheme
                      </h2>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Fully customize criteria titles, judging descriptions, and point distribution. The Groq AI judge scores submitted repositories against these exact tracks.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 font-mono text-xs font-bold text-[#1E66F5] tabular-nums">
                      Total: {totalRubricPoints} pts
                    </div>

                    <button
                      type="button"
                      onClick={handleAddRubric}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#1E66F5] hover:bg-[#1E66F5]/90 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <Plus className="size-3.5" />
                      <span>Add Track</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetRubrics}
                      title="Reset to default Kiroween tracks"
                      className="inline-flex items-center justify-center size-8 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-600 dark:text-slate-400 transition-colors cursor-pointer shadow-xs"
                    >
                      <RotateCcw className="size-3.5" />
                    </button>
                  </div>
                </div>

                {/* Quick Preset Buttons */}
                <div className="pt-2 border-t border-slate-100 dark:border-border/50 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-400 dark:text-slate-500 text-[11px] font-medium mr-1 flex items-center gap-1">
                    <Sparkles className="size-3 text-amber-500" />
                    <span>Presets:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('kiroween')}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    Kiroween (100 pts)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('standard100')}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    100-Pt Full-Stack
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('aiAgentic')}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    AI &amp; Agentic (100 pts)
                  </button>
                </div>
              </div>

              {/* Rubric Cards List */}
              <div className="space-y-3">
                {settings.rubricWeights.map((rubric, idx) => (
                  <div
                    key={rubric.id || idx}
                    className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-4 space-y-3 shadow-xs hover:border-slate-300 dark:hover:border-neutral-700 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="size-6 rounded-md bg-slate-100 dark:bg-neutral-800 border border-slate-200/80 dark:border-neutral-700 text-slate-600 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                          #{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={rubric.name}
                          onChange={(e) => updateRubricField(idx, 'name', e.target.value)}
                          placeholder="Track Title (e.g. Authentication & Security)"
                          className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-semibold text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                        <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-neutral-900 px-2 py-1 rounded-lg border border-slate-200/80 dark:border-neutral-800">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                            Weight:
                          </span>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={rubric.maxPoints}
                            onChange={(e) =>
                              updateRubricField(idx, 'maxPoints', Math.max(1, Number(e.target.value) || 1))
                            }
                            className="w-14 h-6 px-1.5 rounded border border-slate-200/80 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-mono font-bold text-right text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                          />
                          <span className="text-[11px] text-slate-400 font-mono">pts</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveRubric(idx)}
                          disabled={settings.rubricWeights.length <= 1}
                          title="Delete track"
                          className="inline-flex items-center justify-center size-8 rounded-lg border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-card hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        <span>Evaluation Prompt &amp; Criteria Description</span>
                        <span className="font-mono text-[10px] text-slate-400">
                          ID: {rubric.id}
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={rubric.description}
                        onChange={(e) => updateRubricField(idx, 'description', e.target.value)}
                        placeholder="Describe specific criteria, security standards, key patterns, libraries to look for, or implementation requirements..."
                        className="w-full p-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5] resize-y leading-relaxed"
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
        </motion.div>
      </div>
    </div>
  );
}
