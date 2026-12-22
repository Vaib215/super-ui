import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, type LayoutChangeEvent } from 'react-native';
import { haptic } from '@/components/v2/haptics';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Text, View, useTheme, type TextProps, type ViewProps } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export type SuccessCheckState = 'hidden' | 'shown' | 'compact';

/** Check drawn in a 100 × 100 box, with its length for the draw-in. */
const CHECK_PATH = 'M33.5 55.5 L41.5 64 L66.5 38.5';
const CHECK_LENGTH = 48;

const POP = { damping: 11, stiffness: 180, mass: 0.8 };
const MORPH = { damping: 24, stiffness: 200, mass: 1 };
/** How long each state takes to settle before `onDone` fires, in ms. */
const SETTLE: Record<SuccessCheckState, number> = { hidden: 220, shown: 950, compact: 550 };

/** Resolves a theme token (`blue10` or `$blue10`) to a raw color for SVG. */
function useColor(value: string) {
  const theme = useTheme() as Record<string, { val?: string } | undefined>;
  const key = value.startsWith('$') ? value.slice(1) : value;
  return theme[key]?.val ?? value;
}

export type SuccessCheckProps = Omit<ViewProps, 'children'> & {
  /** Controlled state. Pair with `onStateChange`. */
  state?: SuccessCheckState;
  defaultState?: SuccessCheckState;
  onStateChange?: (state: SuccessCheckState) => void;
  /** Called when the animation into a state has settled. */
  onDone?: (state: SuccessCheckState) => void;
  /** Collapse into the compact pill N milliseconds after `shown` settles. */
  collapseAfter?: number | false;
  /** Text under the check, and beside it once compact. Announced when the check appears. */
  label?: ReactNode;
  /** What screen readers announce when the check appears. Defaults to a string `label`, else "Success". */
  announcement?: string;
  /** Where the compact pill sits. `top` moves it up to the top edge of the component. */
  compactPosition?: 'center' | 'top';
  /** Play the entrance when first mounted. Set to false to start settled. */
  animateOnMount?: boolean;
  /** Circle diameter in px. */
  size?: number;
  /** Circle diameter in the compact pill. */
  compactSize?: number;
  /** Label font size. */
  labelSize?: number;
  /** Label font size in the compact pill. */
  compactLabelSize?: number;
  /** Circle fill. Theme token or color. */
  color?: string;
  /** Check stroke color. */
  checkColor?: string;
  /** Background of the compact pill. */
  pillColor?: ViewProps['backgroundColor'];
  /** Props for the label text. */
  labelProps?: TextProps;
  /**
   * Success notification haptic as the check draws in (native only). Fires each
   * time the check appears from `hidden`, not when it starts settled. Defaults to true.
   */
  haptics?: boolean;
};

export function SuccessCheck({
  state: stateProp,
  defaultState = 'shown',
  onStateChange,
  onDone,
  collapseAfter = false,
  label,
  announcement,
  compactPosition = 'center',
  animateOnMount = true,
  size = 76,
  compactSize = 22,
  labelSize = 24,
  compactLabelSize = 15,
  color = 'blue10',
  checkColor = '#ffffff',
  pillColor = 'color3',
  labelProps,
  haptics = true,
  ...rest
}: SuccessCheckProps) {
  const [inner, setInner] = useState(defaultState);
  const state = stateProp ?? inner;
  const reducedMotion = useReducedMotion();
  const fill = useColor(color);
  const stroke = useColor(checkColor);

  const [stageH, setStageH] = useState(0);
  const [labelW, setLabelW] = useState(0);

  const hasLabel = label != null && label !== false && label !== '';
  const lineH = Math.round(labelSize * 1.3);
  const gap = Math.round(size * 0.22);
  const expandedH = size + (hasLabel ? gap + lineH : 0);

  // Compact pill geometry.
  const pillH = compactSize + 12;
  const padL = 6;
  const padR = hasLabel ? 14 : 6;
  const pillGap = 8;
  const labelScale = compactLabelSize / labelSize;
  const compactLabelW = labelW * labelScale;
  const pillW = padL + compactSize + (hasLabel ? pillGap + compactLabelW : 0) + padR;

  // Positions relative to the centre of the component.
  const circleY = -expandedH / 2 + size / 2;
  const labelY = expandedH / 2 - lineH / 2;
  const circleCX = -pillW / 2 + padL + compactSize / 2;
  const labelCX = -pillW / 2 + padL + compactSize + pillGap + compactLabelW / 2;
  const lift = compactPosition === 'top' && stageH > 0 ? -(stageH / 2 - pillH / 2) : 0;

  const start = animateOnMount ? 'hidden' : state;
  const pop = useSharedValue(start === 'hidden' ? 0 : 1);
  const draw = useSharedValue(start === 'hidden' ? 0 : 1);
  const text = useSharedValue(start === 'hidden' ? 0 : 1);
  const compact = useSharedValue(start === 'compact' ? 1 : 0);

  useEffect(() => {
    const visible = state !== 'hidden' ? 1 : 0;
    const isCompact = state === 'compact' ? 1 : 0;
    if (reducedMotion) {
      const fade = { duration: 150 };
      pop.set(withTiming(visible, fade));
      draw.set(visible);
      text.set(withTiming(visible, fade));
      compact.set(withTiming(isCompact, fade));
      return;
    }
    if (!visible) {
      pop.set(withTiming(0, { duration: 200 }));
      text.set(withTiming(0, { duration: 150 }));
      draw.set(withTiming(0, { duration: 150 }));
      compact.set(withTiming(0, { duration: 200 }));
      return;
    }
    const fromHidden = pop.get() < 0.5;
    pop.set(withSpring(1, POP));
    draw.set(
      withDelay(
        fromHidden ? 160 : 0,
        withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) }),
      ),
    );
    text.set(withDelay(fromHidden ? 420 : 0, withTiming(1, { duration: 320 })));
    compact.set(withDelay(isCompact && fromHidden ? 600 : 0, withSpring(isCompact, MORPH)));
  }, [state, reducedMotion, pop, draw, text, compact]);

  // Success haptic as the stroke starts drawing (after the pop's 160ms lead-in).
  const wasVisible = useRef(start !== 'hidden');
  useEffect(() => {
    const shown = state !== 'hidden';
    const appearing = shown && !wasVisible.current;
    wasVisible.current = shown;
    if (!appearing || !haptics) return;
    const timer = setTimeout(() => haptic.success(), reducedMotion ? 0 : 160);
    return () => clearTimeout(timer);
  }, [state, reducedMotion, haptics]);

  // Settle callbacks and the automatic collapse.
  const callbacks = useRef({ onDone, onStateChange });
  useEffect(() => {
    callbacks.current = { onDone, onStateChange };
  });
  useEffect(() => {
    const wait = reducedMotion ? 160 : SETTLE[state] + (state === 'compact' ? 300 : 0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(
      setTimeout(() => {
        callbacks.current.onDone?.(state);
        if (state === 'shown' && collapseAfter !== false) {
          timers.push(
            setTimeout(() => {
              if (stateProp === undefined) setInner('compact');
              callbacks.current.onStateChange?.('compact');
            }, collapseAfter),
          );
        }
      }, wait),
    );
    return () => timers.forEach(clearTimeout);
  }, [state, collapseAfter, reducedMotion, stateProp]);

  // Announce once each time the check appears. The live region renders empty
  // first and is filled once the check starts drawing, so web screen readers
  // pick up the change; hiding empties it again.
  const visible = state !== 'hidden';
  const spoken =
    announcement ??
    (typeof label === 'string' || typeof label === 'number' ? String(label) : 'Success');
  const [announced, setAnnounced] = useState('');
  const liveText = visible ? announced : '';
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setAnnounced(spoken);
      // iOS has no live regions.
      if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(spoken);
    }, reducedMotion ? 0 : 160);
    return () => clearTimeout(timer);
  }, [visible, spoken, reducedMotion]);

  const circleStyle = useAnimatedStyle(() => {
    const c = compact.get();
    return {
      opacity: Math.min(pop.get() * 1.5, 1),
      transform: [
        { translateX: interpolate(c, [0, 1], [0, circleCX]) },
        { translateY: interpolate(c, [0, 1], [circleY, lift]) },
        { scale: pop.get() * interpolate(c, [0, 1], [1, compactSize / size]) },
      ],
    };
  });
  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - draw.get()),
  }));
  const labelStyle = useAnimatedStyle(() => {
    const c = compact.get();
    return {
      opacity: text.get(),
      transform: [
        { translateX: interpolate(c, [0, 1], [0, labelCX]) },
        { translateY: interpolate(c, [0, 1], [labelY, lift]) + (1 - text.get()) * 8 },
        { scale: interpolate(c, [0, 1], [1, labelScale]) },
      ],
    };
  });
  const pillStyle = useAnimatedStyle(() => {
    const c = compact.get();
    return {
      opacity: Math.min(c * 1.4, 1) * pop.get(),
      transform: [{ translateY: lift }, { scaleX: 0.7 + 0.3 * c }, { scaleY: 0.85 + 0.15 * c }],
    };
  });

  const LABEL_BOX = 600;

  return (
    <View
      width="100%"
      minHeight={expandedH + 16}
      onLayout={(e) => setStageH(e.nativeEvent.layout.height)}
      {...rest}
    >
      {/* Visually hidden status text; the drawing below is hidden from screen readers. */}
      <View
        role="status"
        aria-live="polite"
        position="absolute"
        width={1}
        height={1}
        overflow="hidden"
        opacity={0}
        pointerEvents="none"
      >
        <Text fontSize={1}>{liveText}</Text>
      </View>
      <View position="absolute" left="50%" top="50%" width={0} height={0} aria-hidden>
        {hasLabel && (
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: -pillW / 2,
                top: -pillH / 2,
                width: pillW,
                height: pillH,
                borderRadius: pillH / 2,
                overflow: 'hidden',
              },
              pillStyle,
            ]}
          >
            <View flex={1} backgroundColor={pillColor} />
          </Animated.View>
        )}
        <Animated.View
          style={[
            {
              position: 'absolute',
              left: -size / 2,
              top: -size / 2,
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: fill,
            },
            circleStyle,
          ]}
        >
          <Svg width={size} height={size} viewBox="0 0 100 100">
            <AnimatedPath
              d={CHECK_PATH}
              stroke={stroke}
              strokeWidth={3.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray={CHECK_LENGTH}
              animatedProps={checkProps}
            />
          </Svg>
        </Animated.View>
        {hasLabel && (
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: -LABEL_BOX / 2,
                top: -lineH / 2,
                width: LABEL_BOX,
                height: lineH,
                alignItems: 'center',
                justifyContent: 'center',
              },
              labelStyle,
            ]}
          >
            <Text
              fontSize={labelSize}
              lineHeight={`${lineH}px`}
              color="color12"
              numberOfLines={1}
              {...labelProps}
            >
              {label}
            </Text>
          </Animated.View>
        )}
        {hasLabel && (
          // Measured outside the scaled label, since web reports transformed sizes.
          <View
            position="absolute"
            left={-LABEL_BOX / 2}
            top={0}
            width={LABEL_BOX}
            alignItems="center"
            opacity={0}
            pointerEvents="none"
          >
            <Text
              fontSize={labelSize}
              lineHeight={`${lineH}px`}
              numberOfLines={1}
              onLayout={(e: LayoutChangeEvent) => setLabelW(e.nativeEvent.layout.width)}
              {...labelProps}
            >
              {label}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
