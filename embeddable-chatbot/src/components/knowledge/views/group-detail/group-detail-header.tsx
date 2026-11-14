import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { GroupItem } from '../../knowledge-data';
import { GroupTab } from '../group-detail-view';

export interface GroupDetailHeaderProps {
  activeGroup: GroupItem;
  currentTab: 'docs' | 'keys' | 'analytics' | 'chats' | 'settings';
  onSelectGroupTab: (tab: GroupTab) => void;
  onBackToDashboard: () => void;
}

const TABS = [
  { id: 'docs', label: 'Docs' },
  { id: 'keys', label: 'Keys' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'chats', label: 'Chats' },
  { id: 'settings', label: 'Settings' },
] as const;

export function GroupDetailHeader({
  activeGroup,
  currentTab,
  onSelectGroupTab,
  onBackToDashboard,
}: GroupDetailHeaderProps) {
  return (
    <div className="flex flex-col gap-4 pb-6 border-b border-neutral-100">
      {/* Top row: Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-neutral-400">
        <button
          onClick={onBackToDashboard}
          className="flex items-center gap-1.5 hover:text-neutral-900 transition-colors font-medium cursor-pointer"
          title="Back to Platform Dashboard"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Knowledge</span>
        </button>
        <span className="text-neutral-300">/</span>
        <span className="font-medium text-neutral-900">{activeGroup.name}</span>
      </div>

      {/* Title, description & Tab Switcher Pills */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              {activeGroup.name}
            </h1>
            <span className="rounded-full bg-neutral-100 border border-neutral-200/60 px-2.5 py-0.5 text-[11px] font-mono text-neutral-600">
              /{activeGroup.slug}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1 max-w-2xl leading-relaxed">
            {activeGroup.description}
          </p>
        </div>

        {/* Tab Switcher Pills - Fixed h-10 container & h-8 buttons with zero layout shift */}
        <div className="h-10 inline-flex items-center gap-1 rounded-full bg-neutral-100/90 p-1 border border-neutral-200/60 shrink-0 self-start">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onSelectGroupTab(t.id)}
              className={`h-8 inline-flex items-center justify-center rounded-full px-4 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                currentTab === t.id
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
