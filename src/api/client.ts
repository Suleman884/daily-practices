import type { Practice } from '@/types/practice';
import { generatePractices } from './seed';

/**
 * A tiny simulated REST transport.
 *
 * Why this and not MSW: the data layer that matters for this exercise is the
 * boundary the app talks to (typed async functions returning promises with
 * realistic latency + failure). A mutable in-memory store gives us something
 * MSW alone wouldn't — a real source of truth that mutations persist into, so
 * optimistic updates have something concrete to reconcile against on refetch.
 * Swapping this module for `fetch()` against a real backend would not touch any
 * hook or screen.
 */

export const mockConfig = {
  /** Artificial latency (ms) so loading states are visible and realistic. */
  latencyMs: 700,
  /** 0–1 chance a *read* fails, to exercise the error + retry path. Off by default. */
  readFailureRate: 0,
};

// The canonical session state. Seeded once; mutations mutate this in place.
let store: Practice[] = generatePractices();

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function maybeFail(rate: number, message: string): void {
  if (rate > 0 && Math.random() < rate) {
    throw new Error(message);
  }
}

export const mockServer = {
  async list(): Promise<Practice[]> {
    await delay(mockConfig.latencyMs);
    maybeFail(mockConfig.readFailureRate, 'Failed to load practices');
    // Return copies so callers can never mutate server state directly.
    return store.map((p) => ({ ...p }));
  },

  async setCompleted(id: string, completed: boolean): Promise<Practice> {
    await delay(mockConfig.latencyMs);
    const updated = patch(id, (p) => ({ ...p, completed_today: completed }));
    return updated;
  },

  async rate(id: string, rating: Practice['rating']): Promise<Practice> {
    await delay(mockConfig.latencyMs);
    const updated = patch(id, (p) => ({ ...p, rating }));
    return updated;
  },

  /** Test helper — restore deterministic state between tests. */
  __reset(): void {
    store = generatePractices();
  },
};

function patch(id: string, fn: (p: Practice) => Practice): Practice {
  const index = store.findIndex((p) => p.id === id);
  if (index === -1) {
    throw new Error(`Practice ${id} not found`);
  }
  const next = fn(store[index] as Practice);
  store[index] = next;
  return { ...next };
}
