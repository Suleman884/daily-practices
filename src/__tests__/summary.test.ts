import { computeTodaySummary } from '@/utils/summary';
import type { Practice } from '@/types/practice';

// Minimal factory so each test states only what it cares about.
function practice(overrides: Partial<Practice> = {}): Practice {
  return {
    id: Math.random().toString(36).slice(2),
    title: 'Test',
    description: 'desc',
    duration_minutes: 10,
    category: 'breath',
    completed_today: false,
    rating: null,
    ...overrides,
  };
}

describe('computeTodaySummary', () => {
  it('returns zeros and a null average for an empty dataset', () => {
    expect(computeTodaySummary([])).toEqual({
      totalPractices: 0,
      completedCount: 0,
      ratedCount: 0,
      averageRating: null,
    });
  });

  it('counts only practices completed today', () => {
    const result = computeTodaySummary([
      practice({ completed_today: true }),
      practice({ completed_today: false }),
      practice({ completed_today: true }),
    ]);
    expect(result.completedCount).toBe(2);
    expect(result.totalPractices).toBe(3);
  });

  it('keeps averageRating null when completed practices have no ratings', () => {
    const result = computeTodaySummary([
      practice({ completed_today: true, rating: null }),
      practice({ completed_today: true, rating: null }),
    ]);
    expect(result.completedCount).toBe(2);
    expect(result.ratedCount).toBe(0);
    expect(result.averageRating).toBeNull();
  });

  it('averages only over completed AND rated practices', () => {
    const result = computeTodaySummary([
      practice({ completed_today: true, rating: 4 }),
      practice({ completed_today: true, rating: 2 }),
      practice({ completed_today: true, rating: null }), // completed, not rated -> excluded from avg
      practice({ completed_today: false, rating: 5 }), // rated but not completed -> ignored entirely
    ]);
    expect(result.completedCount).toBe(3);
    expect(result.ratedCount).toBe(2);
    expect(result.averageRating).toBe(3); // (4 + 2) / 2
  });
});
