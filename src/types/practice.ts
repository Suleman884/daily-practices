/**
 * Types for everything that crosses the API boundary.
 * We keep the server's snake_case shape here intentionally — this is the
 * contract with the (mock) backend, not an internal view model.
 */

export const PRACTICE_CATEGORIES = ['movement', 'breath', 'reflection', 'rest'] as const;

export type PracticeCategory = (typeof PRACTICE_CATEGORIES)[number];

/** Ratings are constrained to 1–5; `null` means "not yet rated". */
export type Rating = 1 | 2 | 3 | 4 | 5;

export type Practice = {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  category: PracticeCategory;
  completed_today: boolean;
  rating: Rating | null;
};

// ---- Mutation payloads (also cross the boundary) ----

export type SetCompletedInput = {
  id: string;
  completed: boolean;
};

export type RatePracticeInput = {
  id: string;
  rating: Rating;
};
