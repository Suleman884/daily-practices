import { useQuery } from '@tanstack/react-query';

import { practicesApi } from '@/api/practices';
import type { Practice } from '@/types/practice';
import { computeTodaySummary, type TodaySummary } from '@/utils/summary';
import { practiceKeys } from './queryKeys';

/**
 * Derived/computed state for the Summary screen. It reads the same list cache
 * and runs the pure `computeTodaySummary` selector, so the numbers recompute
 * the instant the cache changes — including after an optimistic mark-complete
 * on the Detail screen, before any refetch resolves.
 */
export function useTodaySummary() {
  return useQuery({
    queryKey: practiceKeys.list(),
    queryFn: practicesApi.list,
    staleTime: 30_000,
    select: (practices: Practice[]): TodaySummary => computeTodaySummary(practices),
  });
}
