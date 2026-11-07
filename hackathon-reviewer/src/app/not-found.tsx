import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto py-24 text-center space-y-4">
      <div className="rounded-xl border border-border bg-card p-8 shadow-none space-y-3">
        <div className="text-4xl font-normal font-serif text-foreground">404</div>
        <h2 className="font-serif text-lg font-normal text-foreground">Scorecard or Page Not Found</h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          The requested hackathon project could not be located in the in-memory database.
        </p>
        <div className="pt-3">
          <Link href="/">
            <Button
              size="sm"
              className="h-9 px-4 text-xs font-medium gap-2 active:scale-[0.98] transition-all shadow-none rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Leaderboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
