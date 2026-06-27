import { Platform, type TextStyle } from 'react-native';

/**
 * Type scale. Uses the platform system face (SF / Roboto) with an intentional
 * scale and weights. Centralizing here means swapping in a custom display face
 * later is a one-file change.
 */
const systemFont = Platform.select({ ios: 'System', default: 'sans-serif' });

type TypeRole =
  | 'display'
  | 'h1'
  | 'h2'
  | 'title'
  | 'body'
  | 'bodyStrong'
  | 'label'
  | 'caption';

export const typography: Record<TypeRole, TextStyle> = {
  // Reserved for the single big number on the Summary hero.
  display: {
    fontFamily: systemFont,
    fontSize: 56,
    lineHeight: 60,
    fontWeight: '700',
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  h1: {
    fontFamily: systemFont,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  h2: {
    fontFamily: systemFont,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  title: {
    fontFamily: systemFont,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  body: {
    fontFamily: systemFont,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  bodyStrong: {
    fontFamily: systemFont,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  label: {
    fontFamily: systemFont,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  caption: {
    fontFamily: systemFont,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
};
