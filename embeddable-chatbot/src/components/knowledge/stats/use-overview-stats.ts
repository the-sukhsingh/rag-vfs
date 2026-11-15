import { useEffect, useState } from 'react';
import { authFetch } from '@/lib/auth/auth-fetch';
import { EMPTY_OVERVIEW_STATS, type OverviewStats, type StatsRange } from '@/lib/telemetry/overview-stats';

/**
 * Loads /api/stats for one group (or 'all') and range. `refreshKey` lets the
 * caller refetch when it knows new traffic arrived. Previous numbers stay on
 * screen while a refetch is in flight, so the cards morph instead of blanking.
 */
export function useOverviewStats(groupId: string, range: StatsRange, refreshKey: unknown = 0) {
  const [stats, setStats] = useState<OverviewStats>(EMPTY_OVERVIEW_STATS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ groupId, range });
    authFetch(`/api/stats?${params}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.success) {
          setStats(data.stats);
          setLoaded(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [groupId, range, refreshKey]);

  return { stats, loaded };
}
