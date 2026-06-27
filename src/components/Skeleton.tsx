import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radii, spacing } from '@/theme';
import { Card } from './Card';

/**
 * A single shimmering placeholder block. The pulse runs on the native driver
 * (opacity only) so it stays smooth even while the list is mounting, and is the
 * one primitive every higher-level skeleton is composed from.
 */
function Skeleton({
  width,
  height,
  radius = radii.sm,
  style,
}: {
  width: number | `${number}%`;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const pulse = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.5, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: colors.surfaceSunken, opacity: pulse },
        style,
      ]}
    />
  );
}

/**
 * Card-shaped placeholder that mirrors the real PracticeListItem layout (badge +
 * mark, title, two description lines, footer). Matching the real geometry means
 * the list doesn't visibly jump when skeletons are swapped for content.
 */
export function PracticeCardSkeleton() {
  return (
    <Card padded accessibilityLabel="Loading practice">
      <View style={styles.header}>
        <Skeleton width={84} height={20} radius={radii.full} />
        <Skeleton width={24} height={24} radius={radii.full} />
      </View>

      <Skeleton width="70%" height={18} style={styles.title} />

      <Skeleton width="100%" height={12} style={styles.line} />
      <Skeleton width="90%" height={12} style={styles.line} />

      <View style={styles.footer}>
        <Skeleton width={48} height={12} />
        <Skeleton width={72} height={12} />
      </View>
    </Card>
  );
}

/**
 * Full-screen loading view: a grid of card skeletons laid out to match the live
 * list's column count, so the loading and loaded states share one silhouette.
 */
export function ListSkeleton({ numColumns = 1, count = 8 }: { numColumns?: number; count?: number }) {
  return (
    <View
      style={[styles.grid, { paddingHorizontal: numColumns > 1 ? spacing.md : spacing.lg }]}
      accessibilityLabel="Loading practices"
    >
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={[styles.cell, { width: numColumns > 1 ? '50%' : '100%' }]}>
          <PracticeCardSkeleton />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', paddingTop: spacing.md },
  cell: { paddingHorizontal: spacing.xs, paddingBottom: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { marginTop: spacing.md },
  line: { marginTop: spacing.sm },
  footer: { marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
