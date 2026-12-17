import { useEffect, useMemo, useRef, useState } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { Text, View, XStack, type TextProps, type XStackProps } from 'tamagui';

export type SlidingNumberProps = Omit<XStackProps, 'children'> & {
  /** Numeric value drives the ticker. Strings are shown as-is (no auto slide direction). */
  value: number | string;
  fontSize?: number;
  fontWeight?: TextProps['fontWeight'];
  /** Tamagui token (e.g. `color12`) or raw color. */
  color?: string;
  fontFamily?: string;
  /** Formatter for numeric values. Defaults to `String(value)`. */
  format?: (value: number) => string;
  /** Prepended to the formatted body (e.g. `'+$'`). */
  prefix?: string;
  /** Appended to the formatted body. */
  suffix?: string;
  /** Per-character slide duration in ms. */
  duration?: number;
  /** ms between adjacent changed characters starting their slide. */
  stagger?: number;
  /** Which end animates first. Defaults to `'right'` — the rightmost changed digit moves first. */
  staggerFrom?: 'right' | 'left';
  /** Edge new characters slide in from. `'auto'` picks `'bottom'` when the numeric value grows, `'top'` when it shrinks. */
  slideFrom?: 'top' | 'bottom' | 'auto';
};

const DEFAULT_DURATION = 500;
const DEFAULT_STAGGER = 60;

function toBody(value: number | string, format?: (v: number) => string) {
  if (typeof value === 'string') return value;
  return format ? format(value) : String(value);
}

function toNumeric(value: number | string): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const n = Number(String(value).replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

// Right-align previous chars onto the current index space.
function rightAlign(curr: string[], prev: string[]): (string | undefined)[] {
  const out: (string | undefined)[] = new Array(curr.length).fill(undefined);
  for (let j = 0; j < prev.length; j++) {
    const posFromRight = prev.length - 1 - j;
    const currIdx = curr.length - 1 - posFromRight;
    if (currIdx >= 0) out[currIdx] = prev[j];
  }
  return out;
}

export function SlidingNumber({
  value,
  fontSize = 28,
  fontWeight = '600',
  color = 'color12',
  fontFamily,
  format,
  prefix,
  suffix,
  duration = DEFAULT_DURATION,
  stagger = DEFAULT_STAGGER,
  staggerFrom = 'right',
  slideFrom = 'auto',
  ...rest
}: SlidingNumberProps) {
  const formatted = useMemo(
    () => `${prefix ?? ''}${toBody(value, format)}${suffix ?? ''}`,
    [value, format, prefix, suffix]
  );

  const initialChars = useMemo(() => formatted.split(''), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [currChars, setCurrChars] = useState<string[]>(initialChars);
  const [prevChars, setPrevChars] = useState<string[]>(initialChars);

  const prevFormattedRef = useRef<string>(formatted);
  const prevNumericRef = useRef<number | null>(toNumeric(value));
  const [direction, setDirection] = useState<'top' | 'bottom'>(
    slideFrom === 'auto' ? 'bottom' : slideFrom
  );

  useEffect(() => {
    if (formatted === prevFormattedRef.current) return;

    const nextChars = formatted.split('');
    setPrevChars(currChars);
    setCurrChars(nextChars);

    const nextNumeric = toNumeric(value);
    if (slideFrom === 'auto') {
      if (nextNumeric != null && prevNumericRef.current != null) {
        setDirection(nextNumeric >= prevNumericRef.current ? 'bottom' : 'top');
      }
    } else {
      setDirection(slideFrom);
    }

    prevFormattedRef.current = formatted;
    prevNumericRef.current = nextNumeric;
  }, [formatted, value, slideFrom, currChars]);

  const alignedPrev = useMemo(
    () => rightAlign(currChars, prevChars),
    [currChars, prevChars]
  );

  const delays = useMemo(() => {
    const changed: number[] = [];
    for (let i = 0; i < currChars.length; i++) {
      if (alignedPrev[i] !== currChars[i]) changed.push(i);
    }
    changed.sort(staggerFrom === 'right' ? (a, b) => b - a : (a, b) => a - b);
    const map: Record<number, number> = {};
    changed.forEach((idx, order) => {
      map[idx] = order * stagger;
    });
    return map;
  }, [currChars, alignedPrev, staggerFrom, stagger]);

  const cellHeight = Math.round(fontSize * 1.2);

  return (
    <XStack ai="center" {...rest}>
      {currChars.map((ch, i) => {
        const prevCh = alignedPrev[i];
        const changed = prevCh !== ch;
        return (
          <SlidingCell
            key={i}
            char={ch}
            prevChar={prevCh}
            changed={changed}
            delay={delays[i] ?? 0}
            duration={duration}
            slideFrom={direction}
            fontSize={fontSize}
            fontWeight={fontWeight}
            color={color}
            fontFamily={fontFamily}
            cellHeight={cellHeight}
          />
        );
      })}
    </XStack>
  );
}

type SlidingCellProps = {
  char: string;
  prevChar?: string;
  changed: boolean;
  delay: number;
  duration: number;
  slideFrom: 'top' | 'bottom';
  fontSize: number;
  fontWeight: TextProps['fontWeight'];
  color: string;
  fontFamily?: string;
  cellHeight: number;
};

function SlidingCell({
  char,
  prevChar,
  changed,
  delay,
  duration,
  slideFrom,
  fontSize,
  fontWeight,
  color,
  fontFamily,
  cellHeight,
}: SlidingCellProps) {
  const progress = useSharedValue(1);
  const lastCharRef = useRef(char);

  // Reset progress *during* render so the first paint after a change already
  // shows the animation start (prev char in place), not the settled state.
  // Doing this in useEffect leaves one frame where the new char pops in place
  // before snapping back — reads as a flash / shake.
  if (lastCharRef.current !== char) {
    progress.value = changed ? 0 : 1;
    lastCharRef.current = char;
  }

  useEffect(() => {
    if (!changed) return;
    progress.value = withDelay(
      delay,
      withTiming(1, {
        duration,
        easing: Easing.bezier(0.32, 0.72, 0, 1),
      })
    );
  }, [char, changed, delay, duration, progress]);

  const sign = slideFrom === 'bottom' ? 1 : -1;

  const newCharStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sign * cellHeight * (1 - progress.value) }],
    opacity: progress.value,
  }));

  const oldCharStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -sign * cellHeight * progress.value }],
    opacity: 1 - progress.value,
  }));

  // Tamagui 3 reads a bare number as a multiplier, so spell out px.
  const lineHeight = `${cellHeight}px` as const;
  const textStyle = {
    fontSize,
    fontWeight,
    fontFamily,
    fontVariant: ['tabular-nums' as const],
  };

  // Single stable DOM structure whether or not the cell is currently animating.
  // Toggling between two different layouts on every value change caused a
  // re-parent that could visually shift the character.
  return (
    <View height={cellHeight} overflow="hidden" position="relative">
      <View o={0}>
        <Text col={color} lineHeight={lineHeight} style={textStyle} userSelect="none">
          {char || ' '}
        </Text>
      </View>
      {changed && prevChar !== undefined ? (
        <Animated.View
          pointerEvents="none"
          style={[
            { position: 'absolute', left: 0, right: 0, top: 0, alignItems: 'center' },
            oldCharStyle,
          ]}
        >
          <Text col={color} lineHeight={lineHeight} style={textStyle} userSelect="none">
            {prevChar}
          </Text>
        </Animated.View>
      ) : null}
      <Animated.View
        pointerEvents="none"
        style={[
          { position: 'absolute', left: 0, right: 0, top: 0, alignItems: 'center' },
          newCharStyle,
        ]}
      >
        <Text col={color} lineHeight={lineHeight} style={textStyle} userSelect="none">
          {char}
        </Text>
      </Animated.View>
    </View>
  );
}
