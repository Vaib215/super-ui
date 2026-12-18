import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, type LayoutChangeEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Line, Path } from 'react-native-svg';
import { Text, View, XStack, YStack, useTheme, type ViewProps, type YStackProps } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Color = NonNullable<ViewProps['backgroundColor']>;
type Point = { x: number; y: number };

/** Space kept above the max and below the min line, in px. */
const INSET = 3;
const LABEL_HEIGHT = 15;
const FOCUS_MS = 280;
/** Native screen readers only treat a View as one element when it is `accessible`. */
const NATIVE_GROUP = Platform.OS === 'web' ? {} : { accessible: true };

const text = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : undefined;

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

/** Resolves a theme token (`color12`, `$blue9`) to a raw color for SVG. Other values pass through. */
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

// ── ProjectionChart ──────────────────────────────────────────────

export type ProjectionSeries = {
  /** Matched against `selectedId`. */
  id: string;
  /** Spread evenly from the start label to the end label. */
  values: number[];
  /** Read out with the chart for screen readers. */
  label?: string;
};

export type ProjectionChartProps = Omit<YStackProps, 'children'> & {
  series: ProjectionSeries[];
  /** Series to highlight. The others fade. Leave empty to show them all alike. */
  selectedId?: string | null;
  /** Value every series starts from. Drawn as the dashed line. Defaults to the first value of the first series. */
  base?: number;
  /** Bottom of the scale. Defaults to the lowest value. */
  min?: number;
  /** Top of the scale. Defaults to the highest value. */
  max?: number;
  /** Formats the max, base and min labels. */
  format?: (value: number) => string;
  /** Small text at the top right of the card, e.g. "pick an option below". */
  hint?: ReactNode;
  /** Label under the start of the plot, e.g. "today". */
  startLabel?: ReactNode;
  /** Label under the end of the plot, e.g. "1 year". */
  endLabel?: ReactNode;
  /** Note under the card. */
  footnote?: ReactNode;
  /** Height of the plot in px, not counting the hint and labels. */
  height?: number;
  /** Curve tension, 0 (straight) to 0.5. */
  smoothing?: number;
  lineColor?: Color;
  selectedColor?: Color;
  strokeWidth?: number;
  selectedStrokeWidth?: number;
  /** Opacity of the series that are not selected while one is. */
  fadedOpacity?: number;
  /** Color of the max and min lines. */
  gridColor?: Color;
  baselineColor?: Color;
  labelColor?: Color;
  /** Background of the card. */
  surfaceColor?: Color;
  /** Draw-in duration in ms. 0 draws the lines at once. Reduced motion always draws at once. */
  duration?: number;
  /** Wait before drawing in, in ms. */
  delay?: number;
};

/**
 * Several possible paths of a value over time, drawn against a dashed baseline.
 * Drive `selectedId` from a list of options to highlight one path.
 */
export function ProjectionChart({
  series,
  selectedId = null,
  base: baseProp,
  min: minProp,
  max: maxProp,
  format = defaultFormat,
  hint,
  startLabel,
  endLabel,
  footnote,
  height = 146,
  smoothing = 0.2,
  lineColor = 'color7',
  selectedColor = 'color12',
  strokeWidth = 1.5,
  selectedStrokeWidth = 2.5,
  fadedOpacity = 0.35,
  gridColor = 'color4',
  baselineColor = 'color9',
  labelColor = 'color9',
  surfaceColor = 'color1',
  duration = 1200,
  delay = 150,
  ...rest
}: ProjectionChartProps) {
  const resolve = useColorResolver();
  const reducedMotion = useReducedMotion();
  const [width, setWidth] = useState(0);

  const all = series.flatMap((s) => s.values);
  const base = baseProp ?? series[0]?.values[0] ?? 0;
  const lo = minProp ?? Math.min(base, ...all);
  const hi = maxProp ?? Math.max(base, ...all);
  const span = hi - lo;
  const toY = (v: number) =>
    span === 0 ? height / 2 : INSET + ((hi - v) / span) * (height - INSET * 2);

  const dataKey = series.map((s) => `${s.id}:${s.values.join(',')}`).join('|');

  const paths = useMemo(() => {
    if (width === 0) return [];
    return series.map((s) => {
      const step = width / Math.max(s.values.length - 1, 1);
      const pts = s.values.map((v, i) => ({ x: i * step, y: toY(v) }));
      return { id: s.id, d: toPath(pts, smoothing), length: pathLength(pts, smoothing) + 2 };
    });
    // toY only depends on the scale, which follows the data and height.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, dataKey, height, smoothing, lo, hi]);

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

  // Max, base and min, without repeats.
  const ticks = [hi, base, lo].filter((v, i, arr) => arr.indexOf(v) === i);
  const tickTexts = ticks.map(format);
  const selected = series.find((s) => s.id === selectedId);

  const line = resolve(lineColor);
  const dark = resolve(selectedColor);
  const animate = !reducedMotion;

  // Describes the highlighted path, or the whole range (and the hint) when none is.
  const startText = text(startLabel);
  const endText = text(endLabel);
  const hintText = text(hint);
  const range = startText && endText ? ` from ${startText} to ${endText}` : '';
  let label: string;
  if (selected && selected.values.length > 0) {
    const v = selected.values;
    label =
      `${selected.label ?? selected.id}${range}: starts at ${format(v[0])}, ` +
      `low ${format(Math.min(...v))}, high ${format(Math.max(...v))}, ends at ${format(v[v.length - 1])}.`;
  } else {
    label =
      `${series.length} possible paths${range}, starting at ${format(base)}, ` +
      `ranging from ${format(lo)} to ${format(hi)}.${hintText ? ` ${hintText}.` : ''}`;
  }

  return (
    <YStack gap={12} {...rest}>
      <YStack
        role="img"
        aria-label={label}
        {...NATIVE_GROUP}
        borderWidth={1}
        borderColor="color4"
        borderRadius={10}
        backgroundColor={surfaceColor}
        paddingTop={8}
        paddingBottom={10}
        paddingHorizontal={16}
      >
        <XStack aria-hidden jc="flex-end" minHeight={LABEL_HEIGHT}>
          {typeof hint === 'string' ? (
            <Text fontSize={12} lineHeight={`${LABEL_HEIGHT}px`} color={labelColor} ta="right">
              {hint}
            </Text>
          ) : (
            hint
          )}
        </XStack>

        <XStack aria-hidden gap={8}>
          {/* Scale labels. The hidden copies size the column to the widest label. */}
          <View height={height} minWidth={32} aria-hidden>
            {tickTexts.map((t, i) => (
              <Text key={i} fontSize={11} height={0} opacity={0} overflow="hidden">
                {t}
              </Text>
            ))}
            {ticks.map((v, i) => (
              <Text
                key={i}
                position="absolute"
                right={0}
                top={toY(v) - LABEL_HEIGHT / 2}
                fontSize={11}
                lineHeight={`${LABEL_HEIGHT}px`}
                color={labelColor}
              >
                {tickTexts[i]}
              </Text>
            ))}
          </View>

          <YStack flex={1} marginRight={12} gap={21}>
            <View
              height={height}
              onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
            >
              {width > 0 ? (
                <Svg width={width} height={height} style={{ overflow: 'visible' }}>
                  {[hi, lo].map((v, i) =>
                    v === base ? null : (
                      <Line
                        key={i}
                        x1={0}
                        x2={width}
                        y1={toY(v)}
                        y2={toY(v)}
                        stroke={resolve(gridColor)}
                        strokeWidth={1}
                      />
                    )
                  )}
                  <Line
                    x1={0}
                    x2={width}
                    y1={toY(base)}
                    y2={toY(base)}
                    stroke={resolve(baselineColor)}
                    strokeWidth={1}
                    strokeDasharray="3 3"
                  />
                  {paths.map((p) => (
                    <SeriesPath
                      key={p.id}
                      d={p.d}
                      length={p.length}
                      progress={progress}
                      color={line}
                      width={strokeWidth}
                      target={selected ? (p.id === selected.id ? 1 : fadedOpacity) : 1}
                      animate={animate}
                    />
                  ))}
                  {/* Highlights sit above every plain line, so the selected one is never covered. */}
                  {paths.map((p) => (
                    <SeriesHighlight
                      key={p.id}
                      d={p.d}
                      length={p.length}
                      progress={progress}
                      color={dark}
                      from={strokeWidth}
                      to={selectedStrokeWidth}
                      active={p.id === selected?.id}
                      animate={animate}
                    />
                  ))}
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

      {typeof footnote === 'string' ? (
        <Text fontSize={12} lineHeight="16px" color={labelColor} ta="center">
          {footnote}
        </Text>
      ) : (
        footnote
      )}
    </YStack>
  );
}

type PathProps = {
  d: string;
  length: number;
  progress: SharedValue<number>;
  color: string;
  animate: boolean;
};

function SeriesPath({
  d,
  length,
  progress,
  color,
  width,
  target,
  animate,
}: PathProps & { width: number; target: number }) {
  const opacity = useSharedValue(target);
  useEffect(() => {
    opacity.set(animate ? withTiming(target, { duration: FOCUS_MS }) : target);
  }, [target, animate, opacity]);
  useEffect(() => () => cancelAnimation(opacity), [opacity]);

  const props = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.get()),
    // Hidden until drawing starts, so the round cap doesn't leave a dot.
    strokeOpacity: progress.get() > 0 ? opacity.get() : 0,
  }));

  return (
    <AnimatedPath
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={`${length} ${length}`}
      animatedProps={props}
    />
  );
}

function SeriesHighlight({
  d,
  length,
  progress,
  color,
  from,
  to,
  active,
  animate,
}: PathProps & { from: number; to: number; active: boolean }) {
  const focus = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    const next = active ? 1 : 0;
    focus.set(animate ? withTiming(next, { duration: FOCUS_MS }) : next);
  }, [active, animate, focus]);
  useEffect(() => () => cancelAnimation(focus), [focus]);

  const props = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.get()),
    strokeOpacity: progress.get() > 0 ? focus.get() : 0,
    strokeWidth: from + (to - from) * focus.get(),
  }));

  return (
    <AnimatedPath
      d={d}
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={`${length} ${length}`}
      animatedProps={props}
    />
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
