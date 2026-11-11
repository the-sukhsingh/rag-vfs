import React, { useState } from 'react';
import { Filter, Calendar } from 'lucide-react';
import { DocumentItem, GroupItem, ChatHistoryItem } from '../knowledge-data';
import { GlobeView } from '../globe-view';
import { GroupTab } from './group-detail-view';

export interface DashboardOverviewViewProps {
  documents: DocumentItem[];
  groups: GroupItem[];
  chats: ChatHistoryItem[];
  onSelectGroup: (groupId: string, tab?: GroupTab) => void;
}

export function DashboardOverviewView({
  documents,
  groups,
  chats,
  onSelectGroup,
}: DashboardOverviewViewProps) {
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterTimespan, setFilterTimespan] = useState<string>('30d');

  const filteredGroups =
    filterGroup === 'all'
      ? groups
      : groups.filter((g) => g.id === filterGroup);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10">
      {/* Top Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Platform Overview
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Real-time telemetry, document indexes, bot groups, and spend.
          </p>
        </div>

        {/* Filters on top right: Group & Timespan */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-xs text-neutral-600">
            <Filter className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="bg-transparent text-neutral-800 focus:outline-none cursor-pointer"
            >
              <option value="all">All Groups</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-xs text-neutral-600">
            <Calendar className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
            <select
              value={filterTimespan}
              onChange={(e) => setFilterTimespan(e.target.value)}
              className="bg-transparent text-neutral-800 focus:outline-none cursor-pointer"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4 Cards: Analytics and Spend Usage with numbers & sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Queries */}
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Total Queries
            </span>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              165,420
            </div>
          </div>
          {/* Visual sparkline bars */}
          <div className="mt-4 flex items-end gap-1 h-7">
            {[40, 65, 55, 80, 70, 95, 85, 100].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 rounded-sm bg-neutral-300"
              />
            ))}
          </div>
        </div>

        {/* Card 2: Tokens Consumed */}
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Tokens Consumed
            </span>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              20.4M
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-500 font-mono">
            <span>In: 16.8M</span>
            <span>Out: 3.6M</span>
          </div>
        </div>

        {/* Card 3: Total Spend */}
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Total Spend
            </span>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              $142.60
            </div>
          </div>
          <div className="mt-4 flex items-end gap-1 h-7">
            {[30, 45, 60, 50, 75, 65, 90, 85].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 rounded-sm bg-neutral-800"
              />
            ))}
          </div>
        </div>

        {/* Card 4: Knowledge Documents */}
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Vector Documents
            </span>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {documents.length} Files
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-500">
            <span>1,840 Chunks</span>
            <span>100% Ingested</span>
          </div>
        </div>
      </div>

      {/* Global Traffic Origin Indicator (Minimal Globe Vector View) */}
      <GlobeView />

      {/* All Groups Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            All Bot Groups
          </h3>
          <span className="text-xs text-neutral-400">
            {filteredGroups.length} configured
          </span>
        </div>

        <div className="rounded-2xl bg-neutral-50 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 text-neutral-500">
              <tr>
                <th className="py-3 px-4 font-medium">Group Name</th>
                <th className="py-3 px-4 font-medium">Date Created</th>
                <th className="py-3 px-4 font-medium">Documents</th>
                <th className="py-3 px-4 font-medium">API Keys</th>
                <th className="py-3 px-4 font-medium">Tokens Used</th>
                <th className="py-3 px-4 font-medium">Total Spend</th>
                <th className="py-3 px-4 text-right font-medium">Quick Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {filteredGroups.map((group) => (
                <tr
                  key={group.id}
                  onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                  className="cursor-pointer hover:bg-neutral-100/60 transition-colors duration-100"
                >
                  <td className="py-3 px-4 font-medium text-neutral-900">
                    {group.name}
                  </td>
                  <td className="py-3 px-4 text-neutral-500">{group.createdAt}</td>
                  <td className="py-3 px-4 font-mono">{group.documentCount}</td>
                  <td className="py-3 px-4 font-mono">{group.apiKeyCount}</td>
                  <td className="py-3 px-4 font-mono">{group.tokensFormatted}</td>
                  <td className="py-3 px-4 font-mono font-medium">{group.spendFormatted}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="rounded-full bg-neutral-200/80 px-2.5 py-1 text-[11px] font-medium text-neutral-800 hover:bg-neutral-300 transition-colors duration-100">
                      View Group
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Chats Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Recent Conversations
          </h3>
          <span className="text-xs text-neutral-400">
            Last {chats.length} sessions
          </span>
        </div>

        <div className="rounded-2xl bg-neutral-50 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 text-neutral-500">
              <tr>
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Date</th>
                <th className="py-3 px-4 font-medium">Type</th>
                <th className="py-3 px-4 font-medium">Duration</th>
                <th className="py-3 px-4 font-medium">Tokens</th>
                <th className="py-3 px-4 font-medium">Spend</th>
                <th className="py-3 px-4 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {chats.map((chat) => (
                <tr key={chat.id} className="hover:bg-neutral-100/50 transition-colors duration-100">
                  <td className="py-3 px-4 font-medium text-neutral-900">{chat.name}</td>
                  <td className="py-3 px-4 text-neutral-500">{chat.date}</td>
                  <td className="py-3 px-4 font-mono text-neutral-500">{chat.type}</td>
                  <td className="py-3 px-4 font-mono">{chat.duration}</td>
                  <td className="py-3 px-4 font-mono">{chat.tokens}</td>
                  <td className="py-3 px-4 font-mono font-medium">{chat.spend}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="rounded-full bg-neutral-200/60 px-2.5 py-0.5 text-[10px] font-mono text-neutral-700">
                      {chat.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

