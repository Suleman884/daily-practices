import type { Practice } from '@/types/practice';

export type TodaySummary = {
  totalPractices: number;
  /** Practices marked complete today. */
  completedCount: number;
  /** Completed practices that also carry a rating. */
  ratedCount: number;
  /**
   * Mean rating across completed *and rated* practices.
   * `null` when nothing rated yet — you cannot average an empty set, and we'd
   * rather show "—" than a misleading 0.
   */
  averageRating: number | null;
};

/**
 * Pure derivation of "today's" numbers from the full dataset.
 * Kept free of React/query concerns so it can be unit-tested in isolation and
 * reused anywhere (the hook simply feeds it the cached list).
 */
export function computeTodaySummary(practices: Practice[]): TodaySummary {
  let completedCount = 0;
  let ratingSum = 0;
  let ratedCount = 0;

  for (const practice of practices) {
    if (!practice.completed_today) continue;
    completedCount += 1;
    if (practice.rating != null) {
      ratingSum += practice.rating;
      ratedCount += 1;
    }
  }

  return {
    totalPractices: practices.length,
    completedCount,
    ratedCount,
    averageRating: ratedCount === 0 ? null : ratingSum / ratedCount,
  };
}
