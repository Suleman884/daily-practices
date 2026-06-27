import { useLayoutEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, CategoryBadge, LoadingState, StarRating, Text } from '@/components';
import { useMarkComplete } from '@/hooks/useMarkComplete';
import { usePractice } from '@/hooks/usePractice';
import { useRatePractice } from '@/hooks/useRatePractice';
import { colors, spacing } from '@/theme';
import type { Rating } from '@/types/practice';
import { useResponsiveLayout } from '@/utils/responsive';
import type { PracticesStackScreenProps } from '@/navigation/types';

export function PracticeDetailScreen({ route, navigation }: PracticesStackScreenProps<'PracticeDetail'>) {
  const { id } = route.params;
  const { data: practice, isLoading } = usePractice(id);
  const markComplete = useMarkComplete();
  const ratePractice = useRatePractice();
  const { contentMaxWidth } = useResponsiveLayout();

  // Keep the native header title in sync with the loaded practice.
  useLayoutEffect(() => {
    navigation.setOptions({ title: practice?.title ?? '' });
  }, [navigation, practice?.title]);

  if (isLoading && !practice) return <LoadingState label="Loading…" />;

  if (!practice) {
    return (
      <View style={styles.centered}>
        <Text variant="h2" center>
          Practice not found
        </Text>
        <Text variant="body" color={colors.inkSecondary} center style={styles.notFoundHint}>
          It may have been removed. Go back to the list and pick another.
        </Text>
      </View>
    );
  }

  const toggleComplete = () =>
    markComplete.mutate({ id: practice.id, completed: !practice.completed_today });

  const onRate = (rating: Rating) => ratePractice.mutate({ id: practice.id, rating });

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={[styles.content, { maxWidth: contentMaxWidth }]}>
        <CategoryBadge category={practice.category} />

        <Text variant="h1" style={styles.title}>
          {practice.title}
        </Text>
        <Text variant="caption" color={colors.inkMuted} style={styles.meta}>
          {practice.duration_minutes} minutes
        </Text>

        <Text variant="body" color={colors.inkSecondary} style={styles.description}>
          {practice.description}
        </Text>

        <View style={styles.divider} />

        {/* Rating */}
        <Text variant="title">How did it feel?</Text>
        <Text variant="caption" color={colors.inkMuted} style={styles.sectionHint}>
          Tap to rate this practice
        </Text>
        <View style={styles.ratingRow}>
          <StarRating value={practice.rating} onChange={onRate} size={34} />
        </View>

        <View style={styles.divider} />

        {/* Completion */}
        <Button
          label={practice.completed_today ? 'Completed today' : 'Mark complete'}
          variant={practice.completed_today ? 'secondary' : 'primary'}
          size="lg"
          onPress={toggleComplete}
          accessibilityHint={
            practice.completed_today ? 'Marks this practice as not done today' : 'Marks this practice as done today'
          }
        />
        {practice.completed_today ? (
          <Text variant="caption" color={colors.inkMuted} center style={styles.undoHint}>
            Tap again to undo
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, alignItems: 'center' },
  content: { width: '100%' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl },
  notFoundHint: { marginTop: spacing.sm },
  title: { marginTop: spacing.md },
  meta: { marginTop: spacing.xs },
  description: { marginTop: spacing.lg },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.xxl },
  sectionHint: { marginTop: spacing.xs },
  ratingRow: { marginTop: spacing.md },
  undoHint: { marginTop: spacing.sm },
});
