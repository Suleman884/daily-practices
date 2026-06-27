import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors, typography } from '@/theme';

type Variant = keyof typeof typography;

export type TextProps = RNTextProps & {
  variant?: Variant;
  color?: string;
  center?: boolean;
};

/**
 * Themed text. Every string in the app goes through here so type roles and
 * colors stay consistent and come from tokens, never inline numbers.
 */
export function Text({
  variant = 'body',
  color = colors.ink,
  center,
  style,
  ...rest
}: TextProps) {
  return (
    <RNText
      style={[typography[variant], { color }, center && { textAlign: 'center' }, style]}
      {...rest}
    />
  );
}
