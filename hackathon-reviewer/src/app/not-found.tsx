import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto py-20 text-center space-y-4">
      <div className="rounded-xl border border-border/80 bg-card p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
        <div className="text-3xl font-bold font-mono text-foreground">404</div>
        <h2 className="text-sm font-semibold text-foreground">Scorecard or Page Not Found</h2>
        <p className="text-xs text-muted-foreground">
          The requested hackathon project could not be located in the in-memory database.
        </p>
        <div className="pt-3">
          <Link href="/">
            <Button size="sm" className="h-8 px-3.5 text-xs font-medium gap-1.5 enabled:active:scale-[0.96] transition-transform duration-150">
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Leaderboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
