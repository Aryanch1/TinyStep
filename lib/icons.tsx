import React from 'react';
import Svg, { Circle, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * TinyStep mark: a deep indigo night tile with mint step stones
 * climbing to a star. The stones double as the pull to refresh
 * motif (they light up one by one as you pull). `fill` 0..1 lights
 * the stones from the bottom step up.
 */
export function StepMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const clamped = Math.max(0, Math.min(1, fill));
  const stones = [0, 1, 2, 3, 4];
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={16} fill={palette.nightSoft} />
      <Circle cx={14} cy={14} r={1.8} fill={palette.starSoft} opacity={0.8} />
      <Circle cx={50} cy={10} r={1.4} fill={palette.starSoft} opacity={0.7} />
      <Circle cx={54} cy={22} r={1.2} fill={palette.starSoft} opacity={0.6} />
      {stones.map((i) => {
        const lit = clamped * stones.length > i;
        const x = 8 + i * 9.5;
        const y = 50 - i * 8;
        return (
          <Rect key={i} x={x} y={y} width={13} height={5.5} rx={2.75}
            fill={lit ? palette.mint : palette.violet} opacity={lit ? 1 : 0.45} />
        );
      })}
      <Circle cx={50} cy={13} r={3.2} fill={palette.mint} opacity={0.35 + clamped * 0.65} />
    </Svg>
  );
}
