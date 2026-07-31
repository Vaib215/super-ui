import { useEffect, useId, useMemo } from 'react';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, Path, Text as SvgText, TextPath } from 'react-native-svg';
import { View, type ViewProps } from 'tamagui';

export type CircularTextProps = Omit<ViewProps, 'children'> & {
  text: string;
  size?: number;
  /** Radius of the text baseline. Defaults to size/2 - fontSize. */
  radius?: number;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  letterSpacing?: number;
  /** Where the text starts along the circle, 0–100 (%). 0 = 9 o'clock. */
  startOffset?: number;
  /** Render text on the inside of the path instead of the outside. */
  inside?: boolean;
  /** Spin duration in ms per full rotation. Omit / 0 to disable. */
  spinDuration?: number;
  /** Direction of spin. */
  direction?: 'cw' | 'ccw';
};

export function CircularText({
  text,
  size = 200,
  radius,
  fontSize = 16,
  fontWeight = '600',
  color = '#000',
  letterSpacing,
  startOffset = 0,
  inside = false,
  spinDuration,
  direction = 'cw',
  ...rest
}: CircularTextProps) {
  const rawId = useId();
  const pathId = useMemo(
    () => `ct-${rawId.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
    [rawId]
  );

  const r = radius ?? size / 2 - fontSize;
  const cx = size / 2;
  const cy = size / 2;

  const pathD = useMemo(
    () =>
      `M ${cx - r},${cy} A ${r},${r} 0 1 1 ${cx + r},${cy} A ${r},${r} 0 1 1 ${cx - r},${cy}`,
    [cx, cy, r]
  );

  const rotation = useSharedValue(0);

  useEffect(() => {
    if (!spinDuration) {
      cancelAnimation(rotation);
      rotation.value = 0;
      return;
    }
    const target = direction === 'cw' ? 360 : -360;
    rotation.value = 0;
    rotation.value = withRepeat(
      withTiming(target, { duration: spinDuration, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(rotation);
  }, [spinDuration, direction, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View width={size} height={size} {...rest}>
      <Animated.View style={[{ width: size, height: size }, animatedStyle]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <Path id={pathId} d={pathD} fill="none" />
          </Defs>
          <SvgText
            fill={color}
            fontSize={fontSize}
            fontWeight={fontWeight as any}
            letterSpacing={letterSpacing}
          >
            <TextPath
              href={`#${pathId}`}
              startOffset={`${startOffset}%`}
              side={inside ? 'right' : 'left'}
            >
              {text}
            </TextPath>
          </SvgText>
        </Svg>
      </Animated.View>
    </View>
  );
}
