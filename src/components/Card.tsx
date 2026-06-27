import { Pressable, View, type StyleProp, type ViewStyle, StyleSheet } from 'react-native';
import type { ReactNode } from 'react';

import { colors, radii, spacing } from '@/theme';

export type CardProps = {
  children: ReactNode;
  /** When provided, the whole card becomes a pressable target. */
  onPress?: () => void;
  /** A thin accent rail down the left edge — used to color-code by category. */
  accentColor?: string;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  accessibilityLabel?: string;
};

/**
 * The one Card primitive. The list composes it into practice rows and the
 * summary composes it into stat tiles, so the surface treatment (radius, border,
 * elevation, press feedback) is defined exactly once.
 */
export function Card({
  children,
  onPress,
  accentColor,
  style,
  padded = true,
  accessibilityLabel,
}: CardProps) {
  const inner = (
    <View style={[styles.base, padded && styles.padded, style]}>
      {accentColor ? <View style={[styles.accent, { backgroundColor: accentColor }]} /> : null}
      {children}
    </View>
  );

  if (!onPress) return inner;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [pressed && styles.pressed]}
      // Larger hit-feel without layout shift.
      hitSlop={4}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
    // Soft, low elevation — present but not heavy.
    shadowColor: '#16201A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  padded: {
    padding: spacing.lg,
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
