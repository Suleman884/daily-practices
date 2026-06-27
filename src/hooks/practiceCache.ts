import type { QueryClient } from '@tanstack/react-query';

import type { Practice } from '@/types/practice';
import { practiceKeys } from './queryKeys';

/**
 * Shared optimistic-cache helpers used by both mutations. Keeping the patch +
 * rollback logic here means the two mutation hooks stay tiny and identical in
 * behavior (cancel in-flight reads, snapshot, patch, roll back on error).
 */

export type PracticesSnapshot = Practice[] | undefined;

/** Apply a partial patch to one practice in the list cache. Returns the prior snapshot for rollback. */
export async function applyOptimisticPatch(
  queryClient: QueryClient,
  id: string,
  patch: Partial<Practice>,
): Promise<PracticesSnapshot> {
  // Cancel outgoing refetches so they can't clobber our optimistic write.
  await queryClient.cancelQueries({ queryKey: practiceKeys.list() });

  const previous = queryClient.getQueryData<Practice[]>(practiceKeys.list());

  queryClient.setQueryData<Practice[]>(practiceKeys.list(), (old) =>
    old?.map((practice) => (practice.id === id ? { ...practice, ...patch } : practice)),
  );

  return previous;
}

export function rollback(queryClient: QueryClient, snapshot: PracticesSnapshot): void {
  if (snapshot) {
    queryClient.setQueryData(practiceKeys.list(), snapshot);
  }
}
