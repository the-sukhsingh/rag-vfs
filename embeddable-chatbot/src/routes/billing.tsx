import { useState, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  CreditCard,
  Plus,
  ArrowLeft,
  Receipt,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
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
            Usage is metered down to micro-cents based on query execution, tokens, and vector lookups.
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
        <Card className="border-border shadow-sm flex flex-col justify-between bg-card/60 backdrop-blur-md">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="font-mono uppercase text-[11px] font-semibold">
                Available Credit Balance
              </CardDescription>
              <CreditCard className="w-4 h-4 text-emerald-500" />
            </div>
            <CardTitle className="text-4xl font-extrabold text-emerald-400 tracking-tight font-mono pt-2">
              ${balanceUSD.toFixed(2)}
              <span className="text-xs font-normal text-muted-foreground ml-1">USD</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Supports roughly ~<strong>{Math.floor(balanceUSD / 0.0025)}</strong> verified queries at average rates.
            </p>
            <Separator />
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Zero-balance protection: queries paused at $0.00</span>
            </div>
          </CardContent>
        </Card>

        {/* Top-Up Action Card */}
        <Card className="border-border shadow-sm md:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider font-mono flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                Instant Balance Top-Up
              </CardTitle>
              <Badge variant="secondary" className="font-mono text-[10px]">
                Simulated Checkout
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Select a preset top-up package or enter a custom amount to replenish your account balance immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[10, 25, 50, 100].map((amt) => (
                <Button
                  key={amt}
                  variant="outline"
                  onClick={() => handleTopUp(amt)}
                  className="h-11 font-mono text-sm hover:border-emerald-500 hover:text-emerald-400 transition"
                >
                  +${amt}.00
                </Button>
              ))}
            </div>

            <Separator />

            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground font-mono shrink-0">Custom Amount: $</span>
              <Input
                type="number"
                min={5}
                max={500}
                value={customTopUp}
                onChange={(e) => setCustomTopUp(e.target.value)}
                className="w-28 text-xs font-mono h-9"
              />
              <Button
                size="sm"
                onClick={() => handleTopUp(parseFloat(customTopUp) || 25)}
                className="text-xs font-mono h-9 gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Deposit Funds
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transparent Unit Pricing Table */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider font-mono flex items-center gap-2">
            <Receipt className="w-4 h-4 text-indigo-400" />
            Transparent Unit Metering Schedule
          </CardTitle>
          <CardDescription className="text-xs">
            Charges are calculated per query based on exact resource consumption without hidden markups.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-lg bg-muted/40 border border-border">
              <div className="text-muted-foreground text-[10px] uppercase">Base Query Fee</div>
              <div className="text-base font-bold text-foreground mt-1">$0.0010</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">Fixed VFS sandbox invocation</div>
            </div>
            <div className="p-3.5 rounded-lg bg-muted/40 border border-border">
              <div className="text-muted-foreground text-[10px] uppercase">Input Tokens</div>
              <div className="text-base font-bold text-foreground mt-1">$0.0005 / 1k</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">User question + VFS lines</div>
            </div>
            <div className="p-3.5 rounded-lg bg-muted/40 border border-border">
              <div className="text-muted-foreground text-[10px] uppercase">Output Tokens</div>
              <div className="text-base font-bold text-foreground mt-1">$0.0015 / 1k</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">Verified answer generation</div>
            </div>
            <div className="p-3.5 rounded-lg bg-muted/40 border border-border">
              <div className="text-muted-foreground text-[10px] uppercase">Vector Lookup</div>
              <div className="text-base font-bold text-foreground mt-1">$0.0002 / search</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">Macro semantic chunk routing</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History Ledger using shadcn Table */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider font-mono flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-500" />
              Credit Transactions Ledger
            </CardTitle>
            <Badge variant="outline" className="font-mono text-[10px]">
              {transactions.length} Records
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-border overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50 font-mono text-[11px]">
                <TableRow>
                  <TableHead className="w-24">Time</TableHead>
                  <TableHead className="w-24">Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right w-28">Amount</TableHead>
                  <TableHead className="text-right w-28">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="font-mono text-xs">
                {transactions.map((tx) => {
                  const isDeposit = tx.amountUSD > 0;
                  return (
                    <TableRow key={tx.id} className="hover:bg-muted/40 transition">
                      <TableCell className="text-muted-foreground">
                        {new Date(tx.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={isDeposit ? 'default' : 'secondary'}
                          className={`text-[10px] uppercase font-mono ${
                            isDeposit
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                              : ''
                          }`}
                        >
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-foreground">{tx.description}</TableCell>
                      <TableCell
                        className={`text-right font-bold ${
                          isDeposit ? 'text-emerald-400' : 'text-muted-foreground'
                        }`}
                      >
                        {isDeposit ? `+$${tx.amountUSD.toFixed(2)}` : `-$${Math.abs(tx.amountUSD).toFixed(4)}`}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        ${tx.resultingBalanceUSD.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
