export { colors, palette, categoryColors } from './colors';
export type { CategoryColor } from './colors';
export { spacing } from './spacing';
export type { SpacingToken } from './spacing';
export { radii } from './radii';
export type { RadiusToken } from './radii';
export { typography } from './typography';

import { colors } from './colors';
import { spacing } from './spacing';
import { radii } from './radii';
import { typography } from './typography';

/** Convenience bundle so consumers can `import { theme }` for everything. */
export const theme = { colors, spacing, radii, typography } as const;
