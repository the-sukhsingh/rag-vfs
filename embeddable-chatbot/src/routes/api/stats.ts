import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { errorResponse, requireUser } from '@/lib/auth/require-user';
import {
  computeOverviewStats,
  type OverviewStats,
  type StatsRange,
} from '@/lib/telemetry/overview-stats';

const RANGES: StatsRange[] = ['24h', '7d', '30d', 'all'];
// The newest N logs feed the cards; plenty for the dashboard windows.
const LOG_SAMPLE = 500;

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
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const url = new URL(request.url);
          const groupParam = url.searchParams.get('groupId');
          const rangeParam = url.searchParams.get('range') as StatsRange | null;
          const range: StatsRange = rangeParam && RANGES.includes(rangeParam) ? rangeParam : '30d';
          const groupId = groupParam && groupParam !== 'all' ? groupParam : undefined;

          if (groupId && !(await knowledgeStore.getGroup(groupId, user.id))) {
            return Response.json({ success: false, error: 'Group not found.' }, { status: 404 });
          }

          const [logs, allDocs] = await Promise.all([
            knowledgeStore.listQueryLogs(user.id, { groupId, limit: LOG_SAMPLE }),
            knowledgeStore.listDocuments(user.id),
          ]);
          const docs = groupId ? allDocs.filter((d) => d.groupIds.includes(groupId)) : allDocs;

          const clusters = { docs: 0, pdf: 0, data: 0 };
          let chunks = 0;
          let indexedFiles = 0;
          for (const d of docs) {
            chunks += d.chunkCount;
            if (d.status === 'indexed') indexedFiles += 1;
            clusters[categorize(d.name, d.fileType)] += d.chunkCount;
          }

          const stats: OverviewStats = {
            ...computeOverviewStats(
              logs.map((l) => ({ ...l, region: l.region ?? undefined })),
              range
            ),
            vectors: { files: docs.length, indexedFiles, chunks, dimensions: 768, clusters },
          };
          return Response.json({ success: true, stats });
        } catch (err) {
          return errorResponse(err);
        }
      },
    },
  },
});
