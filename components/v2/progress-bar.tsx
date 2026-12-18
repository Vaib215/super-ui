import { useCallback, useEffect, useRef } from 'react';
import Animated, {
  Easing,
  cancelAnimation,
  css,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { View, type ColorTokens, type ViewProps } from 'tamagui';

/** A 40%-wide segment sliding from off the left edge to off the right edge. */
const SLIDE = css.keyframes({
  from: { transform: [{ translateX: '-100%' }] },
  to: { transform: [{ translateX: '250%' }] },
});

export type ProgressBarProps = Omit<ViewProps, 'children'> & {
  /** Determinate progress, 0..1. Animates between values. */
  value?: number;
  /** Shows a looping segment instead of a value. */
  indeterminate?: boolean;
  /**
   * Timed mode: fills from 0 to 1 over this many milliseconds, then calls
   * `onComplete`. Restarts when the duration changes. Ignores `value`.
   */
  duration?: number;
  /** Pauses a timed fill (or the indeterminate loop) where it is. */
  paused?: boolean;
  /** Called once a timed fill reaches the end. */
  onComplete?: () => void;
  /** Bar height in px. */
  thickness?: number;
  /** Fill color. */
  color?: ColorTokens;
  /** Track color. */
  trackColor?: ColorTokens;
  /** Round the ends. Defaults to true. */
  rounded?: boolean;
  /** Milliseconds for value changes. */
  animationDuration?: number;
};

/**
 * Thin progress bar: a light grey rounded track with a colored fill.
 * Determinate with `value`, looping with `indeterminate`, or a self-running
 * fill with `duration` (e.g. a splash loader). The fill moves with transforms
 * only; the indeterminate loop is a CSS animation, so no JS runs per frame.
 */
export function ProgressBar({
  value = 0,
  indeterminate = false,
  duration,
  paused = false,
  onComplete,
  thickness = 4,
  color = 'blue10',
  trackColor = 'color4',
  rounded = true,
  animationDuration = 300,
  width = '100%',
  ...rest
}: ProgressBarProps) {
  const reducedMotion = useReducedMotion();
  const timed = duration != null && duration > 0;
  const showLoop = indeterminate && !timed;
  const clamped = Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), 1);

  const progress = useSharedValue(timed ? 0 : clamped);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });
  // Ignore a completion that lands after unmount.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const complete = useCallback(() => {
    if (mounted.current) onCompleteRef.current?.();
  }, []);

  // Determinate.
  useEffect(() => {
    if (timed || indeterminate) return;
    progress.set(
      reducedMotion
        ? clamped
        : withTiming(clamped, { duration: animationDuration, easing: Easing.out(Easing.cubic) }),
    );
    return () => cancelAnimation(progress);
  }, [timed, indeterminate, clamped, reducedMotion, animationDuration, progress]);

  // Timed: restart from 0 whenever the duration changes.
  useEffect(() => {
    if (!timed) return;
    progress.set(0);
  }, [timed, duration, progress]);

  useEffect(() => {
    if (!timed || paused) return;
    if (progress.get() >= 1) return;
    const remaining = (1 - progress.get()) * duration!;
    progress.set(
      withTiming(1, { duration: remaining, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(complete);
      }),
    );
    // Cancelling fires the callback with finished = false, so onComplete can't
    // run after a pause, a duration change or unmount.
    return () => cancelAnimation(progress);
  }, [timed, duration, paused, progress, complete]);

  // Determinate and timed fills: a full-width bar slid left, clipped by the
  // track. Keeps the rounded end intact, unlike scaleX, and avoids animating width.
  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: `${(progress.get() - 1) * 100}%` as const }],
  }));

  const radius = rounded ? thickness / 2 : 0;

  let fill;
  if (!showLoop) {
    fill = (
      <Animated.View
        style={[
          { width: '100%', height: '100%', borderRadius: radius, overflow: 'hidden' },
          fillStyle,
        ]}
      >
        <View flex={1} backgroundColor={color} />
      </Animated.View>
    );
  } else if (reducedMotion) {
    // No motion: a still, faded full-width fill says "working" without movement.
    fill = (
      <View
        width="100%"
        height="100%"
        borderRadius={radius}
        backgroundColor={color}
        opacity={0.35}
      />
    );
  } else {
    fill = (
      <Animated.View
        style={{
          width: '40%',
          height: '100%',
          borderRadius: radius,
          overflow: 'hidden',
          animationName: SLIDE,
          animationDuration: '1300ms',
          animationIterationCount: 'infinite',
          animationTimingFunction: 'ease-in-out',
          animationPlayState: paused ? 'paused' : 'running',
        }}
      >
        <View flex={1} backgroundColor={color} />
      </Animated.View>
    );
  }

  return (
    <View
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={showLoop || timed ? undefined : Math.round(clamped * 100)}
      aria-busy={showLoop || (timed && !paused)}
      width={width}
      height={thickness}
      borderRadius={radius}
      backgroundColor={trackColor}
      overflow="hidden"
      {...rest}
    >
      {fill}
    </View>
  );
}
