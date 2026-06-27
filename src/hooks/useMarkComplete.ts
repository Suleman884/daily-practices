import { useMutation, useQueryClient } from '@tanstack/react-query';

import { practicesApi } from '@/api/practices';
import type { SetCompletedInput } from '@/types/practice';
import { applyOptimisticPatch, rollback, type PracticesSnapshot } from './practiceCache';
import { practiceKeys } from './queryKeys';

/**
 * Toggles a practice's completed-today flag with an OPTIMISTIC update.
 *
 * This is the mutation we chose to make optimistic (documented in the README):
 * "mark complete" is the app's primary action, the user expects instant
 * feedback, and the Summary screen must reflect it the moment they switch tabs.
 * On error we roll the cache back to its pre-mutation snapshot; on settle we
 * invalidate so the server stays the source of truth.
 */
export function useMarkComplete() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, SetCompletedInput, { previous: PracticesSnapshot }>({
    mutationFn: practicesApi.setCompleted,
    onMutate: async ({ id, completed }) => {
      const previous = await applyOptimisticPatch(queryClient, id, { completed_today: completed });
      return { previous };
    },
    onError: (_error, _vars, context) => {
      rollback(queryClient, context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: practiceKeys.list() });
    },
  });
}
