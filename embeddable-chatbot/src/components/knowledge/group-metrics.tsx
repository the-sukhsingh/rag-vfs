import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';

interface GroupData {
  id: string;
  slug: string;
}

interface GroupMetricsProps {
  group: GroupData;
}

export function GroupMetricsSection({ group }: GroupMetricsProps) {
  // Simulated logs
  const [logs] = useState([
    {
      id: 'log_1',
      time: '2 mins ago',
      query: 'What are your enterprise SLA guarantees?',
      verified: true,
      citation: 'pricing-plans.md#L4-8',
      latencyMs: 98,
      costUSD: 0.0018,
    },
    {
      id: 'log_2',
      time: '14 mins ago',
      query: 'Do you offer refunds after 30 days?',
      verified: true,
      citation: 'refund-policy.md#L1-5',
      latencyMs: 112,
      costUSD: 0.0015,
    },
    {
      id: 'log_3',
      time: '1 hour ago',
      query: 'Where are server backups encrypted?',
      verified: true,
      citation: 'security-faq.md#L2-6',
      latencyMs: 104,
      costUSD: 0.0019,
    },
    {
      id: 'log_4',
      time: '3 hours ago',
      query: 'What is the pricing for custom integrations?',
      verified: true,
      citation: 'pricing-plans.md#L10-14',
      latencyMs: 118,
      costUSD: 0.0021,
    },
  ]);

  const totalQueries = logs.length * 42; // simulated scale
  const totalCostUSD = (logs.reduce((acc, l) => acc + l.costUSD, 0) * 42).toFixed(2);

  return (
    <div className="space-y-6 pt-2">
      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="border-0 shadow-none bg-muted/30 p-3.5 rounded-lg">
          <CardContent className="p-0 space-y-1">
            <div className="text-[11px] text-muted-foreground uppercase font-mono">
              Total Queries
            </div>
            <div className="text-xl font-bold font-mono text-foreground">
              {totalQueries}
            </div>
            <div className="text-[10px] text-muted-foreground">30-day window</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-none bg-muted/30 p-3.5 rounded-lg">
          <CardContent className="p-0 space-y-1">
            <div className="text-[11px] text-muted-foreground uppercase font-mono">
              Total Spend
            </div>
            <div className="text-xl font-bold font-mono text-foreground">
              ${totalCostUSD}
            </div>
            <div className="text-[10px] text-muted-foreground">USD micro-metered</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-none bg-muted/30 p-3.5 rounded-lg">
          <CardContent className="p-0 space-y-1">
            <div className="text-[11px] text-muted-foreground uppercase font-mono">
              Avg Latency
            </div>
            <div className="text-xl font-bold font-mono text-foreground">
              108ms
            </div>
            <div className="text-[10px] text-muted-foreground">Pre-warmed VFS</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-none bg-muted/30 p-3.5 rounded-lg">
          <CardContent className="p-0 space-y-1">
            <div className="text-[11px] text-muted-foreground uppercase font-mono">
              Proof Rate
            </div>
            <div className="text-xl font-bold font-mono text-foreground">
              100%
            </div>
            <div className="text-[10px] text-muted-foreground">Verified line ranges</div>
          </CardContent>
        </Card>
      </div>

      {/* Query Logs Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-foreground">Recent Query Executions</h3>
          <span className="text-[11px] text-muted-foreground font-mono">
            Showing latest queries
          </span>
        </div>

        <div className="rounded-lg bg-muted/20 border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-[11px] h-8">Query</TableHead>
                <TableHead className="text-[11px] h-8">Verified Citation</TableHead>
                <TableHead className="text-[11px] h-8 text-right">Latency</TableHead>
                <TableHead className="text-[11px] h-8 text-right">Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id} className="border-border text-xs">
                  <TableCell className="py-2.5 max-w-[240px] truncate font-medium">
                    {log.query}
                  </TableCell>
                  <TableCell className="py-2.5 font-mono text-[11px] text-muted-foreground">
                    {log.citation}
                  </TableCell>
                  <TableCell className="py-2.5 font-mono text-[11px] text-right text-muted-foreground">
                    {log.latencyMs}ms
                  </TableCell>
                  <TableCell className="py-2.5 font-mono text-[11px] text-right font-medium">
                    ${log.costUSD.toFixed(4)}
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

