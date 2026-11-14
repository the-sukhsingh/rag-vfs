import { useState, useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth/auth-context';
import { CreditCard, Plus, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { toast } from 'sonner';

export const Route = createFileRoute('/billing')({
  component: BillingPage,
});

interface Transaction {
  id: string;
  amountUSD: number;
  resultingBalanceUSD: number;
  type: 'deposit' | 'usage' | 'bonus' | 'refund';
  description: string;
  timestamp: number;
}

function BillingPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAuth();
  const currentUserId = user?.id || '';

  const [balanceUSD, setBalanceUSD] = useState<number>(25.0);
  const [customTopUp, setCustomTopUp] = useState<string>('25');

  // Protect route
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast.error('Authentication required', {
        description: 'Please sign in to view billing and manage credits.',
      });
      navigate({ to: '/login' });
    }
  }, [isLoading, isAuthenticated, navigate]);
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'tx_bonus_init',
      amountUSD: 25.0,
      resultingBalanceUSD: 25.0,
      type: 'bonus',
      description: 'Promotional Welcome Credits',
      timestamp: Date.now() - 86400000 * 2,
    },
    {
      id: 'tx_usage_demo_1',
      amountUSD: -0.0024,
      resultingBalanceUSD: 24.9976,
      type: 'usage',
      description: 'Query: "What is your refund policy?"',
      timestamp: Date.now() - 86400000,
    },
    {
      id: 'tx_usage_demo_2',
      amountUSD: -0.0031,
      resultingBalanceUSD: 24.9945,
      type: 'usage',
      description: 'Query: "What are the pricing tiers?"',
      timestamp: Date.now() - 3600000 * 4,
    },
  ]);

  const fetchCredits = async () => {
    if (!currentUserId) return;
    try {
      const res = await fetch(`/api/credits?userId=${encodeURIComponent(currentUserId)}`);
      const data = await res.json();
      if (data.success && typeof data.balanceUSD === 'number') {
        setBalanceUSD(data.balanceUSD);
      }
    } catch {}
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchCredits();
    }
  }, [isAuthenticated, currentUserId]);

  const handleTopUp = async (amount: number) => {
    try {
      const res = await fetch('/api/credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountUSD: amount,
          userId: currentUserId || 'default-user',
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(`Deposited $${amount.toFixed(2)} USD to credit balance.`);
        setBalanceUSD(data.newBalanceUSD);
        setTransactions((prev) => [
          {
            id: `tx_${Date.now()}`,
            amountUSD: amount,
            resultingBalanceUSD: data.newBalanceUSD,
            type: 'deposit',
            description: `Manual Top-up ($${amount.toFixed(2)})`,
            timestamp: Date.now(),
          },
          ...prev,
        ]);
      } else {
        toast.error(data.error || 'Failed to top up balance');
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-mono font-bold text-sm">
            $
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#d95a2b]" />
            <span>Loading billing details...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1.5 pb-4 border-b border-border">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Billing & Credits
        </h1>
        <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
          Queries are micro-metered in USD micro-cents based on input tokens, mounted VFS lines inspected, and output tokens.
        </p>
      </div>

      {/* Balance Card & Top Up */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Balance Display */}
        <Card className="border-0 shadow-none bg-muted/30 p-5 rounded-lg space-y-2">
          <CardContent className="p-0 space-y-1">
            <div className="text-[11px] text-muted-foreground uppercase font-mono">
              Available Credit Balance
            </div>
            <div className="text-3xl font-bold font-mono text-foreground">
              ${balanceUSD.toFixed(2)}
            </div>
            <div className="text-[11px] text-muted-foreground">
              Pre-flight zero-balance blocking active
            </div>
          </CardContent>
        </Card>

        {/* Quick Top-Up */}
        <div className="sm:col-span-2 p-5 rounded-lg bg-muted/20 border border-border flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <h3 className="text-xs font-semibold text-foreground">Add USD Credits</h3>
            <p className="text-[11px] text-muted-foreground">
              Instant balance top-up for your tenant workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[10, 25, 50, 100].map((amt) => (
              <Button
                key={amt}
                variant="outline"
                size="sm"
                onClick={() => handleTopUp(amt)}
                className="h-8 text-xs font-mono"
              >
                +${amt}
              </Button>
            ))}

            <div className="flex items-center gap-2 ml-auto">
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-xs text-muted-foreground font-mono">
                  $
                </span>
                <Input
                  type="number"
                  value={customTopUp}
                  onChange={(e) => setCustomTopUp(e.target.value)}
                  className="w-20 pl-6 h-8 text-xs font-mono"
                />
              </div>
              <Button
                size="sm"
                onClick={() => handleTopUp(parseFloat(customTopUp) || 10)}
                className="h-8 text-xs"
              >
                Deposit
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Transaction Ledger</h2>
          <span className="text-[11px] text-muted-foreground font-mono">
            Direct $USD micro-accounting
          </span>
        </div>

        <div className="rounded-lg bg-muted/10 border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-[11px] h-8">Timestamp</TableHead>
                <TableHead className="text-[11px] h-8">Description</TableHead>
                <TableHead className="text-[11px] h-8 text-right">Amount</TableHead>
                <TableHead className="text-[11px] h-8 text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id} className="border-border text-xs">
                  <TableCell className="py-2.5 font-mono text-[11px] text-muted-foreground">
                    {new Date(tx.timestamp).toLocaleString()}
                  </TableCell>
                  <TableCell className="py-2.5 max-w-sm truncate font-medium">
                    {tx.description}
                  </TableCell>
                  <TableCell
                    className={`py-2.5 font-mono text-[11px] text-right font-medium ${
                      tx.amountUSD > 0 ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {tx.amountUSD > 0 ? `+$${tx.amountUSD.toFixed(2)}` : `-$${Math.abs(tx.amountUSD).toFixed(4)}`}
                  </TableCell>
                  <TableCell className="py-2.5 font-mono text-[11px] text-right text-muted-foreground">
                    ${tx.resultingBalanceUSD.toFixed(4)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
