/**
 * Color tokens. Single source of truth for every color in the app.
 *
 * Direction: a calm, grounded wellbeing palette — cool paper-sage surfaces,
 * a deep green primary, and a muted per-category accent system (movement /
 * breath / reflection / rest each own a hue). Deliberately not the default
 * cream + terracotta wellness look.
 */

export const palette = {
  // Surfaces
  canvas: '#F4F6F4',
  surface: '#FFFFFF',
  surfaceSunken: '#ECEFEC',

  // Ink
  ink: '#16201A',
  inkSecondary: '#5A655E',
  inkMuted: '#8A938C',
  inkInverse: '#FFFFFF',

  // Lines
  border: '#E2E7E2',
  borderStrong: '#CBD2CC',

  // Brand
  primary: '#15715A',
  primaryPressed: '#0F5A47',
  primarySoft: '#E1EFE9',
  onPrimary: '#FFFFFF',

  // Feedback
  danger: '#B4503C',
  dangerSoft: '#F6E4DF',
  rating: '#E0A93B', // gold, reserved for stars only

  // Transparent scrims
  scrim: 'rgba(22, 32, 26, 0.04)',
} as const;

export type CategoryColor = { fg: string; bg: string };

/** Accent per practice category — keeps the four kinds of practice legible at a glance. */
export const categoryColors = {
  movement: { fg: '#B5642E', bg: '#F6E9DD' },
  breath: { fg: '#2E8C86', bg: '#DDEFEC' },
  reflection: { fg: '#5A5BC4', bg: '#E6E6F7' },
  rest: { fg: '#4E6E96', bg: '#E2EAF1' },
} as const satisfies Record<string, CategoryColor>;

export const colors = {
  ...palette,
  category: categoryColors,
} as const;
