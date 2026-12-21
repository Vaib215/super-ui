import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { Platform, type LayoutChangeEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Text, View, XStack, YStack, useTheme, type TextProps, type ViewProps, type YStackProps } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Color = NonNullable<ViewProps['backgroundColor']>;
type Point = { x: number; y: number };

/** Space kept above the max and below the min line, in px. */
const INSET = 3;
const LABEL_HEIGHT = 15;
const FOCUS_MS = 280;
/** Focus mode: gap between the plot and the start/end labels, which pills may use. */
const AXIS_GAP = 21;
/** Focus mode: how far the gain and loss bands reach past the max and min lines. */
const BAND_BLEED = 10;
/** Focus mode: the plot SVGs are this much larger on every side, so nothing near an edge is
 *  cut on iOS, where react-native-svg clips to the view's frame even with overflow visible. */
const PAD = 16;
const ZONE_MS = 260;
const PILL_HEIGHT = 20;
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

/** Length of the curve from the first point to each point. */
function cumulativeLengths(points: Point[], smoothing: number) {
  const out = [0];
  for (let i = 0; i < points.length - 1; i++) {
    const [c1, c2] = controls(points, i, smoothing);
    const a = points[i];
    const b = points[i + 1];
    let prev = a;
    let seg = 0;
    for (let s = 1; s <= 16; s++) {
      const t = s / 16;
      const u = 1 - t;
      const next = {
        x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
        y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
      };
      seg += Math.hypot(next.x - prev.x, next.y - prev.y);
      prev = next;
    }
    out.push(out[i] + seg);
  }
  return out;
}

/** "−2% · ₹98K": change against the base, then the formatted value. */
const defaultPill = (value: number, change: number, format: (v: number) => string) =>
  `${change < 0 ? '−' : change > 0 ? '+' : ''}${Math.abs(Math.round(change))}% · ${format(value)}`;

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
  /**
   * `fade` (default): every series is drawn; the selected one is dark and the rest fade.
   * `focus`: nothing is drawn until a series is selected. Then gain and loss bands appear,
   * and only that series draws in, green above the base and red below, with an area fill,
   * a marker and pill at its low point and at its end.
   */
  mode?: 'fade' | 'focus';
  /** Series to highlight. Leave empty to show them all alike (fade) or none (focus). */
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
  /** Font for every label, e.g. "Figtree" or a font token. */
  fontFamily?: string;
  /** Focus mode: line and area above the base. */
  upColor?: Color;
  /** Focus mode: line and area below the base. */
  downColor?: Color;
  /** Focus mode: labels beside the bands. Pass false to hide them. */
  zoneLabels?: { gain?: ReactNode; loss?: ReactNode } | false;
  gainLabelColor?: Color;
  lossLabelColor?: Color;
  /** Focus mode: pill colors when the value is above the base. */
  upTint?: Color;
  upTextColor?: Color;
  /** Focus mode: pill colors when the value is below the base. */
  downTint?: Color;
  downTextColor?: Color;
  /** Focus mode: pill text. Gets the value and its % change against the base. Default "−2% · ₹98K". */
  formatPill?: (value: number, change: number) => string;
  /** Focus mode: mark the series' lowest point (when it dips below the base). */
  showLow?: boolean;
  /** Focus mode: mark where the series ends. */
  showEnd?: boolean;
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
  mode = 'fade',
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
  fontFamily,
  upColor = 'green10',
  downColor = 'red10',
  zoneLabels = { gain: 'Gain', loss: 'Loss' },
  gainLabelColor = 'green11',
  lossLabelColor = 'red11',
  upTint = 'green3',
  upTextColor = 'green11',
  downTint = 'red3',
  downTextColor = 'red11',
  formatPill,
  showLow = true,
  showEnd = true,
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

  const focus = mode === 'focus';
  const instant = reducedMotion || duration === 0;
  const font = fontFamily as TextProps['fontFamily'];
  const selected = series.find((s) => s.id === selectedId);

  // Focus mode: the bands and zone labels fade in first, then the line draws.
  const zone = useSharedValue(focus && selected ? 1 : 0);
  const progress = useSharedValue(instant ? 1 : 0);
  const drawKey = focus ? `${dataKey}#${selected?.id ?? ''}` : dataKey;
  useEffect(() => {
    if (width === 0) return;
    const showZone = focus && !!selected;
    if (instant) {
      zone.set(showZone ? 1 : 0);
      progress.set(1);
      return;
    }
    zone.set(showZone ? withTiming(1, { duration: ZONE_MS }) : 0);
    progress.set(0);
    if (focus && !selected) return;
    const wait = focus ? ZONE_MS : delay;
    progress.set(withDelay(wait, withTiming(1, { duration, easing: Easing.inOut(Easing.cubic) })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawKey, width > 0, duration, delay, instant, progress, zone]);
  useEffect(
    () => () => {
      cancelAnimation(progress);
      cancelAnimation(zone);
    },
    [progress, zone],
  );
  const zoneStyle = useAnimatedStyle(() => ({ opacity: zone.get() }));
  const hintStyle = useAnimatedStyle(() => ({ opacity: 1 - zone.get() }));

  // Max, base and min, without repeats.
  const ticks = [hi, base, lo].filter((v, i, arr) => arr.indexOf(v) === i);
  const tickTexts = ticks.map(format);

  const line = resolve(lineColor);
  const dark = resolve(selectedColor);
  const animate = !reducedMotion;
  const active = focus && !!selected;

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

  const baseY = toY(base);

  return (
    <YStack gap={10} {...rest}>
      <YStack
        role="img"
        aria-label={label}
        {...NATIVE_GROUP}
        borderWidth={1}
        borderColor="color4"
        borderRadius={8}
        backgroundColor={surfaceColor}
        // Design insets (8 / 10 / 16) minus the 1px border, which React Native draws outside the padding.
        paddingTop={7}
        paddingBottom={9}
        paddingHorizontal={15}
      >
        <Animated.View style={focus ? hintStyle : undefined}>
          <XStack aria-hidden jc="flex-end" minHeight={LABEL_HEIGHT}>
            {typeof hint === 'string' ? (
              <Text fontFamily={font} fontSize={12} lineHeight={`${LABEL_HEIGHT}px`} color={labelColor} ta="right">
                {hint}
              </Text>
            ) : (
              hint
            )}
          </XStack>
        </Animated.View>

        <XStack aria-hidden gap={8}>
          {/* Scale labels. The hidden copies size the column to the widest label. */}
          <View height={height} minWidth={32} aria-hidden>
            {tickTexts.map((t, i) => (
              <Text key={i} fontFamily={font} fontSize={11} fontWeight="500" height={0} opacity={0} overflow="hidden">
                {t}
              </Text>
            ))}
            {ticks.map((v, i) => {
              const isBase = v === base && active;
              return (
                <Text
                  key={i}
                  position="absolute"
                  right={0}
                  top={toY(v) - LABEL_HEIGHT / 2}
                  fontFamily={font}
                  fontSize={11}
                  lineHeight={`${LABEL_HEIGHT}px`}
                  fontWeight={isBase ? '500' : '400'}
                  color={isBase ? 'color12' : labelColor}
                >
                  {tickTexts[i]}
                </Text>
              );
            })}
            {focus && zoneLabels ? (
              <Animated.View style={[{ position: 'absolute', right: 0, top: 0, bottom: 0, left: 0 }, zoneStyle]}>
                {zoneLabels.gain != null ? (
                  <ZoneLabel top={baseY - 30} color={gainLabelColor} font={font}>
                    {zoneLabels.gain}
                  </ZoneLabel>
                ) : null}
                {zoneLabels.loss != null ? (
                  <ZoneLabel top={baseY + 18} color={lossLabelColor} font={font}>
                    {zoneLabels.loss}
                  </ZoneLabel>
                ) : null}
              </Animated.View>
            ) : null}
          </View>

          <YStack flex={1} marginRight={11} gap={AXIS_GAP}>
            <View
              height={height}
              onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
            >
              {width > 0 && focus ? (
                <FocusPlot
                  width={width}
                  height={height}
                  toY={toY}
                  base={base}
                  hi={hi}
                  lo={lo}
                  values={selected?.values ?? null}
                  smoothing={smoothing}
                  progress={progress}
                  zoneStyle={zoneStyle}
                  format={format}
                  formatPill={formatPill}
                  colors={{
                    grid: resolve(gridColor),
                    baseline: resolve(baselineColor),
                    ink: resolve('color12'),
                    up: resolve(upColor),
                    down: resolve(downColor),
                    surface: resolve(surfaceColor),
                    upTint,
                    upText: upTextColor,
                    downTint,
                    downText: downTextColor,
                  }}
                  strokeWidth={selectedStrokeWidth}
                  showLow={showLow}
                  showEnd={showEnd}
                  font={font}
                />
              ) : null}
              {width > 0 && !focus ? (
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
                    y1={baseY}
                    y2={baseY}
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
                <AxisLabel color={labelColor} font={font}>{startLabel}</AxisLabel>
                <AxisLabel color={labelColor} font={font}>{endLabel}</AxisLabel>
              </XStack>
            ) : null}
          </YStack>
        </XStack>
      </YStack>

      {typeof footnote === 'string' ? (
        <Text fontFamily={font} fontSize={12} lineHeight="16px" letterSpacing={0.12} color={labelColor} ta="center">
          {footnote}
        </Text>
      ) : (
        footnote
      )}
    </YStack>
  );
}

function ZoneLabel({
  top,
  color,
  font,
  children,
}: {
  top: number;
  color: Color;
  font: TextProps['fontFamily'];
  children: ReactNode;
}) {
  return (
    <View position="absolute" right={0} top={top}>
      {typeof children === 'string' ? (
        <Text fontFamily={font} fontSize={10} lineHeight="12px" fontWeight="500" letterSpacing={0.4} color={color}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

// ── Focus mode plot ──────────────────────────────────────────────

type FocusColors = {
  grid: string;
  baseline: string;
  ink: string;
  up: string;
  down: string;
  surface: string;
  upTint: Color;
  upText: Color;
  downTint: Color;
  downText: Color;
};

function FocusPlot({
  width,
  height,
  toY,
  base,
  hi,
  lo,
  values,
  smoothing,
  progress,
  zoneStyle,
  format,
  formatPill,
  colors,
  strokeWidth,
  showLow,
  showEnd,
  font,
}: {
  width: number;
  height: number;
  toY: (v: number) => number;
  base: number;
  hi: number;
  lo: number;
  values: number[] | null;
  smoothing: number;
  progress: SharedValue<number>;
  zoneStyle: ReturnType<typeof useAnimatedStyle>;
  format: (v: number) => string;
  formatPill?: (value: number, change: number) => string;
  colors: FocusColors;
  strokeWidth: number;
  showLow: boolean;
  showEnd: boolean;
  font: TextProps['fontFamily'];
}) {
  const ids = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const baseY = toY(base);
  const topBand = toY(hi) - BAND_BLEED;
  const bottomBand = toY(lo) + BAND_BLEED;

  const geo = useMemo(() => {
    if (!values || values.length < 2) return null;
    const step = width / (values.length - 1);
    const pts = values.map((v, i) => ({ x: i * step, y: toY(v) }));
    const d = toPath(pts, smoothing);
    const cum = cumulativeLengths(pts, smoothing);
    const total = cum[cum.length - 1] + 2;
    let lowIndex = 0;
    values.forEach((v, i) => {
      if (v < values[lowIndex]) lowIndex = i;
    });
    const ys = pts.map((p) => p.y);
    return {
      pts,
      d,
      area: `${d} L${width.toFixed(2)} ${baseY.toFixed(2)} L0 ${baseY.toFixed(2)} Z`,
      total,
      lineTop: Math.min(baseY, ...ys),
      lineBottom: Math.max(baseY, ...ys),
      lowIndex,
      lowAt: cum[lowIndex] / total,
    };
    // toY only depends on the scale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values?.join(','), width, height, smoothing, hi, lo, baseY]);

  const lineProps = useAnimatedProps(() => ({
    strokeDashoffset: geo ? geo.total * (1 - progress.get()) : 0,
    strokeOpacity: progress.get() > 0 ? 1 : 0,
  }));
  const areaStyle = useAnimatedStyle(() => ({ width: width * progress.get() }));
  const lowAt = geo?.lowAt ?? 1;
  const lowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [Math.max(0, lowAt - 0.04), lowAt + 0.01], [0, 1], 'clamp'),
  }));
  const lowProps = useAnimatedProps(() => ({
    opacity: interpolate(progress.get(), [Math.max(0, lowAt - 0.04), lowAt + 0.01], [0, 1], 'clamp'),
  }));
  const endStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.94, 1], [0, 1], 'clamp'),
  }));
  const endProps = useAnimatedProps(() => ({
    opacity: interpolate(progress.get(), [0.94, 1], [0, 1], 'clamp'),
  }));

  const pillText = (v: number) => {
    const change = base !== 0 ? ((v - base) / Math.abs(base)) * 100 : 0;
    return formatPill ? formatPill(v, change) : defaultPill(v, change, format);
  };

  const low = geo && values && showLow && values[geo.lowIndex] < base ? geo.pts[geo.lowIndex] : null;
  const end = geo && values && showEnd ? geo.pts[geo.pts.length - 1] : null;
  const endUp = values ? values[values.length - 1] >= base : true;

  // Low pill: centred 9px under the marker, or right of it when that would run into the axis labels.
  const lowBelowTop = low ? low.y + 5 + 9 : 0;
  const lowFitsBelow = low ? lowBelowTop + PILL_HEIGHT <= height + AXIS_GAP : true;
  // End pill: right-aligned to the plot, 3px above the marker, or left of it when that leaves the plot.
  const endAboveTop = end ? end.y - 5 - 3 - PILL_HEIGHT : 0;
  const endFitsAbove = endAboveTop >= 0;

  const W = width + PAD * 2;
  const H = height + PAD * 2;

  return (
    <>
      {/* Gain and loss bands. */}
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -PAD, top: -PAD }, zoneStyle]}>
        <Svg width={W} height={H}>
          <Defs>
            <LinearGradient id={`${ids}-bg`} x1="0" y1={topBand + PAD} x2="0" y2={baseY + PAD} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={colors.up} stopOpacity={0} />
              <Stop offset="1" stopColor={colors.up} stopOpacity={0.05} />
            </LinearGradient>
            <LinearGradient id={`${ids}-bl`} x1="0" y1={baseY + PAD} x2="0" y2={bottomBand + PAD} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={colors.down} stopOpacity={0.05} />
              <Stop offset="1" stopColor={colors.down} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x={PAD} y={topBand + PAD} width={width} height={baseY - topBand} fill={`url(#${ids}-bg)`} />
          <Rect x={PAD} y={baseY + PAD} width={width} height={bottomBand - baseY} fill={`url(#${ids}-bl)`} />
        </Svg>
      </Animated.View>

      {/* Grid and baseline. */}
      <Svg width={W} height={H} style={{ position: 'absolute', left: -PAD, top: -PAD }}>
        <G transform={`translate(${PAD} ${PAD})`}>
          {[hi, lo].map((v, i) =>
            v === base ? null : (
              <Line key={i} x1={0} x2={width} y1={toY(v)} y2={toY(v)} stroke={colors.grid} strokeWidth={1} />
            ),
          )}
          <Line
            x1={0}
            x2={width}
            y1={baseY}
            y2={baseY}
            stroke={values ? colors.ink : colors.baseline}
            strokeOpacity={values ? 0.5 : 1}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        </G>
      </Svg>

      {geo ? (
        <>
          {/* Area, revealed left to right by a growing box rather than an animated clip path. */}
          <Animated.View
            pointerEvents="none"
            style={[{ position: 'absolute', left: 0, top: -PAD, height: H, overflow: 'hidden' }, areaStyle]}
          >
            <Svg width={width} height={H}>
              <Defs>
                <ClipPath id={`${ids}-au`}>
                  <Rect x={0} y={0} width={width} height={baseY + PAD} />
                </ClipPath>
                <ClipPath id={`${ids}-ad`}>
                  <Rect x={0} y={baseY + PAD} width={width} height={H} />
                </ClipPath>
                <LinearGradient id={`${ids}-gu`} x1="0" y1={geo.lineTop + PAD} x2="0" y2={baseY + PAD} gradientUnits="userSpaceOnUse">
                  <Stop offset="0" stopColor={colors.up} stopOpacity={0.28} />
                  <Stop offset="1" stopColor={colors.up} stopOpacity={0.04} />
                </LinearGradient>
                <LinearGradient id={`${ids}-gd`} x1="0" y1={baseY + PAD} x2="0" y2={geo.lineBottom + PAD} gradientUnits="userSpaceOnUse">
                  <Stop offset="0" stopColor={colors.down} stopOpacity={0.04} />
                  <Stop offset="1" stopColor={colors.down} stopOpacity={0.28} />
                </LinearGradient>
              </Defs>
              <G clipPath={`url(#${ids}-au)`}>
                <G transform={`translate(0 ${PAD})`}>
                  <Path d={geo.area} fill={`url(#${ids}-gu)`} />
                </G>
              </G>
              <G clipPath={`url(#${ids}-ad)`}>
                <G transform={`translate(0 ${PAD})`}>
                  <Path d={geo.area} fill={`url(#${ids}-gd)`} />
                </G>
              </G>
            </Svg>
          </Animated.View>

          {/* The line, split at the base, and its markers. */}
          <Svg width={W} height={H} style={{ position: 'absolute', left: -PAD, top: -PAD }}>
            <Defs>
              <ClipPath id={`${ids}-lu`}>
                <Rect x={0} y={0} width={W} height={baseY + PAD} />
              </ClipPath>
              <ClipPath id={`${ids}-ld`}>
                <Rect x={0} y={baseY + PAD} width={W} height={H} />
              </ClipPath>
            </Defs>
            {(['lu', 'ld'] as const).map((k) => (
              <G key={k} clipPath={`url(#${ids}-${k})`}>
                <G transform={`translate(${PAD} ${PAD})`}>
                  <AnimatedPath
                    d={geo.d}
                    fill="none"
                    stroke={k === 'lu' ? colors.up : colors.down}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={`${geo.total} ${geo.total}`}
                    animatedProps={lineProps}
                  />
                </G>
              </G>
            ))}
            {low ? (
              <AnimatedCircle
                cx={low.x + PAD}
                cy={low.y + PAD}
                r={3.75}
                fill={colors.surface}
                stroke={colors.down}
                strokeWidth={2.5}
                animatedProps={lowProps}
              />
            ) : null}
            {end ? (
              <AnimatedCircle
                cx={end.x + PAD}
                cy={end.y + PAD}
                r={4}
                fill={endUp ? colors.up : colors.down}
                stroke={colors.surface}
                strokeWidth={2}
                animatedProps={endProps}
              />
            ) : null}
          </Svg>

          {low ? (
            <Animated.View
              pointerEvents="none"
              style={[
                lowFitsBelow
                  ? { position: 'absolute', left: low.x - 100, width: 200, top: lowBelowTop, alignItems: 'center' }
                  : { position: 'absolute', left: low.x + 5 + 5, top: low.y - PILL_HEIGHT, height: PILL_HEIGHT * 2, justifyContent: 'center' },
                lowStyle,
              ]}
            >
              <Pill tint={colors.downTint} color={colors.downText} font={font}>
                {pillText(values![geo.lowIndex])}
              </Pill>
            </Animated.View>
          ) : null}
          {end ? (
            <Animated.View
              pointerEvents="none"
              style={[
                endFitsAbove
                  ? { position: 'absolute', right: width - end.x, top: endAboveTop }
                  : { position: 'absolute', right: width - end.x + 5 + 8, top: end.y - PILL_HEIGHT, height: PILL_HEIGHT * 2, justifyContent: 'center' },
                endStyle,
              ]}
            >
              <Pill
                tint={endUp ? colors.upTint : colors.downTint}
                color={endUp ? colors.upText : colors.downText}
                font={font}
              >
                {pillText(values![values!.length - 1])}
              </Pill>
            </Animated.View>
          ) : null}
        </>
      ) : null}
    </>
  );
}

function Pill({
  tint,
  color,
  font,
  children,
}: {
  tint: Color;
  color: Color;
  font: TextProps['fontFamily'];
  children: ReactNode;
}) {
  return (
    <View backgroundColor={tint} borderRadius={10} paddingHorizontal={8} paddingVertical={3}>
      <Text fontFamily={font} fontSize={11} lineHeight="14px" fontWeight="500" color={color} numberOfLines={1}>
        {children}
      </Text>
    </View>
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

function AxisLabel({
  color,
  font,
  children,
}: {
  color: Color;
  font?: TextProps['fontFamily'];
  children: ReactNode;
}) {
  if (children == null) return <View />;
  if (typeof children !== 'string') return <>{children}</>;
  return (
    <Text fontFamily={font} fontSize={11} lineHeight="14px" color={color}>
      {children}
    </Text>
  );
}
