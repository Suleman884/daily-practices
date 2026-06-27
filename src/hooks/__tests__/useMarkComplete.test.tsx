import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useMarkComplete } from '../useMarkComplete';
import { practiceKeys } from '../queryKeys';
import { practicesApi } from '@/api/practices';
import type { Practice } from '@/types/practice';

function seedList(): Practice[] {
  return [
    {
      id: 'p1',
      title: 'Morning stretch',
      description: 'desc',
      duration_minutes: 10,
      category: 'movement',
      completed_today: false,
      rating: null,
    },
    {
      id: 'p2',
      title: 'Box breathing',
      description: 'desc',
      duration_minutes: 5,
      category: 'breath',
      completed_today: false,
      rating: null,
    },
  ];
}

/** A promise we resolve/reject by hand, so the "in-flight" window is explicit. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createHarness(seed: Practice[]) {
  const queryClient = new QueryClient({
    defaultOptions: {
      // No retries (so failures surface immediately) and no GC timer (so Jest
      // doesn't hang on a pending gcTime timeout after the test finishes).
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  });
  // Prime the single source of truth the hook reads from and writes to.
  queryClient.setQueryData(practiceKeys.list(), seed);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  const getPractice = (id: string) =>
    queryClient.getQueryData<Practice[]>(practiceKeys.list())?.find((p) => p.id === id);

  return { queryClient, wrapper, getPractice };
}

describe('useMarkComplete', () => {
  // Track per-test resources so we can tear them down fully — an un-unmounted
  // QueryClientProvider otherwise keeps Jest from exiting cleanly.
  let cleanup: (() => void) | undefined;

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    jest.restoreAllMocks();
  });

  it('updates the list cache optimistically, before the server responds', async () => {
    // The transport stays in-flight until we resolve it, so we can observe the
    // cache in its optimistic state.
    const server = deferred<Practice>();
    jest.spyOn(practicesApi, 'setCompleted').mockReturnValueOnce(server.promise);

    const { queryClient, wrapper, getPractice } = createHarness(seedList());
    const { result, unmount } = renderHook(() => useMarkComplete(), { wrapper });
    cleanup = () => {
      unmount();
      queryClient.clear();
    };

    expect(getPractice('p1')?.completed_today).toBe(false);

    result.current.mutate({ id: 'p1', completed: true });

    // Cache flips immediately, while the request is still pending — optimistic.
    await waitFor(() => expect(getPractice('p1')?.completed_today).toBe(true));
    expect(result.current.isPending).toBe(true);
    // The patch is surgical: sibling practices are untouched.
    expect(getPractice('p2')?.completed_today).toBe(false);

    // Resolve the server; the value sticks and the mutation reports success.
    server.resolve({ ...seedList()[0]!, completed_today: true });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getPractice('p1')?.completed_today).toBe(true);
  });

  it('rolls the cache back to its previous state when the mutation fails', async () => {
    const server = deferred<Practice>();
    const spy = jest.spyOn(practicesApi, 'setCompleted').mockReturnValueOnce(server.promise);

    const { queryClient, wrapper, getPractice } = createHarness(seedList());
    const { result, unmount } = renderHook(() => useMarkComplete(), { wrapper });
    cleanup = () => {
      unmount();
      queryClient.clear();
    };

    result.current.mutate({ id: 'p1', completed: true });

    // It optimistically flips first…
    await waitFor(() => expect(getPractice('p1')?.completed_today).toBe(true));

    // …then the request fails and the cache is restored to the prior snapshot.
    server.reject(new Error('network down'));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(getPractice('p1')?.completed_today).toBe(false);
    // RQ v5 calls mutationFn(variables, context); we only care about the payload.
    expect(spy.mock.calls[0]?.[0]).toEqual({ id: 'p1', completed: true });
  });
});
