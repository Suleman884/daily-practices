import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { colors, spacing } from '@/theme';
import type { Rating } from '@/types/practice';
import { Text } from './Text';

const STARS: Rating[] = [1, 2, 3, 4, 5];

export type StarRatingProps = {
  value: Rating | null;
  onChange?: (rating: Rating) => void;
  size?: number;
  readOnly?: boolean;
};

/**
 * 1–5 star input (and read-only display). In editable mode each star is its own
 * button with a clear accessibility label; a light selection haptic fires on tap.
 */
export function StarRating({ value, onChange, size = 28, readOnly = false }: StarRatingProps) {
  if (readOnly || !onChange) {
    return (
      <View style={styles.row} accessibilityLabel={value ? `Rated ${value} out of 5` : 'Not rated'}>
        {STARS.map((n) => (
          <Text key={n} style={{ fontSize: size, color: colors.rating, lineHeight: size + 2 }}>
            {n <= (value ?? 0) ? '★' : '☆'}
          </Text>
        ))}
      </View>
    );
  }

  const handlePress = (n: Rating) => {
    void Haptics.selectionAsync();
    onChange(n);
  };

  return (
    <View style={styles.row}>
      {STARS.map((n) => {
        const filled = n <= (value ?? 0);
        return (
          <Pressable
            key={n}
            testID={`star-${n}`}
            onPress={() => handlePress(n)}
            accessibilityRole="button"
            accessibilityLabel={`Rate ${n} ${n === 1 ? 'star' : 'stars'}`}
            accessibilityState={{ selected: filled }}
            hitSlop={6}
            style={styles.tappable}
          >
            <Text style={{ fontSize: size, color: colors.rating, lineHeight: size + 2 }}>
              {filled ? '★' : '☆'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  tappable: { paddingHorizontal: 2 },
});
