'use client';

import * as React from 'react';
import { Moon, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const [glowActive, setGlowActive] = React.useState(true);

  const toggleGlow = () => {
    setGlowActive(!glowActive);
    const glowEl = document.querySelector('.resend-glow-blue');
    if (glowEl) {
      if (glowActive) {
        glowEl.classList.add('opacity-0');
      } else {
        glowEl.classList.remove('opacity-0');
      }
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleGlow}
      className="h-8 w-8 rounded-lg text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05] transition-all"
      title={glowActive ? "Resend Pure Dark (Atmospheric glow on)" : "Atmospheric glow off"}
      aria-label="Toggle atmospheric glow"
    >
      <Moon className="h-3.5 w-3.5" />
    </Button>
  );
}
