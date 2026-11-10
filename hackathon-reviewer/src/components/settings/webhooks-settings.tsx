'use client';

import React, { useState } from 'react';
import {
  Webhook,
  Send,
  Code2,
  ChevronDown,
  ChevronUp,
  Globe,
  BellRing,
} from 'lucide-react';

export interface WebhooksSettingsProps {
  webhookUrl: string;
  onWebhookUrlChange: (url: string) => void;
  notifyOnCompletion: boolean;
  onNotifyToggleChange: (enabled: boolean) => void;
}

export function WebhooksSettings({
  webhookUrl,
  onWebhookUrlChange,
  notifyOnCompletion,
  onNotifyToggleChange,
}: WebhooksSettingsProps) {
  const [showPayloadPreview, setShowPayloadPreview] = useState(false);

  const samplePayload = {
    event: 'evaluation.completed',
    timestamp: new Date().toISOString(),
    repository: {
      owner: 'acme-corp',
      repo: 'hackathon-ai-agent',
      branch: 'main',
    },
    evaluation: {
      id: 'eval_kiro_99a82',
      totalScore: 94,
      verdict: 'EXCEPTIONAL',
      tracks: [
        { name: 'Authentication & Security', score: 14, maxPoints: 15 },
        { name: 'API Design & Protected Routes', score: 20, maxPoints: 20 },
        { name: 'Core Business Logic', score: 24, maxPoints: 25 },
      ],
      proofCount: 8,
    },
  };

  return (
    <div className="space-y-4 font-sans">
      <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Webhook className="size-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                Outgoing Webhook Notifications
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Post scorecard summaries and AST citation reports to Discord, Slack, or external CI/CD pipelines when batch evaluations finish.
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-1">
          {/* Endpoint URL Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Globe className="size-3 text-slate-400" />
              <span>Webhook Endpoint URL</span>
            </label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => onWebhookUrlChange(e.target.value)}
              placeholder="https://discord.com/api/webhooks/... or https://hooks.slack.com/services/..."
              className="w-full h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5] transition-colors"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Accepts any standard HTTP/HTTPS endpoint responding to JSON POST requests.
            </p>
          </div>

          {/* Interactive Toggle Switch */}
          <div className="pt-2 border-t border-slate-100 dark:border-border/50">
            <div className="flex items-start justify-between gap-4 py-2">
              <div className="space-y-0.5">
                <div className="text-xs font-medium text-slate-900 dark:text-foreground flex items-center gap-1.5">
                  <BellRing className="size-3.5 text-slate-400" />
                  <span>Instant Batch Notification</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Automatically dispatch evaluation JSON summaries as soon as a single repo or batch queue finishes scoring.
                </p>
              </div>

              {/* Styled iOS / Emil Toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={notifyOnCompletion}
                onClick={() => onNotifyToggleChange(!notifyOnCompletion)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5] ${
                  notifyOnCompletion ? 'bg-[#1E66F5]' : 'bg-slate-200 dark:bg-neutral-800'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block size-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    notifyOnCompletion ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Collapsible Sample Payload Preview */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowPayloadPreview(!showPayloadPreview)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium transition-colors"
            >
              <Code2 className="size-3.5" />
              <span>{showPayloadPreview ? 'Hide sample webhook payload' : 'Inspect sample webhook payload'}</span>
              {showPayloadPreview ? (
                <ChevronUp className="size-3" />
              ) : (
                <ChevronDown className="size-3" />
              )}
            </button>

            {showPayloadPreview && (
              <pre className="mt-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-neutral-900 border border-slate-200/80 dark:border-neutral-800 text-[11px] font-mono text-slate-800 dark:text-slate-200 overflow-x-auto leading-relaxed">
                {JSON.stringify(samplePayload, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

