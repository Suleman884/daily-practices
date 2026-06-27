import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { EmptyState, ErrorState, ListSkeleton, PracticeListItem } from '@/components';
import { Text } from '@/components/Text';
import { usePaginatedPractices } from '@/hooks/usePaginatedPractices';
import { colors, spacing } from '@/theme';
import type { Practice } from '@/types/practice';
import { useResponsiveLayout } from '@/utils/responsive';
import type { PracticesStackScreenProps } from '@/navigation/types';

const GUTTER = spacing.md;

export function PracticesListScreen({ navigation }: PracticesStackScreenProps<'PracticesList'>) {
  const { items, isLoading, isError, isLoadingMore, hasMore, loadMore, refresh, refetch } =
    usePaginatedPractices();
  const { numColumns } = useResponsiveLayout();

  // Manual refresh state so the pull spinner only reflects user-initiated pulls,
  // not the background refetches our mutations trigger.
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);

  const goToDetail = useCallback(
    (id: string) => navigation.navigate('PracticeDetail', { id }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Practice }) => (
      <View style={[styles.cell, numColumns > 1 && { paddingHorizontal: GUTTER / 2 }]}>
        <PracticeListItem practice={item} onPress={goToDetail} />
      </View>
    ),
    [goToDetail, numColumns],
  );

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return <View style={styles.footerSpacer} />;
    return (
      <View style={styles.footer}>
        <ActivityIndicator color={colors.primary} />
        <Text variant="caption" color={colors.inkMuted} style={styles.footerText}>
          Loading more…
        </Text>
      </View>
    );
  }, [isLoadingMore]);

  if (isLoading) return <ListSkeleton numColumns={numColumns} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!items || items.length === 0) return <EmptyState />;

  return (
    <FlashList
      // Remount on column change so the grid re-lays out cleanly on rotation.
      key={`cols-${numColumns}`}
      data={items}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={numColumns}
      onRefresh={onRefresh}
      refreshing={refreshing}
      // Reveal the next page as the user nears the end; the footer shows a real
      // loader during the simulated page latency.
      onEndReached={hasMore ? loadMore : undefined}
      onEndReachedThreshold={0.5}
      ListFooterComponent={renderFooter}
      contentContainerStyle={{
        paddingTop: spacing.md,
        paddingBottom: spacing.huge,
        paddingHorizontal: numColumns > 1 ? spacing.lg - GUTTER / 2 : spacing.lg,
      }}
      // contentInsetAdjustmentBehavior lets the iOS large title collapse on scroll.
      contentInsetAdjustmentBehavior="automatic"
    />
  );
}

const keyExtractor = (item: Practice) => item.id;

const styles = StyleSheet.create({
  cell: { flex: 1, paddingBottom: GUTTER },
  footer: { paddingVertical: spacing.lg, alignItems: 'center', justifyContent: 'center' },
  footerText: { marginTop: spacing.sm },
  footerSpacer: { height: spacing.md },
});
