'use client';

import { useState, useEffect } from 'react';
import {
  Sliders,
  Webhook,
  Database,
  Check,
  Loader2,
  Cpu,
  Trophy,
} from 'lucide-react';
import { AppSettings, DEFAULT_SETTINGS, RubricWeightConfig } from '@/lib/settings-types';
import AnimatedSwitcher, { SwitcherItem } from '@/components/custom/animated-switcher';
import { ColoredButton } from '@/components/ui/colored-button';
import { motion } from 'motion/react';
import {
  EngineSettings,
  RubricsSettings,
  WebhooksSettings,
  DataSettings,
  HackathonModeSettings,
} from '@/components/settings';

type TabKey = 'engine' | 'hackathon' | 'rubrics' | 'webhooks' | 'data';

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
        error: err?.message,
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
      setTestResult(`Connection failed: ${err?.message || 'Network error'}`);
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
            description:
              'Dual JWT, bcrypt/argon2 hashing, refresh rotation, secure cookies, anti-enumeration',
          },
          {
            id: 'routes',
            name: 'API Design & Protected Routes',
            maxPoints: 20,
            description:
              'Route guards, Bearer tokens, RESTful conventions, validation schemas (Zod/Joi)',
          },
          {
            id: 'logic',
            name: 'Core Business & Domain Logic',
            maxPoints: 25,
            description:
              'Concurrency control, ACID database transactions, atomicity, state machine consistency',
          },
          {
            id: 'structure',
            name: 'Code Architecture & Quality',
            maxPoints: 15,
            description:
              'Clean layered architecture (routes, services, models), strict TypeScript, error wrappers',
          },
          {
            id: 'hygiene',
            name: 'Testing & Repository Hygiene',
            maxPoints: 10,
            description:
              'Automated test suite (unit/integration), comprehensive README, CI/CD, lint clean',
          },
          {
            id: 'frontend',
            name: 'Frontend UX & Polish',
            maxPoints: 15,
            description:
              'Responsive SPA, client state synchronization, loading & error states, UI accessibility',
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
            description:
              'Autonomous agent loops, state machine, multi-step tool reasoning, execution graphs',
          },
          {
            id: 'rag_vfs',
            name: 'RAG & Context Management',
            maxPoints: 20,
            description:
              'Vector embeddings, chunking strategy, in-memory virtual file systems, citation verification',
          },
          {
            id: 'tool_calling',
            name: 'Function & Tool Calling Quality',
            maxPoints: 20,
            description:
              'Structured schema definition, error recovery, hallucination guards, deterministic fallback',
          },
          {
            id: 'code_quality',
            name: 'Production Code & System Design',
            maxPoints: 15,
            description:
              'TypeScript strict mode, concurrency handling, background queues, rate limit management',
          },
          {
            id: 'ui_experience',
            name: 'Interactive UI & Generative Surface',
            maxPoints: 20,
            description:
              'Real-time streaming, generative UI widgets, inspectable audit logs, responsive design',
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
    { value: 'hackathon', label: 'Hackathon mode', icon: Trophy },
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
        <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground leading-relaxed">
          Configure Groq AI evaluation engine, GitHub PAT, virtual file system parameters, and rubric weighting.
        </p>
      </div>

      {/* Switcher & Save Changes Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <AnimatedSwitcher<TabKey>
          items={switcherItems}
          value={activeTab}
          onChange={setActiveTab}
        />

        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
          {savedSuccess && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-mono">
              <Check className="size-3.5" />
              <span>Saved</span>
            </span>
          )}
          <ColoredButton
            type="button"
            color="blue"
            size="sm"
            onClick={() => handleSave()}
            disabled={saving}
            className="gap-1.5 font-semibold text-xs shadow-xs"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : 'Save changes'}
          </ColoredButton>
        </div>
      </div>

      {/* Tab Panels: Solid min-height & subtle opacity fade */}
      <div className="min-h-[480px]">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        >
          {activeTab === 'engine' && (
            <EngineSettings
              groqApiKeyInput={groqApiKeyInput}
              setGroqApiKeyInput={setGroqApiKeyInput}
              groqModelInput={groqModelInput}
              setGroqModelInput={setGroqModelInput}
              hasServerGroqKey={hasServerGroqKey}
              isEnvGroqKey={isEnvGroqKey}
              testingGroq={testingGroq}
              groqTestResult={groqTestResult}
              onTestGroq={handleTestGroq}
              githubTokenInput={githubTokenInput}
              setGithubTokenInput={setGithubTokenInput}
              hasServerGithubToken={hasServerGithubToken}
              isEnvGithubToken={isEnvGithubToken}
              testingToken={testingToken}
              testResult={testResult}
              onTestGitHub={handleTestGitHub}
              maxFilesToMount={settings.maxFilesToMount}
              onMaxFilesChange={(val) =>
                setSettings((prev) => ({ ...prev, maxFilesToMount: val }))
              }
              verificationStrictness={settings.verificationStrictness}
              onVerificationStrictnessChange={(val) =>
                setSettings((prev) => ({ ...prev, verificationStrictness: val }))
              }
            />
          )}

          {activeTab === 'hackathon' && <HackathonModeSettings />}

          {activeTab === 'rubrics' && (
            <RubricsSettings
              rubricWeights={settings.rubricWeights}
              totalRubricPoints={totalRubricPoints}
              onUpdateRubricField={updateRubricField}
              onAddRubric={handleAddRubric}
              onRemoveRubric={handleRemoveRubric}
              onResetRubrics={handleResetRubrics}
              onApplyPreset={handleApplyPreset}
            />
          )}

          {activeTab === 'webhooks' && (
            <WebhooksSettings
              webhookUrl={settings.webhookUrl}
              onWebhookUrlChange={(url) =>
                setSettings((prev) => ({ ...prev, webhookUrl: url }))
              }
              notifyOnCompletion={settings.notifyOnCompletion}
              onNotifyToggleChange={(enabled) =>
                setSettings((prev) => ({ ...prev, notifyOnCompletion: enabled }))
              }
            />
          )}

          {activeTab === 'data' && (
            <DataSettings
              onExportData={handleExportData}
              onResetDatabase={handleResetDatabase}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}
