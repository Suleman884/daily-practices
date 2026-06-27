import { View } from "react-native";

import { colors, radii } from "@/theme";

type IconProps = { size?: number; color?: string; focused?: boolean };

/**
 * Dependency-free icons drawn with Views. @expo/vector-icons is deprecated in
 * SDK 56 and no longer bundled, so for the two glyphs we actually need we draw
 * them directly — fully themeable, no font assets, no extra package.
 */

/** A stacked-rows "list" mark for the Practices tab. */
export function ListIcon({ size = 24, color = colors.inkMuted }: IconProps) {
  const barHeight = Math.max(2, size * 0.12);
  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: "space-evenly",
        paddingVertical: size * 0.12,
      }}
    >
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            height: barHeight,
            borderRadius: radii.full,
            backgroundColor: color,
            width: i === 2 ? "70%" : "100%",
          }}
        />
      ))}
    </View>
  );
}

/** A three-bar "chart" mark for the Summary tab. */
export function SummaryIcon({ size = 24, color = colors.inkMuted }: IconProps) {
  const barWidth = size * 0.18;
  const heights = [0.5, 0.85, 0.65];
  return (
    <View
      style={{
        width: size,
        height: size,
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
      }}
    >
      {heights.map((h, i) => (
        <View
          key={i}
          style={{
            width: barWidth,
            height: size * h,
            borderRadius: radii.sm,
            backgroundColor: color,
          }}
        />
      ))}
    </View>
  );
}
