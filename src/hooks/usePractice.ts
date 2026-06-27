import { useQuery } from '@tanstack/react-query';

import { practicesApi } from '@/api/practices';
import type { Practice } from '@/types/practice';
import { practiceKeys } from './queryKeys';

/**
 * Reads a single practice by selecting it out of the shared list cache.
 *
 * Why derive instead of a dedicated `getById` query: the list already holds the
 * full Practice object, so a separate detail query would (a) duplicate the
 * source of truth and (b) risk the detail and list disagreeing after a mutation.
 * By sharing the list's queryKey, an optimistic write to the list is instantly
 * visible here with zero extra wiring and no second network round-trip.
 */
export function usePractice(id: string) {
  return useQuery({
    queryKey: practiceKeys.list(),
    queryFn: practicesApi.list,
    staleTime: 30_000,
    select: (practices: Practice[]) => practices.find((p) => p.id === id),
  });
}
