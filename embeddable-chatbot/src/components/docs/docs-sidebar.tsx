import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Zap,
  HardDrive,
  Code2,
  Terminal,
  Shield,
  Layers,
  Sparkles,
  ExternalLink,
  BookOpen,
  Search,
  X,
} from 'lucide-react';
import { DOC_CATEGORIES, DocCategory, DocItem } from './docs-data';

interface DocsSidebarProps {
  activeDocId: string;
  onSelectDoc: (id: string) => void;
  className?: string;
}

export function DocsSidebar({ activeDocId, onSelectDoc, className = '' }: DocsSidebarProps) {
  const [filterText, setFilterText] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (categoryId: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case 'getting-started':
        return <Zap className="w-3.5 h-3.5 text-[#d95a2b]" />;
      case 'vfs-engine':
        return <HardDrive className="w-3.5 h-3.5 text-neutral-500" />;
      case 'integrations':
        return <Code2 className="w-3.5 h-3.5 text-blue-500" />;
      case 'api-reference':
        return <Terminal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'security':
        return <Shield className="w-3.5 h-3.5 text-amber-500" />;
      case 'sdks':
        return <Layers className="w-3.5 h-3.5 text-purple-500" />;
      default:
        return <BookOpen className="w-3.5 h-3.5 text-neutral-400" />;
    }
  };

  return (
    <aside
      className={`w-64 shrink-0 flex flex-col justify-between py-5 pr-4 border-r border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-neutral-950 font-sans ${className}`}
    >
      <div className="space-y-4">
        {/* Quick filter within sidebar */}
        <div className="relative px-2">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter documentation..."
            className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-neutral-100/70 dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#d95a2b]/30"
          />
          {filterText && (
            <button
              onClick={() => setFilterText('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Categories and tree items */}
        <nav className="space-y-5 px-1 overflow-y-auto max-h-[calc(100vh-14rem)] pr-1">
          {DOC_CATEGORIES.map((cat) => {
            const isCollapsed = Boolean(collapsedCategories[cat.id]);
            const matchingItems = cat.items.filter(
              (item) =>
                !filterText ||
                item.title.toLowerCase().includes(filterText.toLowerCase()) ||
                item.description.toLowerCase().includes(filterText.toLowerCase())
            );

            if (filterText && matchingItems.length === 0) return null;

            return (
              <div key={cat.id} className="space-y-1">
                {/* Category Header (collapsible) */}
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 select-none group transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    {getCategoryIcon(cat.id)}
                    <span>{cat.title}</span>
                  </span>
                  <ChevronDown
                    className={`w-3 h-3 text-neutral-400 transition-transform duration-150 ${
                      isCollapsed ? '-rotate-90' : 'rotate-0'
                    }`}
                  />
                </button>

                {/* Sub-items */}
                {!isCollapsed && (
                  <div className="space-y-0.5 ml-2 pl-2 border-l border-neutral-200/70 dark:border-neutral-800">
                    {matchingItems.map((item) => {
                      const isActive = activeDocId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectDoc(item.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-left transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#d95a2b]/10 dark:bg-[#d95a2b]/20 text-[#d95a2b] dark:text-[#f48a60] font-medium shadow-2xs'
                              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100/70 dark:hover:bg-neutral-900/60'
                          }`}
                        >
                          <span className="truncate">{item.title}</span>
                          {item.badge && (
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.2 rounded shrink-0 ml-1.5 ${
                                isActive
                                  ? 'bg-[#d95a2b] text-white font-semibold'
                                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: System Status */}
      <div className="pt-4 border-t border-neutral-200/60 dark:border-neutral-800/80 px-2 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-900/60 p-2 rounded-xl border border-neutral-200/60 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium text-neutral-700 dark:text-neutral-300">VFS RAM Engine</span>
          </div>
          <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
            100% SLA
          </span>
        </div>
      </div>
    </aside>
  );
}
