import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { Practice } from '@/types/practice';
import { usePractices } from './usePractices';

/** How many cards reveal per page, and the simulated latency of fetching one. */
const PAGE_SIZE = 12;
const PAGE_LATENCY_MS = 600;

export type PaginatedPractices = {
  /** The current visible window of practices (first `page * PAGE_SIZE` items). */
  items: Practice[] | undefined;
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  isError: boolean;
  /** True only while the next page is "loading" — drives the list footer spinner. */
  isLoadingMore: boolean;
  loadMore: () => void;
  /** Pull-to-refresh: refetch the source list and collapse back to page one. */
  refresh: () => Promise<void>;
  refetch: () => void;
};

/**
 * Pagination layered on top of the single source-of-truth list query.
 *
 * Deliberately client-side: the Summary screen must derive counts and the
 * average rating across the *entire* dataset and reflect optimistic mutations
 * instantly, which only works if the whole list lives in one cache entry. True
 * server pagination (useInfiniteQuery) would fragment that cache so the summary
 * could only aggregate the pages already loaded. So we keep one cached list as
 * the source of truth and paginate the *presentation*: reveal a page at a time
 * with a real footer loader. Mutations still patch the underlying cache, so a
 * mark-complete on Detail re-slices into the visible window automatically.
 *
 * `pageSize` is injectable mainly so tests can use a small window.
 */
export function usePaginatedPractices(pageSize: number = PAGE_SIZE): PaginatedPractices {
  const { data, isLoading, isError, refetch } = usePractices();

  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Track mounted state so a pending page timer never sets state after unmount.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const total = data?.length ?? 0;

  const items = useMemo(
    () => (data ? data.slice(0, page * pageSize) : undefined),
    [data, page, pageSize],
  );

  const hasMore = items != null && items.length < total;

  const loadMore = useCallback(() => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    timer.current = setTimeout(() => {
      setPage((p) => p + 1);
      setIsLoadingMore(false);
    }, PAGE_LATENCY_MS);
  }, [isLoadingMore, hasMore]);

  const refresh = useCallback(async () => {
    await refetch();
    setPage(1);
  }, [refetch]);

  return { items, total, hasMore, isLoading, isError, isLoadingMore, loadMore, refresh, refetch };
}
