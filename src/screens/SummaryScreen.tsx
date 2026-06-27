import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, LoadingState, StarRating, Text } from '@/components';
import { useTodaySummary } from '@/hooks/useTodaySummary';
import { colors, radii, spacing } from '@/theme';
import type { Rating } from '@/types/practice';
import { useResponsiveLayout } from '@/utils/responsive';

export function SummaryScreen() {
  const { data: summary, isLoading } = useTodaySummary();
  const { isWide } = useResponsiveLayout();

  if (isLoading || !summary) return <LoadingState label="Tallying your day…" />;

  const completionPct =
    summary.totalPractices === 0 ? 0 : Math.round((summary.completedCount / summary.totalPractices) * 100);

  const avgStars: Rating | null =
    summary.averageRating == null
      ? null
      : (Math.min(5, Math.max(1, Math.round(summary.averageRating))) as Rating);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text variant="h1">Today</Text>
        <Text variant="body" color={colors.inkSecondary} style={styles.subtitle}>
          Your practice at a glance
        </Text>

        <View style={[styles.grid, isWide && styles.gridWide]}>
          {/* Hero: completed count + completion progress */}
          <Card style={[styles.tile, isWide && styles.tileFlex]}>
            <Text variant="label" color={colors.inkMuted}>
              COMPLETED TODAY
            </Text>
            <Text variant="display" color={colors.primary} style={styles.bigNumber}>
              {summary.completedCount}
            </Text>
            <Text variant="caption" color={colors.inkMuted}>
              of {summary.totalPractices} practices
            </Text>

            <View style={styles.progressTrack} accessibilityLabel={`${completionPct} percent complete`}>
              <View style={[styles.progressFill, { width: `${completionPct}%` }]} />
            </View>
            <Text variant="caption" color={colors.inkMuted} style={styles.progressLabel}>
              {completionPct}% of today complete
            </Text>
          </Card>

          {/* Average rating across completed + rated practices */}
          <Card style={[styles.tile, isWide && styles.tileFlex]}>
            <Text variant="label" color={colors.inkMuted}>
              AVERAGE RATING
            </Text>
            <Text variant="display" color={colors.ink} style={styles.bigNumber}>
              {summary.averageRating == null ? '—' : summary.averageRating.toFixed(1)}
            </Text>
            <View style={styles.starsRow}>
              <StarRating value={avgStars} size={18} readOnly />
            </View>
            <Text variant="caption" color={colors.inkMuted} style={styles.ratingCaption}>
              {summary.ratedCount === 0
                ? 'No completed practices rated yet'
                : `across ${summary.ratedCount} rated ${summary.ratedCount === 1 ? 'practice' : 'practices'}`}
            </Text>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  scroll: { padding: spacing.lg, paddingBottom: spacing.huge },
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.xl },
  grid: { gap: spacing.md },
  gridWide: { flexDirection: 'row' },
  tile: { gap: spacing.xs },
  tileFlex: { flex: 1 },
  bigNumber: { marginTop: spacing.xs, marginBottom: spacing.xs },
  progressTrack: {
    marginTop: spacing.lg,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radii.full, backgroundColor: colors.primary },
  progressLabel: { marginTop: spacing.sm },
  starsRow: { marginTop: spacing.xs },
  ratingCaption: { marginTop: spacing.sm },
});
