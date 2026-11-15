import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import {
  computeOverviewStats,
  type OverviewStats,
  type StatsRange,
} from '@/lib/telemetry/overview-stats';

const RANGES: StatsRange[] = ['24h', '7d', '30d', 'all'];

function categorize(name: string, fileType: string): 'docs' | 'pdf' | 'data' {
  const n = name.toLowerCase();
  if (fileType === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (n.endsWith('.json') || n.endsWith('.csv') || fileType.includes('json') || fileType.includes('csv')) {
    return 'data';
  }
  return 'docs';
}

export const Route = createFileRoute('/api/stats')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const userId = url.searchParams.get('userId') || 'default-user';
          const groupId = url.searchParams.get('groupId');
          const rangeParam = url.searchParams.get('range') as StatsRange | null;
          const range: StatsRange = rangeParam && RANGES.includes(rangeParam) ? rangeParam : '30d';

          // Scope everything to the caller's own groups.
          const userGroups = await knowledgeStore.listGroups(userId);
          const groupIds = new Set(userGroups.map((g) => g.id));
          if (groupId && groupId !== 'all' && !groupIds.has(groupId)) {
            return Response.json({ success: false, error: 'Group not found.' }, { status: 404 });
          }
          const scopedGroupId = groupId && groupId !== 'all' ? groupId : null;

          // Query telemetry (store keeps the most recent 500 entries)
          const allLogs = await knowledgeStore.listQueryLogs(scopedGroupId || undefined, 500);
          const logs = allLogs.filter((l) => groupIds.has(l.groupId));
          const base = computeOverviewStats(logs, range);

          // Vector index
          const docs = scopedGroupId
            ? await knowledgeStore.getGroupDocuments(scopedGroupId)
            : await knowledgeStore.listDocuments(userId);
          const metaById = new Map(
            (await knowledgeStore.listDocuments(userId)).map((d) => [d.id, d])
          );
          const counts = await knowledgeStore.getDocumentChunkCounts(docs.map((d) => d.id));

          const clusters = { docs: 0, pdf: 0, data: 0 };
          let chunks = 0;
          let indexedFiles = 0;
          for (const d of docs) {
            const n = counts.get(d.id) ?? 0;
            chunks += n;
            if (n > 0) indexedFiles += 1;
            clusters[categorize(d.name, metaById.get(d.id)?.fileType ?? '')] += n;
          }

          const stats: OverviewStats = {
            ...base,
            vectors: {
              files: docs.length,
              indexedFiles,
              chunks,
              dimensions: 768,
              clusters,
            },
          };

          return Response.json({ success: true, stats });
        } catch (err: any) {
          return Response.json({ success: false, error: err.message }, { status: 500 });
        }
      },
    },
  },
});
