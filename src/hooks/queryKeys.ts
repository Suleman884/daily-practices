/**
 * Centralized query-key factory. One list query is the single source of truth;
 * the detail screen and the summary both *derive* from it via `select` rather
 * than holding their own cache entries — so there is exactly one place a
 * practice's state lives, and an optimistic write is reflected everywhere.
 */
export const practiceKeys = {
  all: ['practices'] as const,
  list: () => [...practiceKeys.all, 'list'] as const,
};
