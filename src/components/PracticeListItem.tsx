import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { categoryColors, colors, radii, spacing } from '@/theme';
import type { Practice } from '@/types/practice';
import { Card } from './Card';
import { CategoryBadge } from './CategoryBadge';
import { StarRating } from './StarRating';
import { Text } from './Text';

export type PracticeListItemProps = {
  practice: Practice;
  onPress: (id: string) => void;
};

function PracticeListItemBase({ practice, onPress }: PracticeListItemProps) {
  const accent = categoryColors[practice.category].fg;

  return (
    <Card
      onPress={() => onPress(practice.id)}
      accentColor={accent}
      accessibilityLabel={`${practice.title}, ${practice.duration_minutes} minutes${practice.completed_today ? ', completed' : ''}`}
      style={styles.card}
    >
      <View style={styles.header}>
        <CategoryBadge category={practice.category} />
        <CompletionMark completed={practice.completed_today} />
      </View>

      <Text variant="title" numberOfLines={1} style={styles.title}>
        {practice.title}
      </Text>
      <Text variant="body" color={colors.inkSecondary} numberOfLines={2} style={styles.description}>
        {practice.description}
      </Text>

      <View style={styles.footer}>
        <Text variant="caption" color={colors.inkMuted}>
          {practice.duration_minutes} min
        </Text>
        {practice.rating != null ? <StarRating value={practice.rating} size={14} readOnly /> : null}
      </View>
    </Card>
  );
}

function CompletionMark({ completed }: { completed: boolean }) {
  if (!completed) {
    return <View style={styles.ring} accessibilityElementsHidden />;
  }
  return (
    <View style={styles.check} accessibilityElementsHidden>
      <Text style={styles.checkGlyph}>✓</Text>
    </View>
  );
}

/**
 * Memoized so that when one practice changes (e.g. an optimistic complete), the
 * other ~119 rows don't re-render. Practice objects are replaced immutably on
 * update, so a shallow prop check is correct and cheap.
 */
export const PracticeListItem = memo(PracticeListItemBase);

const SIZE = 24;
const styles = StyleSheet.create({
  card: { marginLeft: spacing.xs },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { marginTop: spacing.md },
  description: { marginTop: spacing.xs },
  footer: { marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ring: {
    width: SIZE,
    height: SIZE,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: colors.border,
  },
  check: {
    width: SIZE,
    height: SIZE,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkGlyph: { color: colors.onPrimary, fontSize: 15, fontWeight: '800', lineHeight: 18 },
});
