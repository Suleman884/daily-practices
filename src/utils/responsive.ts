import { useWindowDimensions } from 'react-native';

/**
 * Width at which we switch from a single column (phone portrait) to a two-column
 * grid (tablet, or phone landscape on larger devices). Driven by live window
 * width via useWindowDimensions, so it re-evaluates on rotation automatically.
 */
export const TWO_COLUMN_BREAKPOINT = 600;

export type ResponsiveLayout = {
  width: number;
  numColumns: number;
  isWide: boolean;
  /** Caps line length on very wide screens so detail text stays readable. */
  contentMaxWidth: number;
};

export function useResponsiveLayout(): ResponsiveLayout {
  const { width } = useWindowDimensions();
  const isWide = width >= TWO_COLUMN_BREAKPOINT;

  return {
    width,
    numColumns: isWide ? 2 : 1,
    isWide,
    contentMaxWidth: 720,
  };
}
