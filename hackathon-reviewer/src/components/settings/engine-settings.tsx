'use client';

import React, { useState } from 'react';
import {
  Cpu,
  Zap,
  Key,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  Copy,
  Check,
  Terminal,
  Shield,
  Layers,
} from 'lucide-react';
import { GROQ_MODELS } from '@/lib/settings-types';

export interface EngineSettingsProps {
  groqApiKeyInput: string;
  setGroqApiKeyInput: (val: string) => void;
  groqModelInput: string;
  setGroqModelInput: (val: string) => void;
  hasServerGroqKey: boolean;
  isEnvGroqKey: boolean;
  testingGroq: boolean;
  groqTestResult: {
    success: boolean;
    message: string;
    error?: string;
  } | null;
  onTestGroq: () => void;

  githubTokenInput: string;
  setGithubTokenInput: (val: string) => void;
  hasServerGithubToken: boolean;
  isEnvGithubToken: boolean;
  testingToken: boolean;
  testResult: string | null;
  onTestGitHub: () => void;

  maxFilesToMount: number;
  onMaxFilesChange: (val: number) => void;
  verificationStrictness: 'strict' | 'standard' | 'lenient';
  onVerificationStrictnessChange: (val: 'strict' | 'standard' | 'lenient') => void;
}

export function EngineSettings({
  groqApiKeyInput,
  setGroqApiKeyInput,
  groqModelInput,
  setGroqModelInput,
  hasServerGroqKey,
  isEnvGroqKey,
  testingGroq,
  groqTestResult,
  onTestGroq,

  githubTokenInput,
  setGithubTokenInput,
  hasServerGithubToken,
  isEnvGithubToken,
  testingToken,
  testResult,
  onTestGitHub,

  maxFilesToMount,
  onMaxFilesChange,
  verificationStrictness,
  onVerificationStrictnessChange,
}: EngineSettingsProps) {
  const [showGroqKey, setShowGroqKey] = useState(false);
  const [showGithubToken, setShowGithubToken] = useState(false);
  const [copiedInngest, setCopiedInngest] = useState(false);

  const inngestCommand = 'npx inngest-cli@latest dev -u http://localhost:3000/api/inngest';

  const handleCopyInngest = async () => {
    try {
      await navigator.clipboard.writeText(inngestCommand);
      setCopiedInngest(true);
      setTimeout(() => setCopiedInngest(false), 2000);
    } catch {
      // Fallback if clipboard API restricted
    }
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Groq LPU AI Evaluation Engine Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="size-8 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                <Cpu className="size-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                Groq LPU™ AI Evaluation Engine
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border border-orange-200/60 dark:border-orange-800/50 font-mono">
                Active LLM Judge
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Ultra-low-latency LPU inference parses your cloned code, grades the rubric criteria, and verifies AST source line citations with deterministic citations.
            </p>
          </div>

          <a
            href="https://console.groq.com/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#1E66F5] hover:text-[#1556E8] dark:hover:text-blue-400 font-medium shrink-0 transition-colors"
          >
            <span>Get free Groq key</span>
            <ExternalLink className="size-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* API Key Input */}
          <div className="sm:col-span-2 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Key className="size-3 text-slate-400" />
                <span>Groq API Key</span>
              </label>
              {hasServerGroqKey && (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1">
                  <CheckCircle2 className="size-3 shrink-0" />
                  {isEnvGroqKey ? 'Configured in .env.local' : 'Saved in Database'}
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type={showGroqKey ? 'text' : 'password'}
                  value={groqApiKeyInput}
                  onChange={(e) => setGroqApiKeyInput(e.target.value)}
                  placeholder={
                    hasServerGroqKey
                      ? '•••••••••••••••••••••••• (Key Active)'
                      : 'gsk_xxxxxxxxxxxxxxxxxxxxxxxx'
                  }
                  className="w-full h-8 pl-3 pr-8 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowGroqKey(!showGroqKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  title={showGroqKey ? 'Hide API key' : 'Show API key'}
                >
                  {showGroqKey ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>

              <button
                type="button"
                onClick={onTestGroq}
                disabled={testingGroq || (!groqApiKeyInput.trim() && !hasServerGroqKey)}
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 active:scale-[0.97] active:translate-y-px text-slate-700 dark:text-slate-300 text-xs font-medium transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer shrink-0 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {testingGroq ? (
                  <Loader2 className="size-3.5 animate-spin text-orange-500" />
                ) : (
                  <Zap className="size-3.5 text-orange-500" />
                )}
                <span>Test Groq</span>
              </button>
            </div>
          </div>

          {/* Model Architecture Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Layers className="size-3 text-slate-400" />
              <span>Model Architecture</span>
            </label>
            <select
              value={groqModelInput}
              onChange={(e) => setGroqModelInput(e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5] transition-colors"
            >
              {GROQ_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Groq Test Result Feedback */}
        {groqTestResult && (
          <div
            className={`p-3 rounded-xl border text-xs font-mono leading-relaxed flex items-start gap-2.5 transition-all ${
              groqTestResult.success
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
              <div className="font-semibold">{groqTestResult.message}</div>
              {groqTestResult.error && (
                <div className="mt-1 text-[11px] opacity-80">{groqTestResult.error}</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* GitHub Access Token Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-lg bg-blue-500/10 text-[#1E66F5] flex items-center justify-center shrink-0">
                <Shield className="size-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                GitHub API Access Token
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              A Personal Access Token (PAT) raises your rate limit from 60 req/hr to 5,000 req/hr for deep AST parsing and batch repository evaluation.
            </p>
          </div>

          <a
            href="https://github.com/settings/tokens"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#1E66F5] hover:text-[#1556E8] dark:hover:text-blue-400 font-medium shrink-0 transition-colors"
          >
            <span>Generate token on GitHub</span>
            <ExternalLink className="size-3" />
          </a>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Key className="size-3 text-slate-400" />
              <span>Personal Access Token (PAT)</span>
            </label>
            {hasServerGithubToken && (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1">
                <CheckCircle2 className="size-3 shrink-0" />
                {isEnvGithubToken ? 'Configured in .env.local' : 'Saved in Database'}
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type={showGithubToken ? 'text' : 'password'}
                value={githubTokenInput}
                onChange={(e) => setGithubTokenInput(e.target.value)}
                placeholder={
                  hasServerGithubToken
                    ? '•••••••••••••••••••••••• (Token Active)'
                    : 'ghp_xxxxxxxxxxxx or github_pat_xxxxxxxxxxxx'
                }
                className="w-full h-8 pl-3 pr-8 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowGithubToken(!showGithubToken)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title={showGithubToken ? 'Hide token' : 'Show token'}
              >
                {showGithubToken ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>

            <button
              type="button"
              onClick={onTestGitHub}
              disabled={testingToken}
              className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 active:scale-[0.97] active:translate-y-px text-slate-700 dark:text-slate-300 text-xs font-medium transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer shrink-0 shadow-xs disabled:opacity-50"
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

      {/* In-Memory Virtual File System (VFS) Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Layers className="size-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
              In-Memory Virtual File System (VFS)
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Configure ephemeral in-memory memory allocation and AST citation strictness for scanned codebases.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Max Files Cloned to VFS
            </label>
            <input
              type="number"
              min={10}
              max={200}
              value={maxFilesToMount}
              onChange={(e) => onMaxFilesChange(Number(e.target.value))}
              className="w-full h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5] transition-colors"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Default: 60 files. Focuses on critical domain routes, services, schemas, and configurations.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Verification Strictness
            </label>
            <select
              value={verificationStrictness}
              onChange={(e) => onVerificationStrictnessChange(e.target.value as any)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5] transition-colors"
            >
              <option value="strict">Strict (Require exact AST line citation proof)</option>
              <option value="standard">Standard (AST citation + semantic vector score)</option>
              <option value="lenient">Lenient (Permissive proof threshold)</option>
            </select>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Determines whether full rubric points require line-exact code citations in the proof loupe.
            </p>
          </div>
        </div>
      </div>

      {/* Inngest Workflow Engine Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 sm:p-6 space-y-3.5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
              <Zap className="size-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
              Inngest Workflow Engine
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40 font-medium">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active (3 Functions)
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Durable serverless orchestration for repository cloning, AST traversal, automated scoring, and outbound webhook dispatching.
        </p>

        <div className="pt-2 border-t border-slate-100 dark:border-border/50 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Terminal className="size-3" />
              <span>Local Inngest Dev Server Command</span>
            </span>
            <button
              type="button"
              onClick={handleCopyInngest}
              className="inline-flex items-center gap-1 text-[#1E66F5] hover:text-[#1556E8] dark:hover:text-blue-400 font-medium cursor-pointer transition-colors"
            >
              {copiedInngest ? (
                <>
                  <Check className="size-3 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="size-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <code className="block p-2.5 rounded-lg bg-slate-50 dark:bg-neutral-900 border border-slate-200/80 dark:border-neutral-800 text-[11px] font-mono text-slate-800 dark:text-slate-200 overflow-x-auto select-all">
            {inngestCommand}
          </code>
        </div>
      </div>
    </div>
  );
}

