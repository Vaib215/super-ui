import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, type LayoutChangeEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Text, View, XStack, YStack, useTheme, type ViewProps, type YStackProps } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Color = NonNullable<ViewProps['backgroundColor']>;
type Point = { x: number; y: number };

/** Space kept above the highest and below the lowest value, in px. */
const INSET = 8;
const LABEL_HEIGHT = 15;
/** Native screen readers only treat a View as one element when it is `accessible`. */
const NATIVE_GROUP = Platform.OS === 'web' ? {} : { accessible: true };

// ── Path helpers ─────────────────────────────────────────────────

function controls(points: Point[], i: number, smoothing: number) {
  const p0 = points[i - 1] ?? points[i];
  const p1 = points[i];
  const p2 = points[i + 1];
  const p3 = points[i + 2] ?? p2;
  return [
    { x: p1.x + (p2.x - p0.x) * smoothing, y: p1.y + (p2.y - p0.y) * smoothing },
    { x: p2.x - (p3.x - p1.x) * smoothing, y: p2.y - (p3.y - p1.y) * smoothing },
  ] as const;
}

/** Catmull-Rom style curve through every point. `smoothing` 0 gives straight segments. */
function toPath(points: Point[], smoothing: number) {
  if (points.length === 0) return '';
  const f = (n: number) => n.toFixed(2);
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [c1, c2] = controls(points, i, smoothing);
    const p = points[i + 1];
    d += ` C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p.x)} ${f(p.y)}`;
  }
  return d;
}

function pathLength(points: Point[], smoothing: number) {
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [c1, c2] = controls(points, i, smoothing);
    const a = points[i];
    const b = points[i + 1];
    let prev = a;
    for (let s = 1; s <= 16; s++) {
      const t = s / 16;
      const u = 1 - t;
      const next = {
        x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
        y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
      };
      total += Math.hypot(next.x - prev.x, next.y - prev.y);
      prev = next;
    }
  }
  return total;
}

/** Resolves a theme token (`red10`, `$color12`) to a raw color for SVG. Other values pass through. */
function useColorResolver() {
  const theme = useTheme() as unknown as Record<string, { val?: string } | undefined>;
  return (color: Color) => {
    const value = String(color);
    const token = theme[value.startsWith('$') ? value.slice(1) : value];
    return token?.val ?? value;
  };
}

const defaultFormat = (value: number) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 2 });

// ── ScenarioChart ────────────────────────────────────────────────

export type ScenarioChartProps = Omit<YStackProps, 'children'> & {
  /** Value at the start. Drawn as the dashed baseline. */
  from: number;
  /** Value at the end. Its label takes the up or down color. */
  to: number;
  /** Values between `from` and `to`, spaced evenly. Leave out for a single straight move. */
  points?: number[];
  /** Formats the start and end values for their labels. */
  format?: (value: number) => string;
  /** Text above the chart, e.g. "imagine $1,000 invested". */
  caption?: ReactNode;
  /** Label under the start of the line, e.g. "a month ago". */
  startLabel?: ReactNode;
  /** Label under the end of the line, e.g. "today". */
  endLabel?: ReactNode;
  /** Height of the plot in px, not counting the caption and labels. */
  height?: number;
  /** Curve tension through `points`, 0 (straight) to 0.5. */
  smoothing?: number;
  /** Line and end label color when `to` is above `from`. */
  upColor?: Color;
  /** Line and end label color when `to` is below `from`. */
  downColor?: Color;
  /** Line and end label color when `to` equals `from`. */
  flatColor?: Color;
  baselineColor?: Color;
  /** Color of the start value label. */
  valueColor?: Color;
  /** Color of the start and end labels under the plot. */
  labelColor?: Color;
  captionColor?: Color;
  strokeWidth?: number;
  /** Show a dot where the line ends. */
  showEndDot?: boolean;
  /** Background of the card. */
  surfaceColor?: Color;
  /** Draw-in duration in ms. 0 draws the line at once. Reduced motion always draws at once. */
  duration?: number;
  /** Wait before drawing in, in ms. */
  delay?: number;
};

const text = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : undefined;

/** A card showing how a value moves from a start to an end, with a dashed baseline at the start. */
export function ScenarioChart({
  from,
  to,
  points,
  format = defaultFormat,
  caption,
  startLabel,
  endLabel,
  height = 80,
  smoothing = 0.2,
  upColor = 'green10',
  downColor = 'red10',
  flatColor = 'color11',
  baselineColor = 'color9',
  valueColor = 'color12',
  labelColor = 'color9',
  captionColor = 'color12',
  strokeWidth = 1.5,
  showEndDot = true,
  surfaceColor = 'color1',
  duration = 900,
  delay = 150,
  ...rest
}: ScenarioChartProps) {
  const resolve = useColorResolver();
  const reducedMotion = useReducedMotion();
  const [width, setWidth] = useState(0);

  const values = useMemo(() => [from, ...(points ?? []), to], [from, points, to]);
  const dataKey = values.join(',');

  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo;
  const toY = (v: number) =>
    span === 0 ? height / 2 : INSET + ((hi - v) / span) * (height - INSET * 2);

  const coords = useMemo<Point[]>(() => {
    if (width === 0) return [];
    const step = width / (values.length - 1);
    return values.map((v, i) => ({ x: i * step, y: toY(v) }));
    // toY only depends on values and height.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, dataKey, height]);
  const d = useMemo(() => toPath(coords, smoothing), [coords, smoothing]);
  const length = useMemo(() => pathLength(coords, smoothing) + 2, [coords, smoothing]);

  const direction = Math.sign(to - from);
  const lineColor = direction > 0 ? upColor : direction < 0 ? downColor : flatColor;

  const progress = useSharedValue(reducedMotion || duration === 0 ? 1 : 0);
  useEffect(() => {
    if (width === 0) return;
    if (reducedMotion || duration === 0) {
      progress.set(1);
      return;
    }
    progress.set(0);
    progress.set(
      withDelay(delay, withTiming(1, { duration, easing: Easing.inOut(Easing.cubic) }))
    );
  }, [dataKey, width > 0, duration, delay, reducedMotion, progress]);
  useEffect(() => () => cancelAnimation(progress), [progress]);

  const lineProps = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.get()),
    // Hidden until drawing starts, so the round cap doesn't leave a dot.
    strokeOpacity: progress.get() > 0 ? 1 : 0,
  }));
  const dotProps = useAnimatedProps(() => ({
    opacity: interpolate(progress.get(), [0.85, 1], [0, 1], 'clamp'),
  }));

  const fromY = toY(from);
  let endY = toY(to);
  // Keep the two value labels from overlapping when the move is small.
  if (Math.abs(endY - fromY) < LABEL_HEIGHT) {
    endY = fromY + (direction > 0 ? -LABEL_HEIGHT : LABEL_HEIGHT);
  }
  const fromText = format(from);
  const toText = format(to);
  const showEndValue = toText !== fromText;
  const end = coords[coords.length - 1];

  // e.g. "imagine ₹1L invested. From ₹1L a month ago to ₹90K today, down 10%."
  const change = from !== 0 ? Math.round(((to - from) / Math.abs(from)) * 1000) / 10 : null;
  const captionText = text(caption);
  const startText = text(startLabel);
  const endText = text(endLabel);
  const label = [
    captionText ? `${captionText}. ` : '',
    `From ${fromText}${startText ? ` ${startText}` : ''}`,
    ` to ${toText}${endText ? ` ${endText}` : ''}`,
    change == null || change === 0
      ? direction === 0
        ? ', unchanged'
        : ''
      : `, ${change > 0 ? 'up' : 'down'} ${Math.abs(change)}%`,
  ].join('');

  return (
    <YStack
      role="img"
      aria-label={label}
      {...NATIVE_GROUP}
      borderWidth={1}
      borderColor="color4"
      borderRadius={10}
      backgroundColor={surfaceColor}
      paddingTop={12}
      paddingBottom={10}
      paddingHorizontal={16}
      gap={6}
      {...rest}
    >
      {caption != null ? (
        typeof caption === 'string' ? (
          <Text aria-hidden fontSize={12} lineHeight="16px" color={captionColor}>
            {caption}
          </Text>
        ) : (
          caption
        )
      ) : null}

      {/* Everything below is described by the card's label. */}
      <XStack aria-hidden gap={8}>
        {/* Value labels. The hidden copies size the column to the widest label. */}
        <View height={height} minWidth={32} aria-hidden>
          {[fromText, toText].map((t, i) => (
            <Text key={i} fontSize={11} height={0} opacity={0} overflow="hidden">
              {t}
            </Text>
          ))}
          <Text
            position="absolute"
            right={0}
            top={fromY - LABEL_HEIGHT / 2}
            fontSize={11}
            lineHeight={`${LABEL_HEIGHT}px`}
            color={valueColor}
          >
            {fromText}
          </Text>
          {showEndValue ? (
            <Text
              position="absolute"
              right={0}
              top={endY - LABEL_HEIGHT / 2}
              fontSize={11}
              lineHeight={`${LABEL_HEIGHT}px`}
              color={lineColor}
            >
              {toText}
            </Text>
          ) : null}
        </View>

        <YStack flex={1} marginRight={12} gap={8}>
          <View
            height={height}
            onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
          >
            {width > 0 ? (
              <Svg width={width} height={height} style={{ overflow: 'visible' }}>
                <Line
                  x1={0}
                  x2={width}
                  y1={fromY}
                  y2={fromY}
                  stroke={resolve(baselineColor)}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <AnimatedPath
                  d={d}
                  fill="none"
                  stroke={resolve(lineColor)}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={`${length} ${length}`}
                  animatedProps={lineProps}
                />
                {showEndDot && end ? (
                  <AnimatedCircle
                    cx={end.x}
                    cy={end.y}
                    r={strokeWidth + 2}
                    fill={resolve(lineColor)}
                    animatedProps={dotProps}
                  />
                ) : null}
              </Svg>
            ) : null}
          </View>

          {startLabel != null || endLabel != null ? (
            <XStack jc="space-between" gap={8}>
              <AxisLabel color={labelColor}>{startLabel}</AxisLabel>
              <AxisLabel color={labelColor}>{endLabel}</AxisLabel>
            </XStack>
          ) : null}
        </YStack>
      </XStack>
    </YStack>
  );
}

function AxisLabel({ color, children }: { color: Color; children: ReactNode }) {
  if (children == null) return <View />;
  if (typeof children !== 'string') return <>{children}</>;
  return (
    <Text fontSize={11} lineHeight={`${LABEL_HEIGHT}px`} color={color}>
      {children}
    </Text>
  );
}
