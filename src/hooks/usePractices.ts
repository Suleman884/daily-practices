import { useQuery } from '@tanstack/react-query';

import { practicesApi } from '@/api/practices';
import type { Practice } from '@/types/practice';
import { practiceKeys } from './queryKeys';

const STALE_TIME = 30_000;

/**
 * Fetches the practice list. This query *is* the canonical client cache for
 * practices — the detail and summary screens read from it through selectors.
 */
export function usePractices() {
  return useQuery<Practice[]>({
    queryKey: practiceKeys.list(),
    queryFn: practicesApi.list,
    staleTime: STALE_TIME,
  });
}
