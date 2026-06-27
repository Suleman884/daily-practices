import type { Practice, RatePracticeInput, SetCompletedInput } from '@/types/practice';
import { mockServer } from './client';

/**
 * The typed API surface. Hooks depend on this, never on the transport directly.
 * To point at a real backend, reimplement these three functions with `fetch`;
 * nothing above this line changes.
 */
export const practicesApi = {
  list(): Promise<Practice[]> {
    return mockServer.list();
  },

  setCompleted({ id, completed }: SetCompletedInput): Promise<Practice> {
    return mockServer.setCompleted(id, completed);
  },

  rate({ id, rating }: RatePracticeInput): Promise<Practice> {
    return mockServer.rate(id, rating);
  },
};
