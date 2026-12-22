import { useCallback, useEffect, useImperativeHandle, useRef, type ReactNode, type Ref } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { StyleProp, ViewStyle } from 'react-native';
import { haptic } from '@/components/v2/haptics';

export type ShakeAxis = 'rotate' | 'x';
export type ShakeOrigin = 'center' | 'bottom' | 'top';

export type ShakeHandle = {
  /** Play one burst now. Restarts a burst that is already running. */
  shake: () => void;
  /** Stop and settle back to rest. */
  stop: () => void;
};

export type ShakeProps = {
  children: ReactNode;
  /**
   * Repeats bursts, resting `interval` ms between them, while true. Set it false to
   * only shake on demand through the ref.
   */
  playing?: boolean;
  /** Rest between bursts while `playing`, in ms. */
  interval?: number;
  /** Wait before the first burst, in ms. */
  delay?: number;
  /** Length of one burst, in ms. */
  duration?: number;
  /** Back-and-forth swings per burst. Each swing is a little smaller than the last. */
  count?: number;
  /** `rotate` wiggles around `origin` (attention); `x` slides side to side (an error). */
  axis?: ShakeAxis;
  /** Peak rotation in degrees (`axis="rotate"`). */
  angle?: number;
  /** Peak offset in px (`axis="x"`). */
  distance?: number;
  /** Multiplies `angle` / `distance`. */
  intensity?: number;
  /** Peak scale during a burst, for a small pop. `1` turns it off. */
  scale?: number;
  /** Pivot for `axis="rotate"`. `bottom` rocks like a bell on a table. */
  origin?: ShakeOrigin;
  /** Called on the JS thread after each burst ends. */
  onShakeEnd?: () => void;
  /**
   * Warning notification haptic at the first swing of each burst (native only).
   * Defaults to false, since shakes are often decorative; turn it on for a field
   * that was filled in wrong.
   */
  haptics?: boolean;
  /** Imperative `shake()` / `stop()`. */
  ref?: Ref<ShakeHandle>;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const ORIGINS: Record<ShakeOrigin, string> = {
  center: '50% 50%',
  bottom: '50% 100%',
  top: '50% 0%',
};

/**
 * Wiggles its children to draw the eye: a gift that wants opening, a bell with
 * news, a field that was filled in wrong. Runs on the UI thread with Reanimated,
 * stops on unmount, and stays still when the OS asks for reduced motion.
 */
export function Shake({
  children,
  playing = true,
  interval = 2000,
  delay = 0,
  duration = 600,
  count = 3,
  axis = 'rotate',
  angle = 12,
  distance = 8,
  intensity = 1,
  scale,
  origin = 'center',
  onShakeEnd,
  haptics = false,
  ref,
  style,
  testID,
}: ShakeProps) {
  const reducedMotion = useReducedMotion();
  const swing = useSharedValue(0);
  const pop = useSharedValue(0);
  const peakScale = scale ?? (axis === 'rotate' ? 1.06 : 1);
  const amplitude = (axis === 'rotate' ? angle : distance) * intensity;

  const onEndRef = useRef(onShakeEnd);
  useEffect(() => {
    onEndRef.current = onShakeEnd;
  });
  const ended = useCallback(() => onEndRef.current?.(), []);
  const buzz = useCallback(() => haptic.warning(), []);

  /** One burst as a sequence for each shared value; `rest` pads it out for looping. */
  const burst = useCallback(
    (rest: number, notify: boolean) => {
      const swings = Math.max(1, Math.round(count)) * 2;
      const step = duration / (swings + 1);
      const ease = { duration: step, easing: Easing.inOut(Easing.sin) };
      const steps = Array.from({ length: swings }, (_, i) =>
        // Alternate sides, decaying towards the end. The first swing's peak buzzes.
        withTiming(
          (i % 2 === 0 ? 1 : -1) * (1 - i / (swings + 1)),
          ease,
          i === 0 && haptics
            ? (finished?: boolean) => {
                'worklet';
                if (finished) scheduleOnRN(buzz);
              }
            : undefined,
        ),
      );
      const settle = withTiming(0, ease, (finished) => {
        'worklet';
        if (finished && notify) scheduleOnRN(ended);
      });
      const swingSeq =
        rest > 0
          ? withSequence(...steps, settle, withDelay(rest, withTiming(0, { duration: 0 })))
          : withSequence(...steps, settle);
      const edge = Math.min(120, duration * 0.2);
      const popSeq = withSequence(
        withTiming(1, { duration: edge, easing: Easing.out(Easing.quad) }),
        withDelay(
          Math.max(0, duration - edge * 2),
          withTiming(0, { duration: edge, easing: Easing.in(Easing.quad) }),
        ),
        ...(rest > 0 ? [withDelay(rest, withTiming(0, { duration: 0 }))] : []),
      );
      return { swingSeq, popSeq };
    },
    [count, duration, ended, haptics, buzz],
  );

  const stop = useCallback(() => {
    cancelAnimation(swing);
    cancelAnimation(pop);
    swing.set(withTiming(0, { duration: 120 }));
    pop.set(withTiming(0, { duration: 120 }));
  }, [swing, pop]);

  // Auto-play loop.
  useEffect(() => {
    if (!playing || reducedMotion) return;
    const { swingSeq, popSeq } = burst(interval, true);
    swing.set(withDelay(delay, withRepeat(swingSeq, -1, false)));
    pop.set(withDelay(delay, withRepeat(popSeq, -1, false)));
    return () => {
      cancelAnimation(swing);
      cancelAnimation(pop);
      swing.set(0);
      pop.set(0);
    };
  }, [playing, reducedMotion, burst, interval, delay, swing, pop]);

  // Unmount: nothing keeps running.
  useEffect(
    () => () => {
      cancelAnimation(swing);
      cancelAnimation(pop);
    },
    [swing, pop],
  );

  useImperativeHandle(
    ref,
    () => ({
      shake: () => {
        if (reducedMotion) {
          onEndRef.current?.();
          return;
        }
        const { swingSeq, popSeq } = burst(0, true);
        swing.set(swingSeq);
        pop.set(popSeq);
      },
      stop,
    }),
    [reducedMotion, burst, stop, swing, pop],
  );

  const animated = useAnimatedStyle(() => {
    const s = 1 + (peakScale - 1) * pop.get();
    const v = swing.get() * amplitude;
    return {
      transform:
        axis === 'x'
          ? [{ translateX: v }, { scale: s }]
          : [{ rotate: `${v}deg` }, { scale: s }],
    };
  });

  return (
    <Animated.View
      testID={testID}
      style={[{ alignSelf: 'flex-start', transformOrigin: ORIGINS[origin] }, style, animated]}
    >
      {children}
    </Animated.View>
  );
}
