import * as React from 'react';
import { Search, ArrowRight, FileText, Terminal, Shield, Zap, Hash } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DOC_CATEGORIES, DocItem } from './docs-data';

interface DocsSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectDoc: (id: string) => void;
}

export function DocsSearchModal({ open, onOpenChange, onSelectDoc }: DocsSearchModalProps) {
  const [query, setQuery] = React.useState('');
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  // Flatten all items for search
  const allItems: DocItem[] = React.useMemo(() => {
    return DOC_CATEGORIES.flatMap((c) => c.items);
  }, []);

  const filteredItems = React.useMemo(() => {
    if (!query.trim()) return allItems.slice(0, 8);
    const q = query.toLowerCase();
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
    );
  }, [allItems, query]);

  // Reset index when query changes
  React.useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Keyboard navigation within modal
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex].id);
      }
    }
  };

  const handleSelect = (id: string) => {
    onSelectDoc(id);
    onOpenChange(false);
    setQuery('');
  };

  const getItemIcon = (category: string) => {
    switch (category) {
      case 'getting-started':
        return <Zap className="w-4 h-4 text-[#d95a2b]" />;
      case 'vfs-engine':
        return <Hash className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />;
      case 'api-reference':
        return <Terminal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'security':
        return <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      default:
        return <FileText className="w-4 h-4 text-neutral-400" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 shadow-2xl rounded-2xl gap-0">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-neutral-200/80 dark:border-neutral-800 gap-3">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search documentation, guides, and API endpoints..."
            className="w-full text-xs sm:text-sm bg-transparent outline-none placeholder:text-neutral-400 text-neutral-900 dark:text-neutral-100"
            autoFocus
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-neutral-400 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-neutral-400">
              No matching documentation results found for "{query}".
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-2xs'
                      : 'hover:bg-neutral-50 dark:hover:bg-neutral-900/50 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 shrink-0">
                      {getItemIcon(item.category)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-neutral-200/60 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                      isSelected ? 'opacity-100 text-[#d95a2b]' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Bottom Helper Bar */}
        <div className="px-4 py-2 border-t border-neutral-100 dark:border-neutral-900 bg-neutral-50/70 dark:bg-neutral-900/40 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1 py-0.5 bg-neutral-200 dark:bg-neutral-800 rounded text-[10px]">↑</kbd>
              <kbd className="ml-1 px-1 py-0.5 bg-neutral-200 dark:bg-neutral-800 rounded text-[10px]">↓</kbd> to navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-neutral-200 dark:bg-neutral-800 rounded text-[10px]">↵</kbd> to select
            </span>
          </div>
          <div>Docket Docs Search</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
