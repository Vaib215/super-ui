import { type ReactNode, useEffect } from 'react';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { View, type ViewProps } from 'tamagui';

export type PulseBlinkProps = Omit<ViewProps, 'children'> & {
  children: ReactNode;
  /** One full fade-out + fade-in cycle in ms. */
  duration?: number;
  /** Opacity at the dimmest point of the cycle (0–1). */
  minOpacity?: number;
  /** Pause the animation. */
  paused?: boolean;
};

export function PulseBlink({
  children,
  duration = 1000,
  minOpacity = 0.2,
  paused = false,
  ...rest
}: PulseBlinkProps) {
  const progress = useSharedValue(1);

  useEffect(() => {
    if (paused) {
      cancelAnimation(progress);
      progress.value = 1;
      return;
    }
    progress.value = 1;
    progress.value = withRepeat(
      withTiming(0, { duration: duration / 2, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    return () => cancelAnimation(progress);
  }, [duration, paused, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: minOpacity + (1 - minOpacity) * progress.value,
  }));

  return (
    <View {...rest}>
      <Animated.View style={animatedStyle}>{children}</Animated.View>
    </View>
  );
}
