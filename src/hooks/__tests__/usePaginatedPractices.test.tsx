import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { usePaginatedPractices } from '../usePaginatedPractices';
import { practicesApi } from '@/api/practices';
import type { Practice } from '@/types/practice';

/** Build N minimal practices so we can assert on window sizes. */
function makeList(n: number): Practice[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `p${i + 1}`,
    title: `Practice ${i + 1}`,
    description: 'desc',
    duration_minutes: 10,
    category: 'movement',
    completed_today: false,
    rating: null,
  }));
}

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

describe('usePaginatedPractices', () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('reveals one page at a time and stops when the dataset is exhausted', async () => {
    jest.spyOn(practicesApi, 'list').mockResolvedValue(makeList(25));

    const { queryClient, wrapper } = createWrapper();
    const { result, unmount } = renderHook(() => usePaginatedPractices(10), { wrapper });
    cleanup = () => {
      unmount();
      queryClient.clear();
    };

    // First page resolves: 10 of 25 visible, more available.
    await waitFor(() => expect(result.current.items).toHaveLength(10));
    expect(result.current.total).toBe(25);
    expect(result.current.hasMore).toBe(true);

    // loadMore flips the footer loader, then reveals the next page after latency.
    act(() => result.current.loadMore());
    expect(result.current.isLoadingMore).toBe(true);
    act(() => jest.runOnlyPendingTimers());
    await waitFor(() => expect(result.current.items).toHaveLength(20));
    expect(result.current.isLoadingMore).toBe(false);

    // Last page is partial (5 left) and hasMore goes false at the boundary.
    act(() => result.current.loadMore());
    act(() => jest.runOnlyPendingTimers());
    await waitFor(() => expect(result.current.items).toHaveLength(25));
    expect(result.current.hasMore).toBe(false);

    // A spurious loadMore at the end is a no-op (no extra timer, no growth).
    act(() => result.current.loadMore());
    expect(result.current.isLoadingMore).toBe(false);
    expect(result.current.items).toHaveLength(25);
  });

  it('ignores loadMore while a page is already in flight', async () => {
    jest.spyOn(practicesApi, 'list').mockResolvedValue(makeList(30));

    const { queryClient, wrapper } = createWrapper();
    const { result, unmount } = renderHook(() => usePaginatedPractices(10), { wrapper });
    cleanup = () => {
      unmount();
      queryClient.clear();
    };

    await waitFor(() => expect(result.current.items).toHaveLength(10));

    // Two rapid calls; the second must be swallowed so we only advance one page.
    act(() => result.current.loadMore());
    act(() => result.current.loadMore());
    act(() => jest.runOnlyPendingTimers());
    await waitFor(() => expect(result.current.items).toHaveLength(20));
  });
});
