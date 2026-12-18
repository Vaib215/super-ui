import { Check, Minus, X } from '@tamagui/lucide-icons-2';
import {
  memo,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  Extrapolation,
} from 'react-native-reanimated';
import { Text, View, XStack, YStack, type ColorTokens, type YStackProps } from 'tamagui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CELL_SPRING = { damping: 13, stiffness: 210, mass: 0.8 };
const IS_WEB = Platform.OS === 'web';
/** Native screen readers only treat a View as one element when it is `accessible`. */
const NATIVE_GROUP = IS_WEB ? {} : { accessible: true };

export type PeriodOutcome = 'positive' | 'negative' | 'empty';

export type Period = {
  /** Defaults to a month name by position: Jan, Feb, … */
  label?: string;
  outcome: PeriodOutcome;
};

export type PeriodTrackerHandle = {
  /** Hide every cell and reveal them again. */
  replay: () => void;
  /** Skip to the end. */
  finish: () => void;
};

type TallyLabel = string | ((count: number) => string);

export type PeriodTrackerProps = Omit<YStackProps, 'children'> & {
  /** One entry per cell. A bare outcome uses the default month label. */
  periods: (Period | PeriodOutcome)[];
  /** Cells per row. */
  columns?: number;
  /** Cell width divided by height. */
  cellAspectRatio?: number;
  /** Start revealing on mount. When false, cells wait for `ref.current.replay()`. */
  autoPlay?: boolean;
  /** Milliseconds between two cells. */
  interval?: number;
  /** Milliseconds before the first cell. */
  delay?: number;
  /** Set to false to show the final state without animating. */
  animated?: boolean;
  /** Called once every cell has been revealed. */
  onComplete?: () => void;
  /** Text after the positive count. A function gets the count, for plurals. */
  positiveLabel?: TallyLabel;
  negativeLabel?: TallyLabel;
  /** Show the tally rows under the card. */
  showTally?: boolean;
  /** Spoken outcome of each cell. */
  outcomeLabels?: Record<PeriodOutcome, string>;
  /** Word for the cells in the generated screen reader label, e.g. "months". */
  unitLabel?: string;
  /** Background of the grid card. */
  surfaceColor?: ColorTokens;
  /** Background of the tally box. */
  tallyColor?: ColorTokens;
  /** Fill of positive cells. */
  positiveColor?: ColorTokens;
  /** Icon, label and border of negative cells. */
  negativeColor?: ColorTokens;
  /** Background of negative cells. */
  negativeTint?: ColorTokens;
  /** Content above the grid, inside the card. */
  header?: ReactNode;
  ref?: Ref<PeriodTrackerHandle>;
};

const normalize = (p: Period | PeriodOutcome, i: number): Required<Period> =>
  typeof p === 'string'
    ? { label: MONTHS[i % 12], outcome: p }
    : { label: p.label ?? MONTHS[i % 12], outcome: p.outcome };

const tallyText = (label: TallyLabel, count: number) =>
  typeof label === 'function' ? label(count) : label;

export function PeriodTracker({
  periods: periodsProp,
  columns = 4,
  cellAspectRatio = 0.9,
  autoPlay = true,
  interval = 160,
  delay = 300,
  animated = true,
  onComplete,
  positiveLabel = 'positive',
  negativeLabel = 'negative',
  showTally = true,
  outcomeLabels = DEFAULT_OUTCOME_LABELS,
  unitLabel = 'periods',
  surfaceColor = 'color1',
  tallyColor = 'color2',
  positiveColor = 'blue9',
  negativeColor = 'red10',
  negativeTint = 'red2',
  header,
  ref,
  ...rest
}: PeriodTrackerProps) {
  const periods = useMemo(() => periodsProp.map(normalize), [periodsProp]);
  const count = periods.length;
  const reducedMotion = useReducedMotion();
  const instant = !animated || reducedMotion;

  // The only state the timer touches. Cells and tallies are memoised, so a tick
  // re-renders the cell that lands and the tally it bumps, not the whole grid.
  const [run, setRun] = useState(0);
  const [revealed, setRevealed] = useState(instant ? count : 0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (instant) {
      setRevealed(count);
      return;
    }
    if (!autoPlay && run === 0) return;
    setRevealed(0);
    let shown = 0;
    const tick = () => {
      shown += 1;
      setRevealed(shown);
      if (shown < count) timer.current = setTimeout(tick, interval);
    };
    timer.current = setTimeout(tick, delay);
    return () => clearTimeout(timer.current);
  }, [run, instant, autoPlay, count, interval, delay]);

  useImperativeHandle(ref, () => ({
    replay: () => setRun((r) => r + 1),
    finish: () => {
      clearTimeout(timer.current);
      setRevealed(count);
    },
  }));

  const { positives, negatives } = useMemo(() => {
    let positives = 0;
    let negatives = 0;
    for (let i = 0; i < revealed && i < count; i++) {
      if (periods[i].outcome === 'positive') positives++;
      else if (periods[i].outcome === 'negative') negatives++;
    }
    return { positives, negatives };
  }, [periods, revealed, count]);

  const positiveText = tallyText(positiveLabel, positives);
  const negativeText = tallyText(negativeLabel, negatives);
  const done = revealed >= count;
  const summary = `${positives} ${positiveText}, ${negatives} ${negativeText}`;

  // Screen readers get one generated description instead of 12 separate cells.
  const gridLabel = useMemo(() => {
    const head = done
      ? `${count} ${unitLabel}: ${summary}`
      : `${revealed} of ${count} ${unitLabel} shown: ${summary}`;
    const cells = periods
      .slice(0, revealed)
      .map((p) => `${p.label} ${outcomeLabels[p.outcome]}`)
      .join(', ');
    return cells ? `${head}. ${cells}` : head;
  }, [done, count, unitLabel, summary, revealed, periods, outcomeLabels]);

  // Announce the result once, when an animated reveal finishes. A static grid
  // is described by its label and needs no announcement.
  const [announcement, setAnnouncement] = useState('');
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });
  const completedRun = useRef(-1);
  useEffect(() => {
    if (count === 0 || revealed < count || completedRun.current === run) return;
    completedRun.current = run;
    onCompleteRef.current?.();
    if (instant) return;
    if (IS_WEB) setAnnouncement(summary);
    else AccessibilityInfo.announceForAccessibility(summary);
  }, [revealed, count, run, instant, summary]);
  useEffect(() => {
    if (revealed < count) setAnnouncement('');
  }, [revealed, count]);

  const rows = useMemo(() => {
    const out: { period: Required<Period>; index: number }[][] = [];
    periods.forEach((period, index) => {
      (out[Math.floor(index / columns)] ??= []).push({ period, index });
    });
    return out;
  }, [periods, columns]);

  return (
    <YStack width="100%" gap={12} {...rest}>
      <YStack
        borderRadius={20}
        borderWidth={1}
        borderColor="color4"
        backgroundColor={surfaceColor}
        padding={16}
        gap={12}
      >
        {header}
        <YStack role="img" aria-label={gridLabel} {...NATIVE_GROUP}>
          <YStack aria-hidden gap={8}>
            {rows.map((row, r) => (
              <XStack key={r} gap={8}>
                {row.map(({ period, index }) => (
                  <Cell
                    key={index}
                    label={period.label}
                    outcome={period.outcome}
                    revealed={index < revealed}
                    instant={instant}
                    aspectRatio={cellAspectRatio}
                    positiveColor={positiveColor}
                    negativeColor={negativeColor}
                    negativeTint={negativeTint}
                  />
                ))}
                {/* Keep cells in a short last row the same width. */}
                {Array.from({ length: columns - row.length }, (_, k) => (
                  <View key={`pad-${k}`} flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} />
                ))}
              </XStack>
            ))}
          </YStack>
        </YStack>
      </YStack>

      {showTally && (
        // The grid label already carries these counts, so the box is visual only.
        <YStack
          aria-hidden
          borderRadius={16}
          borderWidth={1}
          borderColor="color4"
          backgroundColor={tallyColor}
          paddingHorizontal={16}
        >
          <TallyRow count={positives} label={positiveText} instant={instant} />
          <View height={1} backgroundColor="color4" />
          <TallyRow count={negatives} label={negativeText} instant={instant} />
        </YStack>
      )}

      {IS_WEB ? (
        <Text aria-live="polite" role="status" style={VISUALLY_HIDDEN}>
          {announcement}
        </Text>
      ) : null}
    </YStack>
  );
}

const DEFAULT_OUTCOME_LABELS: Record<PeriodOutcome, string> = {
  positive: 'positive',
  negative: 'negative',
  empty: 'no data',
};

/** Read by screen readers, not drawn. */
const VISUALLY_HIDDEN = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
  borderWidth: 0,
} as const;

// ── Cell ─────────────────────────────────────────────────────────

const Cell = memo(function Cell({
  label,
  outcome,
  revealed,
  instant,
  aspectRatio,
  positiveColor,
  negativeColor,
  negativeTint,
}: {
  label: string;
  outcome: PeriodOutcome;
  revealed: boolean;
  instant: boolean;
  aspectRatio: number;
  positiveColor: ColorTokens;
  negativeColor: ColorTokens;
  negativeTint: ColorTokens;
}) {
  const progress = useSharedValue(revealed ? 1 : 0);

  useEffect(() => {
    if (!revealed || instant) progress.set(revealed ? 1 : 0);
    else progress.set(withSpring(1, CELL_SPRING));
  }, [revealed, instant, progress]);
  useEffect(() => () => cancelAnimation(progress), [progress]);

  const layerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.5], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: 0.72 + 0.28 * progress.get() }],
  }));
  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(progress.get(), [0.3, 1], [0, 1], Extrapolation.CLAMP) },
      { rotate: `${(1 - progress.get()) * -40}deg` },
    ],
  }));

  const look = {
    positive: {
      bg: positiveColor,
      border: positiveColor,
      fg: 'white',
      icon: <Check size={20} color="white" strokeWidth={3} />,
    },
    negative: {
      bg: negativeTint,
      border: negativeColor,
      fg: negativeColor,
      icon: <X size={18} color={negativeColor} strokeWidth={2.5} />,
    },
    empty: {
      bg: 'color1',
      border: 'color6',
      fg: 'color9',
      icon: <Minus size={16} color="color8" strokeWidth={2.5} />,
    },
  }[outcome];

  // Unrevealed cells are blank, so the card starts empty like the design.
  return (
    <View flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} aspectRatio={aspectRatio}>
      <Animated.View style={[StyleSheet.absoluteFill, layerStyle]}>
        <YStack
          flex={1}
          borderRadius={12}
          borderWidth={1}
          borderStyle={outcome === 'empty' ? 'dashed' : 'solid'}
          borderColor={look.border as ColorTokens}
          backgroundColor={look.bg as ColorTokens}
          ai="center"
          jc="center"
          gap={6}
        >
          <Animated.View style={[{ height: 20, justifyContent: 'center' }, iconStyle]}>
            {look.icon}
          </Animated.View>
          <Text fontSize={12} fontWeight="500" color={look.fg as ColorTokens} opacity={0.9}>
            {label}
          </Text>
        </YStack>
      </Animated.View>
    </View>
  );
});

// ── Tally ────────────────────────────────────────────────────────

const TallyRow = memo(function TallyRow({
  count,
  label,
  instant,
}: {
  count: number;
  label: string;
  instant: boolean;
}) {
  const bump = useSharedValue(1);
  const previous = useRef(count);

  useEffect(() => {
    const grew = count > previous.current;
    previous.current = count;
    if (!grew || instant) {
      bump.set(1);
      return;
    }
    bump.set(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: 220 })));
  }, [count, instant, bump]);
  useEffect(() => () => cancelAnimation(bump), [bump]);

  const numberStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.65 * bump.get(),
    transform: [{ translateY: (1 - bump.get()) * 8 }],
  }));

  return (
    <XStack paddingVertical={12} ai="center" gap={4}>
      <Animated.View style={numberStyle}>
        <Text fontSize={14} lineHeight="19px" color="color12" fontVariant={['tabular-nums']}>
          {count}
        </Text>
      </Animated.View>
      <Text fontSize={14} lineHeight="19px" color="color12">
        {label}
      </Text>
    </XStack>
  );
});
