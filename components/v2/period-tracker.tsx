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
  withSpring,
  withTiming,
  Easing,
  Extrapolation,
} from 'react-native-reanimated';
import { Text, View, XStack, YStack, type ColorTokens, type TextProps, type YStackProps } from 'tamagui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CELL_SPRING = { damping: 13, stiffness: 210, mass: 0.8 };
const IS_WEB = Platform.OS === 'web';
/** Native screen readers only treat a View as one element when it is `accessible`. */
const NATIVE_GROUP = IS_WEB ? {} : { accessible: true };

export type PeriodOutcome = 'positive' | 'negative' | 'empty';

export type Period = {
  /** Defaults to `monthLabels[(startMonth + index) % 12]`. */
  label?: string;
  outcome: PeriodOutcome;
  /** Replaces the bottom row of this cell (card variant). */
  caption?: ReactNode;
};

export type PeriodTrackerHandle = {
  /** Hide every cell and reveal them again. */
  replay: () => void;
  /** Skip to the end. */
  finish: () => void;
};

type TallyLabel = string | ((count: number) => string);
/** A string or node, or a function of the final count. Shown once every cell has landed. */
type TallyNote = ReactNode | ((count: number) => ReactNode);
/** Theme token or any CSS colour, e.g. `"blue10"` or `"#0164FD"`. */
type Color = ColorTokens | (string & {});

export type PeriodTrackerProps = Omit<YStackProps, 'children'> & {
  /** One entry per cell. A bare outcome uses the default month label. */
  periods: (Period | PeriodOutcome)[];
  /**
   * `card` (default): white cards with the month on top and, at the bottom, a coin with a
   * running count on positive cells or a caption on negative ones.
   * `solid`: filled cells with a check or a cross and the month underneath.
   */
  variant?: 'card' | 'solid';
  /** Cells per row. */
  columns?: number;
  /** Cell width divided by height. Overrides `cellHeight`. Solid cells default to 0.9. */
  cellAspectRatio?: number;
  /** Fixed cell height for the card variant. */
  cellHeight?: number;
  /** Twelve labels used when a period has none. */
  monthLabels?: string[];
  /** Index into `monthLabels` for the first cell (0 = the first label). */
  startMonth?: number;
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

  /** Card variant: the coin before the running count on positive cells. Pass null to hide it. */
  coin?: ReactNode;
  /** Card variant: show the running count of positive cells. */
  showCount?: boolean;
  /** Card variant: formats the running count. */
  formatCount?: (count: number) => string;
  /** Card variant: bottom row of negative cells, e.g. "Free". */
  negativeCaption?: ReactNode;
  /** Card variant: bottom row of empty cells. */
  emptyCaption?: ReactNode;

  /** Legend labels. Omit to hide the legend. */
  legend?: { positive?: ReactNode; negative?: ReactNode; empty?: ReactNode };
  /** Legend above or below the grid, inside the card. */
  legendPosition?: 'top' | 'bottom';

  /** Text after the positive count. A function gets the count, for plurals. */
  positiveLabel?: TallyLabel;
  negativeLabel?: TallyLabel;
  /** Right-hand note on the positive tally row, e.g. "Done in 16 months". */
  positiveNote?: TallyNote;
  /** Right-hand note on the negative tally row, e.g. "On us · free". */
  negativeNote?: TallyNote;
  /** Show the tally card under the grid card. */
  showTally?: boolean;

  /** Spoken outcome of each cell. */
  outcomeLabels?: Record<PeriodOutcome, string>;
  /** Word for the cells in the generated screen reader label, e.g. "months". */
  unitLabel?: string;
  /** Font for every label, count and note, e.g. "Figtree" or a font token. */
  fontFamily?: string;

  /** Background of the grid card. */
  surfaceColor?: Color;
  /** Background of the tally card. */
  tallyColor?: Color;
  /** Card variant: coin symbol and legend swatch. Solid variant: cell fill. */
  positiveColor?: Color;
  /** Card variant: coin background. */
  positiveTint?: Color;
  /** Solid variant: icon, label and border of negative cells. Card variant: negative note (defaults to positiveColor). */
  negativeColor?: Color;
  /** Solid variant: background of negative cells. Card variant: negative legend swatch. */
  negativeTint?: Color;
  /** Content above the grid, inside the card. */
  header?: ReactNode;
  ref?: Ref<PeriodTrackerHandle>;
};

type Normalized = { label: string; outcome: PeriodOutcome; caption?: ReactNode };

const normalize = (
  p: Period | PeriodOutcome,
  i: number,
  labels: string[],
  start: number,
): Normalized => {
  const fallback = labels[(start + i) % labels.length];
  return typeof p === 'string'
    ? { label: fallback, outcome: p }
    : { label: p.label ?? fallback, outcome: p.outcome, caption: p.caption };
};

const tallyText = (label: TallyLabel, count: number) =>
  typeof label === 'function' ? label(count) : label;

const noteContent = (note: TallyNote, count: number): ReactNode =>
  typeof note === 'function' ? note(count) : note;

export function PeriodTracker({
  periods: periodsProp,
  variant = 'card',
  columns = 4,
  cellAspectRatio,
  cellHeight = 54,
  monthLabels = MONTHS,
  startMonth = 0,
  autoPlay = true,
  interval = 160,
  delay = 300,
  animated = true,
  onComplete,
  coin = '₹',
  showCount = true,
  formatCount = String,
  negativeCaption,
  emptyCaption,
  legend,
  legendPosition = 'bottom',
  positiveLabel = 'positive',
  negativeLabel = 'negative',
  positiveNote,
  negativeNote,
  showTally = true,
  outcomeLabels = DEFAULT_OUTCOME_LABELS,
  unitLabel = 'periods',
  fontFamily,
  surfaceColor = 'color1',
  tallyColor = 'color2',
  positiveColor,
  positiveTint = 'blue3',
  negativeColor,
  negativeTint,
  header,
  ref,
  ...rest
}: PeriodTrackerProps) {
  const solid = variant === 'solid';
  const periods = useMemo(
    () => periodsProp.map((p, i) => normalize(p, i, monthLabels, startMonth)),
    [periodsProp, monthLabels, startMonth],
  );
  const count = periods.length;
  const reducedMotion = useReducedMotion();
  const instant = !animated || reducedMotion;
  const font = fontFamily as FontFamily;

  // Memoised so the memoised cells keep their props between ticks.
  const colors = useMemo<Palette>(() => {
    const positive = (positiveColor ?? (solid ? 'blue9' : 'blue10')) as ColorTokens;
    return {
      positive,
      positiveTint: positiveTint as ColorTokens,
      // Card variant: the negative note shares the accent unless told otherwise.
      negative: (negativeColor ?? (solid ? 'red10' : positive)) as ColorTokens,
      negativeTint: (negativeTint ?? (solid ? 'red2' : 'color2')) as ColorTokens,
    };
  }, [solid, positiveColor, positiveTint, negativeColor, negativeTint]);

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

  // Screen readers get one generated description instead of a cell each.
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

  // Rows, plus the running count each positive cell shows (1, 2, 3 … skipping losses).
  const rows = useMemo(() => {
    const out: { period: Normalized; index: number; tally: number }[][] = [];
    let tally = 0;
    periods.forEach((period, index) => {
      if (period.outcome === 'positive') tally++;
      (out[Math.floor(index / columns)] ??= []).push({ period, index, tally });
    });
    return out;
  }, [periods, columns]);

  const totals = useMemo(() => {
    let p = 0;
    let n = 0;
    for (const period of periods) {
      if (period.outcome === 'positive') p++;
      else if (period.outcome === 'negative') n++;
    }
    return { p, n };
  }, [periods]);

  const ratio = cellAspectRatio ?? (solid ? 0.9 : undefined);
  const legendNode = legend ? (
    <Fade visible={revealed > 0} instant={instant}>
      <Legend legend={legend} colors={colors} solid={solid} font={font} />
    </Fade>
  ) : null;

  return (
    <YStack width="100%" gap={12} {...rest}>
      <YStack
        borderRadius={18}
        borderWidth={1}
        borderColor="color4"
        backgroundColor={surfaceColor as ColorTokens}
        padding={14}
        gap={12}
      >
        {header}
        {legendPosition === 'top' ? legendNode : null}
        <YStack role="img" aria-label={gridLabel} {...NATIVE_GROUP}>
          <YStack aria-hidden gap={8}>
            {rows.map((row, r) => (
              <XStack key={r} gap={8}>
                {row.map(({ period, index, tally }) => (
                  <Cell
                    key={index}
                    solid={solid}
                    label={period.label}
                    outcome={period.outcome}
                    caption={
                      period.caption !== undefined
                        ? period.caption
                        : period.outcome === 'negative'
                          ? negativeCaption
                          : period.outcome === 'empty'
                            ? emptyCaption
                            : undefined
                    }
                    countText={showCount && period.outcome === 'positive' ? formatCount(tally) : null}
                    coin={coin}
                    revealed={index < revealed}
                    instant={instant}
                    aspectRatio={ratio}
                    height={cellHeight}
                    colors={colors}
                    font={font}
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
        {legendPosition === 'bottom' ? legendNode : null}
      </YStack>

      {showTally && (
        // The grid label already carries these counts, so the card is visual only.
        <YStack
          aria-hidden
          borderRadius={16}
          borderWidth={1}
          borderColor="color4"
          backgroundColor={tallyColor as ColorTokens}
        >
          <TallyRow
            count={positives}
            label={positiveText}
            note={positiveNote == null ? null : noteContent(positiveNote, totals.p)}
            noteColor="color9"
            noteWeight="400"
            done={done}
            instant={instant}
            font={font}
          />
          <View height={1} marginHorizontal={16} backgroundColor="color4" />
          <TallyRow
            count={negatives}
            label={negativeText}
            note={negativeNote == null ? null : noteContent(negativeNote, totals.n)}
            noteColor={colors.negative}
            noteWeight="600"
            done={done}
            instant={instant}
            font={font}
          />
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

type FontFamily = TextProps['fontFamily'];

type Palette = {
  positive: ColorTokens;
  positiveTint: ColorTokens;
  negative: ColorTokens;
  negativeTint: ColorTokens;
};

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

// ── Fade ─────────────────────────────────────────────────────────

/** Fades its children in on the UI thread once `visible` turns true. */
function Fade({
  visible,
  instant,
  duration = 280,
  children,
}: {
  visible: boolean;
  instant: boolean;
  duration?: number;
  children: ReactNode;
}) {
  const opacity = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    const to = visible ? 1 : 0;
    opacity.set(instant || !visible ? to : withTiming(to, { duration }));
  }, [visible, instant, duration, opacity]);
  useEffect(() => () => cancelAnimation(opacity), [opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

// ── Legend ───────────────────────────────────────────────────────

function Legend({
  legend,
  colors,
  solid,
  font,
}: {
  legend: NonNullable<PeriodTrackerProps['legend']>;
  colors: Palette;
  solid: boolean;
  font: FontFamily;
}) {
  const items = (
    [
      ['positive', legend.positive],
      ['negative', legend.negative],
      ['empty', legend.empty],
    ] as const
  ).filter(([, label]) => label != null);

  return (
    <XStack aria-hidden flexWrap="wrap" ai="center" columnGap={14} rowGap={6}>
      {items.map(([outcome, label]) => (
        <XStack key={outcome} ai="center" gap={6}>
          <View
            width={9}
            height={9}
            borderRadius={3}
            borderWidth={1}
            borderStyle={outcome === 'positive' ? 'solid' : 'dashed'}
            borderColor={outcome === 'negative' && solid ? colors.negative : 'color5'}
            backgroundColor={
              outcome === 'positive' ? colors.positive : outcome === 'negative' ? colors.negativeTint : 'color1'
            }
          />
          {typeof label === 'string' ? (
            <Text fontFamily={font} fontSize={11} lineHeight="14px" color="color11">
              {label}
            </Text>
          ) : (
            label
          )}
        </XStack>
      ))}
    </XStack>
  );
}

// ── Cell ─────────────────────────────────────────────────────────

const Cell = memo(function Cell({
  solid,
  label,
  outcome,
  caption,
  countText,
  coin,
  revealed,
  instant,
  aspectRatio,
  height,
  colors,
  font,
}: {
  solid: boolean;
  label: string;
  outcome: PeriodOutcome;
  caption: ReactNode;
  countText: string | null;
  coin: ReactNode;
  revealed: boolean;
  instant: boolean;
  aspectRatio: number | undefined;
  height: number;
  colors: Palette;
  font: FontFamily;
}) {
  const progress = useSharedValue(revealed ? 1 : 0);

  useEffect(() => {
    if (!revealed || instant) progress.set(revealed ? 1 : 0);
    else progress.set(withSpring(1, CELL_SPRING));
  }, [revealed, instant, progress]);
  useEffect(() => () => cancelAnimation(progress), [progress]);

  // Card cells grow out of a smaller card sitting a little low, as in the design.
  const layerStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: interpolate(p, [0, 0.5], [0, 1], Extrapolation.CLAMP),
      transform: solid
        ? [{ scale: 0.72 + 0.28 * p }]
        : [{ translateY: (1 - p) * 10 }, { scale: 0.55 + 0.45 * p }],
    };
  });
  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.55, 1], [0, 1], Extrapolation.CLAMP),
  }));
  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(progress.get(), [0.3, 1], [0, 1], Extrapolation.CLAMP) },
      { rotate: `${(1 - progress.get()) * -40}deg` },
    ],
  }));

  const size = aspectRatio ? { aspectRatio } : { height };

  if (solid) {
    const look = {
      positive: {
        bg: colors.positive,
        border: colors.positive,
        fg: 'white',
        icon: <Check size={20} color="white" strokeWidth={3} />,
      },
      negative: {
        bg: colors.negativeTint,
        border: colors.negative,
        fg: colors.negative,
        icon: <X size={18} color={colors.negative} strokeWidth={2.5} />,
      },
      empty: {
        bg: 'color1',
        border: 'color6',
        fg: 'color9',
        icon: <Minus size={16} color="color8" strokeWidth={2.5} />,
      },
    }[outcome];

    // Unrevealed cells are blank, so the card starts empty.
    return (
      <View flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} {...size}>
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
            <Text fontFamily={font} fontSize={12} fontWeight="500" color={look.fg as ColorTokens} opacity={0.9}>
              {label}
            </Text>
          </YStack>
        </Animated.View>
      </View>
    );
  }

  return (
    <View flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} {...size}>
      <Animated.View style={[StyleSheet.absoluteFill, layerStyle]}>
        <YStack
          flex={1}
          borderRadius={11}
          borderWidth={1}
          borderStyle={outcome === 'empty' ? 'dashed' : 'solid'}
          borderColor="color5"
          backgroundColor="color1"
          paddingTop={7}
          paddingHorizontal={9}
          paddingBottom={9}
          jc="space-between"
        >
          <Text fontFamily={font} fontSize={11} lineHeight="14px" fontWeight="500" color="color11" numberOfLines={1}>
            {label}
          </Text>
          <Animated.View style={contentStyle}>
            {countText != null ? (
              <XStack ai="center" jc="space-between" gap={4}>
                {coin == null ? (
                  <View />
                ) : typeof coin === 'string' ? (
                  <View
                    width={16}
                    height={16}
                    borderRadius={99}
                    backgroundColor={colors.positiveTint}
                    ai="center"
                    jc="center"
                  >
                    <Text fontFamily={font} fontSize={10} lineHeight="12px" fontWeight="600" color={colors.positive}>
                      {coin}
                    </Text>
                  </View>
                ) : (
                  coin
                )}
                <Text
                  fontFamily={font}
                  fontSize={12}
                  lineHeight="14px"
                  fontWeight="600"
                  color="color12"
                  fontVariant={['tabular-nums']}
                >
                  {countText}
                </Text>
              </XStack>
            ) : typeof caption === 'string' ? (
              <Text fontFamily={font} fontSize={10} lineHeight="12px" fontWeight="500" color="color9" numberOfLines={1}>
                {caption}
              </Text>
            ) : (
              caption ?? null
            )}
          </Animated.View>
        </YStack>
      </Animated.View>
    </View>
  );
});

// ── Tally ────────────────────────────────────────────────────────

const TallyRow = memo(function TallyRow({
  count,
  label,
  note,
  noteColor,
  noteWeight,
  done,
  instant,
  font,
}: {
  count: number;
  label: string;
  note: ReactNode;
  noteColor: ColorTokens;
  noteWeight: '400' | '600';
  done: boolean;
  instant: boolean;
  font: FontFamily;
}) {
  return (
    <XStack paddingVertical={11} paddingHorizontal={16} ai="center" jc="space-between" gap={12}>
      <XStack ai="center" gap={4} flexShrink={1}>
        <RollingNumber value={count} instant={instant} font={font} />
        <Text fontFamily={font} fontSize={14} lineHeight="20px" fontWeight="500" color="color12" numberOfLines={1}>
          {label}
        </Text>
      </XStack>
      {note != null ? (
        <Fade visible={done} instant={instant}>
          {typeof note === 'string' ? (
            <Text
              fontFamily={font}
              fontSize={14}
              lineHeight="20px"
              fontWeight={noteWeight}
              color={noteColor}
              numberOfLines={1}
            >
              {note}
            </Text>
          ) : (
            note
          )}
        </Fade>
      ) : null}
    </XStack>
  );
});

// ── Rolling number ───────────────────────────────────────────────

const ROW = 20;
const ROLL_MS = 150;

/**
 * The tally count. When it goes up, the old number rolls out the top and the new one
 * rolls in from below, inside a clipped 20px row. Each
 * number is its own keyed element that mounts at its start position, so nothing
 * flashes before the roll, and a change that lands mid-roll simply starts a new one.
 */
function RollingNumber({ value, instant, font }: { value: number; instant: boolean; font: FontFamily }) {
  // Remember the number being replaced, the React way: update state during render.
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState<number | null>(null);
  if (value !== current) {
    setPrevious(current);
    setCurrent(value);
  }
  // Only counting up rolls; a reset (replay) snaps back.
  const rolling = previous != null && !instant && current > previous;

  return (
    <View height={ROW} overflow="hidden">
      {rolling ? (
        <RollingDigit key={`out-${previous}-${current}`} from={0} to={-1} font={font} absolute>
          {previous}
        </RollingDigit>
      ) : null}
      <RollingDigit key={`in-${current}`} from={rolling ? 1 : 0} to={0} font={font}>
        {current}
      </RollingDigit>
    </View>
  );
}

function RollingDigit({
  from,
  to,
  absolute,
  font,
  children,
}: {
  /** Offset in rows: 1 is one row below, -1 one row above. */
  from: number;
  to: number;
  absolute?: boolean;
  font: FontFamily;
  children: ReactNode;
}) {
  const offset = useSharedValue(from);
  useEffect(() => {
    if (from !== to) offset.set(withTiming(to, { duration: ROLL_MS, easing: Easing.out(Easing.cubic) }));
    return () => cancelAnimation(offset);
  }, [from, to, offset]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(1, Math.abs(offset.get())),
    transform: [{ translateY: offset.get() * ROW }],
  }));

  return (
    <Animated.View style={[absolute ? ROLL_ABSOLUTE : null, style]}>
      <Text
        fontFamily={font}
        fontSize={14}
        lineHeight="20px"
        fontWeight="500"
        color="color12"
        fontVariant={['tabular-nums']}
      >
        {children}
      </Text>
    </Animated.View>
  );
}

const ROLL_ABSOLUTE = { position: 'absolute', top: 0, left: 0 } as const;
