import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto py-16 text-center space-y-4">
      <Card className="border-zinc-800 p-8 shadow-xl">
        <CardHeader className="p-0 space-y-2">
          <div className="text-4xl font-bold font-mono text-indigo-400">404</div>
          <CardTitle className="text-base text-zinc-100">Scorecard or Page Not Found</CardTitle>
          <CardDescription className="text-xs">
            The requested hackathon project or page could not be located in the in-memory VFS database.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 pt-6">
          <Link href="/">
            <Button variant="primary" size="sm" className="gap-2 text-xs">
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Leaderboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

