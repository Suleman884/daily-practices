import { StyleSheet, View } from 'react-native';

import { categoryColors, radii, spacing, typography } from '@/theme';
import type { PracticeCategory } from '@/types/practice';
import { Text } from './Text';

const LABELS: Record<PracticeCategory, string> = {
  movement: 'Movement',
  breath: 'Breath',
  reflection: 'Reflection',
  rest: 'Rest',
};

export function CategoryBadge({ category }: { category: PracticeCategory }) {
  const c = categoryColors[category];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <View style={[styles.dot, { backgroundColor: c.fg }]} />
      <Text style={[typography.label, { color: c.fg }]}>{LABELS[category]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.full,
  },
  dot: { width: 6, height: 6, borderRadius: radii.full },
});
