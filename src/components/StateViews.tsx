import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

function Container({ children }: { children: React.ReactNode }) {
  return <View style={styles.container}>{children}</View>;
}

export function LoadingState({ label = 'Loading practices…' }: { label?: string }) {
  return (
    <Container>
      <ActivityIndicator color={colors.primary} />
      <Text variant="body" color={colors.inkMuted} style={styles.spacedText}>
        {label}
      </Text>
    </Container>
  );
}

/** Errors give direction, not apologies. */
export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <Container>
      <Text variant="h2" center>
        Couldn’t load practices
      </Text>
      <Text variant="body" color={colors.inkSecondary} center style={styles.spacedText}>
        Check your connection and try again.
      </Text>
      <View style={styles.action}>
        <Button label="Try again" onPress={onRetry} variant="secondary" />
      </View>
    </Container>
  );
}

/** An empty screen is an invitation to act. */
export function EmptyState({ message = 'No practices to show yet. Pull down to refresh.' }: { message?: string }) {
  return (
    <Container>
      <Text variant="h2" center>
        Nothing here yet
      </Text>
      <Text variant="body" color={colors.inkSecondary} center style={styles.spacedText}>
        {message}
      </Text>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxxl,
  },
  spacedText: { marginTop: spacing.sm },
  action: { marginTop: spacing.xl },
});
