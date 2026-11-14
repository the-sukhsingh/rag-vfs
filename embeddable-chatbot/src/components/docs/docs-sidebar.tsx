import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  Zap,
  HardDrive,
  Code2,
  Terminal,
  Shield,
  Layers,
  BookOpen,
  Search,
  X,
} from 'lucide-react';
import { DOC_CATEGORIES } from './docs-data';

interface DocsSidebarProps {
  activeDocId: string;
  onSelectDoc: (id: string) => void;
  className?: string;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  'getting-started': Zap,
  'vfs-engine': HardDrive,
  integrations: Code2,
  'api-reference': Terminal,
  security: Shield,
  sdks: Layers,
};

export function DocsSidebar({ activeDocId, onSelectDoc, className = '' }: DocsSidebarProps) {
  const reduceMotion = useReducedMotion();
  const [filterText, setFilterText] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (categoryId: string) => {
    setCollapsedCategories((prev) => ({ ...prev, [categoryId]: !prev[categoryId] }));
  };

  const q = filterText.trim().toLowerCase();

  return (
    <aside className={`w-60 shrink-0 flex flex-col py-6 pr-2 font-sans ${className}`}>
      {/* Filter */}
      <div className="relative mb-5">
        <Search
          className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.75}
        />
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Filter pages"
          aria-label="Filter pages"
          className="w-full h-8 pl-8 pr-8 rounded-full text-[13px] bg-neutral-100/80 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 focus:outline-none focus:bg-white dark:focus:bg-neutral-950 focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-100 transition-colors"
        />
        {filterText && (
          <button
            onClick={() => setFilterText('')}
            aria-label="Clear filter"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 inline-flex items-center justify-center rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto -mr-2 pr-2 space-y-5" aria-label="Documentation">
        {DOC_CATEGORIES.map((cat) => {
          const isCollapsed = Boolean(collapsedCategories[cat.id]) && !q;
          const items = cat.items.filter(
            (item) =>
              !q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
          );
          if (q && items.length === 0) return null;
          const Icon = CATEGORY_ICONS[cat.id] ?? BookOpen;

          return (
            <div key={cat.id}>
              <button
                type="button"
                onClick={() => toggleCategory(cat.id)}
                aria-expanded={!isCollapsed}
                className="w-full h-7 flex items-center justify-between px-2 rounded-lg text-[13px] font-medium text-neutral-900 dark:text-neutral-100 select-none cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5 text-neutral-400" strokeWidth={1.75} />
                  <span>{cat.title}</span>
                </span>
                <ChevronDown
                  className={`w-3 h-3 text-neutral-300 dark:text-neutral-600 transition-transform duration-150 ease-out ${
                    isCollapsed ? '-rotate-90' : ''
                  }`}
                />
              </button>

              {!isCollapsed && (
                <ul className="mt-1 ml-[15px] pl-2.5 border-l border-neutral-100 dark:border-neutral-900 space-y-px">
                  {items.map((item) => {
                    const isActive = activeDocId === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onSelectDoc(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`relative w-full h-8 flex items-center justify-between gap-2 px-2.5 rounded-lg text-[13px] text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                            isActive
                              ? 'text-neutral-900 dark:text-neutral-50 font-medium'
                              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="docs-sidebar-active"
                              className="absolute inset-0 rounded-lg bg-neutral-100 dark:bg-neutral-900"
                              transition={
                                reduceMotion
                                  ? { duration: 0 }
                                  : { type: 'spring', mass: 1, stiffness: 420, damping: 32 }
                              }
                            />
                          )}
                          <span className="relative truncate">{item.title}</span>
                          {item.badge && (
                            <span className="relative shrink-0 text-[11px] text-neutral-400 dark:text-neutral-500">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
