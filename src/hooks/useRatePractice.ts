import { useMutation, useQueryClient } from '@tanstack/react-query';

import { practicesApi } from '@/api/practices';
import type { RatePracticeInput } from '@/types/practice';
import { applyOptimisticPatch, rollback, type PracticesSnapshot } from './practiceCache';
import { practiceKeys } from './queryKeys';

/**
 * Sets a 1–5 rating, also optimistically. Rating shares the exact same cache
 * pattern as mark-complete so both feed the Summary's derived average instantly
 * and roll back identically on failure.
 */
export function useRatePractice() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, RatePracticeInput, { previous: PracticesSnapshot }>({
    mutationFn: practicesApi.rate,
    onMutate: async ({ id, rating }) => {
      const previous = await applyOptimisticPatch(queryClient, id, { rating });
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
