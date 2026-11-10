'use client';

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground rounded-lg"
        aria-label="Toggle theme"
      >
        <span className="w-4 h-4" />
      </Button>
    );
  }

  const isDark = resolvedTheme === 'dark';

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-accent transition-[color,background-color,transform] duration-150 ease-out-emil active:scale-90 group"
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      aria-label="Toggle theme"
    >
      {isDark ? (
        <Sun className="h-3.5 w-3.5 text-zinc-400 hover:text-zinc-100 transition-transform duration-200 ease-out-emil group-active:rotate-45" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-zinc-600 hover:text-zinc-900 transition-transform duration-200 ease-out-emil group-active:-rotate-45" />
      )}
    </Button>
  );
}

