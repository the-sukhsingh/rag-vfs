import { useState, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  CreditCard,
  Plus,
  ArrowLeft,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Receipt,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  const [balanceUSD, setBalanceUSD] = useState<number>(25.0);
  const [customTopUp, setCustomTopUp] = useState<string>('25');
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
    try {
      const res = await fetch('/api/credits?userId=default-user');
      const data = await res.json();
      if (data.success && typeof data.balanceUSD === 'number') {
        setBalanceUSD(data.balanceUSD);
      }
    } catch {}
  };

  useEffect(() => {
    fetchCredits();
  }, []);

  const handleTopUp = async (amount: number) => {
    try {
      const res = await fetch('/api/credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountUSD: amount,
          userId: 'default-user',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setBalanceUSD(data.balanceUSD);
        setTransactions((prev) => [
          {
            id: `tx_${Date.now()}`,
            amountUSD: amount,
            resultingBalanceUSD: data.balanceUSD,
            type: 'deposit',
            description: `Manual credit top-up (+$${amount.toFixed(2)})`,
            timestamp: Date.now(),
          },
          ...prev,
        ]);
        toast.success(`Successfully added $${amount.toFixed(2)} to credit balance!`);
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-emerald-500" />
            Billing & Credit System ($USD)
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Usage is metered down to micro-cents based on query execution, tokens, and vector lookups. Top up balance to ensure uninterrupted widget uptime.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-xs border-emerald-500/40 text-emerald-400">
            Account Status: Active
          </Badge>
        </div>
      </div>

      {/* Balance & Top-Up Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance Card */}
        <Card className="border-border shadow-sm p-6 flex flex-col justify-between space-y-4 bg-card/60 backdrop-blur-md">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-muted-foreground uppercase font-mono flex items-center justify-between">
              <span>Available Credit Balance</span>
              <CreditCard className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-4xl font-extrabold text-emerald-400 tracking-tight font-mono pt-2">
              ${balanceUSD.toFixed(2)}
              <span className="text-xs font-normal text-muted-foreground ml-1">USD</span>
            </div>
            <p className="text-xs text-muted-foreground pt-1">
              Supports roughly ~<strong>{Math.floor(balanceUSD / 0.0025)}</strong> verified queries at average rates.
            </p>
          </div>

          <div className="pt-4 border-t border-border flex items-center gap-2 text-[11px] text-muted-foreground font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Zero-balance protection: queries paused at $0.00
          </div>
        </Card>

        {/* Top-Up Action Card */}
        <Card className="border-border shadow-sm p-6 md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Instant Balance Top-Up
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">Simulated Checkout</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[10, 25, 50, 100].map((amt) => (
              <Button
                key={amt}
                variant="outline"
                onClick={() => handleTopUp(amt)}
                className="h-12 font-mono text-sm hover:border-emerald-500 hover:text-emerald-400"
              >
                +${amt}.00
              </Button>
            ))}
          </div>

          <div className="pt-3 border-t border-border flex items-center gap-3">
            <span className="text-xs text-muted-foreground font-mono shrink-0">Custom Amount: $</span>
            <Input
              type="number"
              min={5}
              max={500}
              value={customTopUp}
              onChange={(e) => setCustomTopUp(e.target.value)}
              className="w-28 text-xs font-mono h-8"
            />
            <Button
              size="sm"
              onClick={() => handleTopUp(parseFloat(customTopUp) || 25)}
              className="text-xs font-mono h-8 gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Deposit Funds
            </Button>
          </div>
        </Card>
      </div>

      {/* Transparent Unit Pricing Table */}
      <Card className="border-border shadow-sm p-6 space-y-3">
        <div className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
          <Receipt className="w-4 h-4 text-indigo-400" />
          Transparent Unit Metering Schedule
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono pt-2">
          <div className="p-3 rounded-lg bg-muted/40 border border-border">
            <div className="text-muted-foreground text-[10px] uppercase">Base Query Fee</div>
            <div className="text-base font-bold text-foreground mt-1">$0.0010</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Fixed VFS sandbox invocation</div>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border">
            <div className="text-muted-foreground text-[10px] uppercase">Input Tokens</div>
            <div className="text-base font-bold text-foreground mt-1">$0.0005 / 1k</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">User question + VFS lines</div>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border">
            <div className="text-muted-foreground text-[10px] uppercase">Output Tokens</div>
            <div className="text-base font-bold text-foreground mt-1">$0.0015 / 1k</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Verified answer generation</div>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border">
            <div className="text-muted-foreground text-[10px] uppercase">Vector Lookup</div>
            <div className="text-base font-bold text-foreground mt-1">$0.0002 / search</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Macro semantic chunk routing</div>
          </div>
        </div>
      </Card>

      {/* Transaction History Ledger */}
      <Card className="border-border shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
            <Receipt className="w-4 h-4 text-emerald-500" />
            Credit Transactions Ledger
          </span>
          <span className="text-[10px] text-muted-foreground font-mono">
            {transactions.length} Records
          </span>
        </div>

        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-xs font-mono">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground text-[11px]">
              <tr>
                <th className="py-2.5 px-4 text-left">Time</th>
                <th className="py-2.5 px-4 text-left">Type</th>
                <th className="py-2.5 px-4 text-left">Description</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
                <th className="py-2.5 px-4 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((tx) => {
                const isDeposit = tx.amountUSD > 0;
                return (
                  <tr key={tx.id} className="hover:bg-muted/30 transition">
                    <td className="py-2.5 px-4 text-muted-foreground">
                      {new Date(tx.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 px-4">
                      <Badge
                        variant={isDeposit ? 'default' : 'outline'}
                        className={`text-[10px] uppercase ${
                          isDeposit ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : ''
                        }`}
                      >
                        {tx.type}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4 text-foreground">{tx.description}</td>
                    <td
                      className={`py-2.5 px-4 text-right font-bold ${
                        isDeposit ? 'text-emerald-400' : 'text-muted-foreground'
                      }`}
                    >
                      {isDeposit ? `+$${tx.amountUSD.toFixed(2)}` : `-$${Math.abs(tx.amountUSD).toFixed(4)}`}
                    </td>
                    <td className="py-2.5 px-4 text-right text-muted-foreground">
                      ${tx.resultingBalanceUSD.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
