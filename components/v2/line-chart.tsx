import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, type LayoutChangeEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Mask,
  Path,
  Pattern,
  Rect,
  Stop,
} from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { Text, View, YStack, useTheme, type ColorTokens, type TextProps, type ViewProps } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedLine = Animated.createAnimatedComponent(Line);
/** Fade of the end label and the baseline swap once the draw-in lands. */
const REVEAL_MS = 320;

type Color = NonNullable<ViewProps['backgroundColor']> | (string & {});

/** A plain value (spaced evenly) or an `{ x, y }` pair (placed by `x`). */
export type LineChartPoint = number | { x: number; y: number };

export type LineChartVariant = 'light' | 'dark';

export type LineChartInsets = { top?: number; right?: number; bottom?: number; left?: number };

/** A reference line drawn on the same scale as the main series, e.g. an index to compare against. */
export type LineChartSeries = {
  /** Same shape as the chart's `data`. Plain numbers span the full width. */
  data: LineChartPoint[];
  /** Line color. Theme token or CSS color. Default `color10`. */
  color?: Color;
  /** Line width in px. Default `1.5`. */
  strokeWidth?: number;
  /**
   * Line style: `'dashed'` (default), `'dotted'` (round dots), `'solid'`, or a dash pattern such as
   * `[6, 3]` or `"6 3"`. Wins over `dashed`.
   */
  dash?: LineChartDash;
  /** Older form of `dash`: `true` (default) dashed, `false` solid, or a pattern string. */
  dashed?: boolean | string;
  /** Name for the screen-reader summary, e.g. "Nifty 50". */
  label?: string;
};

export type LineChartDash = 'solid' | 'dashed' | 'dotted' | number[] | string;

/** The `strokeDasharray` and line cap for a dash style at a stroke width. */
function dashStyle(
  dash: LineChartDash | undefined,
  dashed: boolean | string | undefined,
  width: number,
): { dasharray: string | undefined; cap: 'butt' | 'round' } {
  const d = dash ?? (dashed === false ? 'solid' : typeof dashed === 'string' ? dashed : 'dashed');
  if (d === 'solid') return { dasharray: undefined, cap: 'round' };
  if (d === 'dashed') return { dasharray: DASH, cap: 'butt' };
  // A near-zero dash with round caps draws a row of dots one stroke wide.
  if (d === 'dotted') return { dasharray: `0.01 ${Math.max(2, width * 2.2)}`, cap: 'round' };
  return { dasharray: Array.isArray(d) ? d.join(' ') : d, cap: 'butt' };
}

/** Native screen readers only treat a View as one element when it is `accessible`. */
const NATIVE_GROUP = Platform.OS === 'web' ? {} : { accessible: true };

/** Colors per variant, matched to the design: blue on white, green on navy. */
const PALETTE: Record<
  LineChartVariant,
  {
    stroke: string;
    dots: string;
    baseline: string;
    startDot: string;
    startDotStroke: string | undefined;
    label: string;
    value: string;
  }
> = {
  light: {
    stroke: '#2459E0',
    dots: '#2459E0',
    baseline: 'color7',
    startDot: 'white1',
    startDotStroke: 'color10',
    label: 'color10',
    value: 'color12',
  },
  dark: {
    stroke: '#4ADE80',
    dots: '#A8B8FF',
    baseline: 'rgba(255, 255, 255, 0.22)',
    startDot: '#FFFFFF',
    startDotStroke: undefined,
    label: 'rgba(255, 255, 255, 0.62)',
    value: '#FFFFFF',
  },
};

const DASH = '4 3';
/** Gap between the baseline (or the bottom of the plot) and the start / axis labels. */
const LABEL_GAP = 14;
/** Area dots stop this far above the bottom of the plot. */
const DOTS_LIFT = 8;

const PULSE_MS = 1500;
const PULSE_REST_MS = 700;

/** One halo pulse (grow and fade), then a rest, forever. */
function pulseLoop() {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(1, { duration: PULSE_MS, easing: Easing.out(Easing.quad) }),
      withDelay(PULSE_REST_MS, withTiming(0, { duration: 0 }))
    ),
    -1,
    false
  );
}

// ── Geometry ─────────────────────────────────────────────────────

type Point = { x: number; y: number };

type Geometry = {
  /** Line path. */
  d: string;
  /** Line path closed down to the bottom of the plot, for the area fill. */
  area: string;
  /** Length of the line, used for the dash draw-in. */
  length: number;
  /** Samples along the line with their running length, so the tip dot can follow the draw-in. */
  xs: number[];
  ys: number[];
  ls: number[];
  start: Point;
  end: Point;
};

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

const f = (n: number) => n.toFixed(2);

/** Builds the path, the closed area and the length samples in one pass. */
function buildGeometry(points: Point[], smoothing: number, bottom: number): Geometry {
  const first = points[0];
  const last = points[points.length - 1];
  const xs = [first.x];
  const ys = [first.y];
  const ls = [0];
  let d = `M${f(first.x)} ${f(first.y)}`;
  let total = 0;
  // Fewer samples per curve on long series: enough for the tip dot, cheap to search.
  const steps = smoothing > 0 ? Math.max(1, Math.min(8, Math.floor(2000 / points.length))) : 1;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (smoothing > 0) {
      const [c1, c2] = controls(points, i, smoothing);
      d += ` C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(b.x)} ${f(b.y)}`;
      let px = a.x;
      let py = a.y;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const u = 1 - t;
        const x = u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x;
        const y = u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y;
        total += Math.hypot(x - px, y - py);
        xs.push(x);
        ys.push(y);
        ls.push(total);
        px = x;
        py = y;
      }
    } else {
      d += ` L${f(b.x)} ${f(b.y)}`;
      total += Math.hypot(b.x - a.x, b.y - a.y);
      xs.push(b.x);
      ys.push(b.y);
      ls.push(total);
    }
  }

  const area = `${d} L${f(last.x)} ${f(bottom)} L${f(first.x)} ${f(bottom)} Z`;
  return { d, area, length: total, xs, ys, ls, start: first, end: last };
}

/** Resolves a theme token (`blue10`, `$color12`) to a raw color for SVG. Other values pass through. */
function useColorResolver() {
  const theme = useTheme() as unknown as Record<string, { val?: string } | undefined>;
  return useCallback(
    (color: Color) => {
      const value = String(color);
      const token = theme[value.startsWith('$') ? value.slice(1) : value];
      return token?.val ?? value;
    },
    [theme]
  );
}

/**
 * Series are memoised on their JSON, so a new array with the same numbers doesn't rebuild
 * anything; the memos read the data back from the key instead of the props.
 */
const seriesKey = (data: unknown) => JSON.stringify(data ?? null);

const defaultFormat = (value: number) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 2 });

const plain = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : undefined;

// ── LineChart ────────────────────────────────────────────────────

export type LineChartProps = Omit<ViewProps, 'children'> & {
  /** The series. Plain numbers are spaced evenly; `{ x, y }` pairs are placed by `x`. */
  data: LineChartPoint[];
  /** Height of the chart in px. Width fills the parent. */
  height?: number;
  /** `light` (blue on white) or `dark` (green on navy, with a glow and a white start dot). */
  variant?: LineChartVariant;
  /** Line color. Theme token or CSS color. Defaults to the variant's. */
  color?: Color;
  /** Line width in px. */
  strokeWidth?: number;
  /** Curve tension, 0 (straight segments, best for noisy data) to 0.5. */
  smoothing?: number;
  /** Fill under the line: a dotted grid fading in toward the end, a soft gradient, or nothing. */
  area?: 'dots' | 'gradient' | 'none';
  /** Color of the area dots or gradient. Defaults to the variant's. */
  areaColor?: Color;
  /** Distance between area dots in px. Default 11 (light), 9 (dark). */
  dotSpacing?: number;
  /** Area dot radius in px. Default 1.3 (light), 1 (dark). */
  dotRadius?: number;
  /**
   * How the dotted area fades: `vertical` is strongest under the line and fades toward the
   * bottom (light default), `horizontal` fades in toward the end (dark default).
   */
  areaFade?: 'vertical' | 'horizontal';
  /** Soft glow under the line. Defaults to on for `dark`. */
  glow?: boolean;
  /** Dot at the end of the line. It follows the tip while the line draws in. */
  endDot?: boolean;
  /** End dot radius in px. */
  endDotRadius?: number;
  /** Pulsing halo around the end dot. Stops under reduced motion and on unmount. */
  pulse?: boolean;
  /** Dot where the line starts. Defaults to on for `dark`. */
  startDot?: boolean;
  /** Start dot fill. Default white. */
  startDotColor?: Color;
  /** Ring around the start dot. Default `color10` on `light`, none on `dark`. */
  startDotStrokeColor?: Color;
  /** Faint horizontal line across the chart: `true` at the first value, or at a given value. */
  baseline?: boolean | number;
  /** Baseline color. Default `color7` on `light`. */
  baselineColor?: Color;
  /** Baseline dash pattern, e.g. `"4 3"`, or `false` for solid. Dashed on `light`, solid on `dark`. */
  baselineDash?: string | false;
  /**
   * Reference lines on the same scale, drawn under the main line, e.g. an index and a fixed
   * deposit to compare against. They fade in with the draw-in.
   */
  comparisons?: LineChartSeries[];
  /** Bottom of the scale. Defaults to the lowest value. */
  min?: number;
  /** Top of the scale. Defaults to the highest value. */
  max?: number;
  /** Space around the plot inside `height`. Defaults leave room for the dots, halo and labels. */
  insets?: LineChartInsets;
  /** Small caption under the start, e.g. "STARTED · 2 SEP". */
  startLabel?: ReactNode;
  /** Value under `startLabel`, e.g. "₹1,00,000". */
  startValue?: ReactNode;
  /** Small caption at the bottom right, level with `startLabel`, e.g. "3 YEARS". */
  endAxisLabel?: ReactNode;
  /** Small caption above the end dot, e.g. "NOW". */
  endLabel?: ReactNode;
  /** Value under `endLabel`, e.g. "+₹4,820 · 4.82%". */
  endValue?: ReactNode;
  /** Color of `endValue`. Defaults to the line color. */
  endValueColor?: Color;
  /** Color of the small captions. */
  labelColor?: Color;
  /** Color of `startValue`. */
  valueColor?: Color;
  /** Horizontal inset of the start and axis labels, in px. Default 0 (light), 16 (dark). */
  labelInset?: number;
  /** Font for the labels and values, e.g. "figtree" (a config font key). Defaults to the body font. */
  fontFamily?: string;
  /** Draw the line in on mount and whenever `data` changes. Reduced motion always shows it at once. */
  animate?: boolean;
  /** Draw-in duration in ms. */
  duration?: number;
  /** Wait before drawing in, in ms. */
  delay?: number;
  /** Called when the draw-in finishes (or at once when there is nothing to animate). */
  onAnimationEnd?: () => void;
  /**
   * Fade `endLabel` / `endValue` in once the draw-in finishes, instead of showing them from
   * the first frame. Shown at once with reduced motion or `animate={false}`.
   */
  revealEndLabel?: boolean;
  /** Draw the baseline dashed during the draw-in, then fade it to solid once the line lands. */
  solidifyBaseline?: boolean;
  /** Formats values for the screen-reader summary. */
  format?: (value: number) => string;
};

/**
 * Single-series line chart. The line draws in with a dash offset on the UI thread while the end
 * dot rides its tip, then the dot settles into a soft pulsing halo. Optional dotted or gradient
 * area, glow, start marker with a baseline, and start / end labels. Fills its parent's width.
 * Read out as one image with a start → end summary.
 */
export function LineChart({
  data,
  height = 160,
  variant = 'light',
  color,
  strokeWidth = 1.8,
  smoothing = 0,
  area = 'dots',
  areaColor,
  dotSpacing: dotSpacingProp,
  dotRadius: dotRadiusProp,
  areaFade: areaFadeProp,
  glow,
  endDot = true,
  endDotRadius,
  pulse = true,
  startDot,
  startDotColor,
  startDotStrokeColor,
  baseline,
  baselineColor,
  baselineDash: baselineDashProp,
  comparisons,
  min: minProp,
  max: maxProp,
  insets,
  startLabel,
  startValue,
  endAxisLabel,
  endLabel,
  endValue,
  endValueColor,
  labelColor,
  valueColor,
  labelInset: labelInsetProp,
  fontFamily,
  animate = true,
  duration = 1600,
  delay = 120,
  onAnimationEnd,
  revealEndLabel = false,
  solidifyBaseline = false,
  format = defaultFormat,
  'aria-label': ariaLabel,
  ...rest
}: LineChartProps) {
  const resolve = useColorResolver();
  const reducedMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const palette = PALETTE[variant];
  const dark = variant === 'dark';

  const showGlow = glow ?? dark;
  const showStart = startDot ?? dark;
  const dotR = endDotRadius ?? (dark ? 6 : 5);
  const haloR = dotR * (dark ? 2.1 : 2.2);
  const dotSpacing = dotSpacingProp ?? (dark ? 9 : 11);
  const dotRadius = dotRadiusProp ?? (dark ? 1 : 1.3);
  const areaFade = areaFadeProp ?? (dark ? 'horizontal' : 'vertical');
  const baselineDash = baselineDashProp ?? (dark ? false : DASH);
  const labelInset = labelInsetProp ?? (dark ? 16 : 0);
  const font = fontFamily as TextProps['fontFamily'];
  const hasStartLabel = startLabel != null || startValue != null;
  const hasBottomLabels = hasStartLabel || endAxisLabel != null;
  const hasEndLabel = endLabel != null || endValue != null;

  const pad = {
    top: insets?.top ?? (hasEndLabel ? 56 : endDot ? haloR + 2 : 4),
    right: insets?.right ?? (endDot ? (dark ? haloR + 2 : haloR + 6) : strokeWidth),
    bottom: insets?.bottom ?? (hasBottomLabels ? (dark ? 52 : 54) : 4),
    left: insets?.left ?? (showStart ? dotR + 1 : strokeWidth),
  };

  // ── Data → points ──
  const dataKey = seriesKey(data);
  const { values, xsRaw } = useMemo(() => {
    const points = JSON.parse(dataKey) as LineChartPoint[];
    return {
      values: points.map((p) => (typeof p === 'number' ? p : p.y)),
      xsRaw: points.map((p, i) => (typeof p === 'number' ? i : p.x)),
    };
  }, [dataKey]);
  const compKey = seriesKey((comparisons ?? []).map((c) => c.data));
  const compData = useMemo(() => JSON.parse(compKey) as LineChartPoint[][], [compKey]);
  const compValues = useMemo(
    () => compData.flatMap((series) => series.map((p) => (typeof p === 'number' ? p : p.y))),
    [compData]
  );
  const baseValue =
    typeof baseline === 'number' ? baseline : baseline ? values[0] : undefined;
  const extra = [...compValues, ...(baseValue != null ? [baseValue] : [])];
  const lo = minProp ?? Math.min(...values, ...extra);
  const hi = maxProp ?? Math.max(...values, ...extra);

  const plotW = Math.max(width - pad.left - pad.right, 1);
  const plotH = Math.max(height - pad.top - pad.bottom, 1);
  const plotBottom = pad.top + plotH;
  // Light closes the area at the bottom of the plot so it stays clear of the labels under it;
  // dark keeps its dotted field running to the bottom edge.
  const areaBottom = dark ? height : plotBottom;
  const toY = useCallback(
    (v: number) => (hi === lo ? pad.top + plotH / 2 : pad.top + ((hi - v) / (hi - lo)) * plotH),
    [hi, lo, pad.top, plotH]
  );

  const geometry = useMemo<Geometry | null>(() => {
    if (width === 0 || values.length === 0) return null;
    const x0 = Math.min(...xsRaw);
    const x1 = Math.max(...xsRaw);
    const pts =
      values.length === 1
        ? [
            { x: pad.left, y: toY(values[0]) },
            { x: pad.left + plotW, y: toY(values[0]) },
          ]
        : values.map((v, i) => ({
            x: pad.left + (x1 === x0 ? 0 : ((xsRaw[i] - x0) / (x1 - x0)) * plotW),
            y: toY(v),
          }));
    return buildGeometry(pts, smoothing, areaBottom);
  }, [values, xsRaw, width, areaBottom, smoothing, toY, pad.left, plotW]);

  // Reference lines share the scale. `{ x, y }` pairs use the main series' x range.
  const compPaths = useMemo<string[]>(() => {
    if (width === 0 || compData.length === 0) return [];
    const x0 = Math.min(...xsRaw);
    const x1 = Math.max(...xsRaw);
    return compData.map((series) => {
      const n = series.length;
      if (n === 0) return '';
      const pts = series.map((p, i) => {
        const t =
          typeof p === 'number' ? (n === 1 ? 0 : i / (n - 1)) : x1 === x0 ? 0 : (p.x - x0) / (x1 - x0);
        return { x: pad.left + t * plotW, y: toY(typeof p === 'number' ? p : p.y) };
      });
      if (pts.length === 1) pts.push({ x: pad.left + plotW, y: pts[0].y });
      return buildGeometry(pts, smoothing, plotBottom).d;
    });
  }, [compData, xsRaw, width, plotBottom, smoothing, toY, pad.left, plotW]);

  // Comparison styles, compared by value like the data.
  const compStyleKey = JSON.stringify(
    (comparisons ?? []).map((c) => ({ color: c.color, strokeWidth: c.strokeWidth, dash: c.dash, dashed: c.dashed }))
  );
  const compLines = useMemo(() => {
    const styles = JSON.parse(compStyleKey) as Pick<LineChartSeries, 'color' | 'strokeWidth' | 'dash' | 'dashed'>[];
    return compPaths.flatMap((d, i) => {
      const c = styles[i];
      if (!d || !c) return [];
      const w = c.strokeWidth ?? 1.5;
      return [{ d, color: resolve(c.color ?? 'color10'), width: w, ...dashStyle(c.dash, c.dashed, w) }];
    });
  }, [compPaths, resolve, compStyleKey]);

  // ── Animation ──
  const progress = useSharedValue(animate && !reducedMotion ? 0 : 1);
  const halo = useSharedValue(0);
  /** 0 → 1 after the draw-in lands: drives `revealEndLabel` and `solidifyBaseline`. */
  const reveal = useSharedValue(animate && !reducedMotion ? 0 : 1);

  const onEndRef = useRef(onAnimationEnd);
  useEffect(() => {
    onEndRef.current = onAnimationEnd;
  });
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const finish = useCallback(() => {
    if (mounted.current) onEndRef.current?.();
  }, []);

  // The halo loop starts when the draw-in lands, and follows `pulse` afterwards without a replay.
  const loop = pulse && endDot && !reducedMotion;
  const looping = useSharedValue(loop);
  useEffect(() => {
    looping.set(loop);
    if (!loop) {
      cancelAnimation(halo);
      halo.set(0);
    } else if (progress.get() === 1) {
      halo.set(pulseLoop());
    }
    return () => cancelAnimation(halo);
  }, [loop, looping, halo, progress]);

  useEffect(() => {
    if (!geometry) return;
    cancelAnimation(halo);
    halo.set(0);
    if (!animate || reducedMotion || duration === 0) {
      progress.set(1);
      reveal.set(1);
      if (looping.get()) halo.set(pulseLoop());
      finish();
    } else {
      progress.set(0);
      reveal.set(0);
      progress.set(
        withDelay(
          delay,
          withTiming(1, { duration, easing: Easing.inOut(Easing.cubic) }, (done) => {
            if (!done) return;
            reveal.set(withTiming(1, { duration: REVEAL_MS, easing: Easing.out(Easing.cubic) }));
            if (looping.get()) halo.set(pulseLoop());
            scheduleOnRN(finish);
          })
        )
      );
    }
    return () => {
      cancelAnimation(progress);
      cancelAnimation(reveal);
    };
  }, [geometry, animate, reducedMotion, duration, delay, progress, reveal, halo, looping, finish]);

  const endLabelStyle = useAnimatedStyle(() => ({ opacity: revealEndLabel ? reveal.get() : 1 }));
  const dashedBaseProps = useAnimatedProps(() => ({ strokeOpacity: 1 - reveal.get() }));
  const solidBaseProps = useAnimatedProps(() => ({ strokeOpacity: reveal.get() }));

  // ── Colors ──
  const stroke = resolve(color ?? palette.stroke);
  const dotsColor = resolve(areaColor ?? (area === 'gradient' ? (color ?? palette.stroke) : palette.dots));
  const baseStroke = resolve(baselineColor ?? palette.baseline);
  const startFill = resolve(startDotColor ?? palette.startDot);
  const startRingColor = startDotStrokeColor ?? palette.startDotStroke;
  const startRing = startRingColor != null ? resolve(startRingColor) : undefined;

  // SVG ids must be unique per chart and safe inside url(#…).
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ids = { dots: `lc-dots-${uid}`, fade: `lc-fade-${uid}`, mask: `lc-mask-${uid}`, grad: `lc-grad-${uid}` };

  // ── Summary ──
  const first = values[0];
  const last = values[values.length - 1];
  let summary = 'Line chart, no data';
  if (values.length > 0) {
    const change = first !== 0 ? Math.round(((last - first) / Math.abs(first)) * 1000) / 10 : null;
    const startText = plain(startLabel);
    const endText = plain(endLabel);
    summary =
      `Line chart from ${format(first)}${startText ? ` (${startText})` : ''} ` +
      `to ${format(last)}${endText ? ` (${endText})` : ''}` +
      (change ? `, ${change > 0 ? 'up' : 'down'} ${Math.abs(change)}%` : '') +
      `. Low ${format(Math.min(...values))}, high ${format(Math.max(...values))}.`;
    for (const c of comparisons ?? []) {
      const lastPoint = c.data[c.data.length - 1];
      if (!c.label || lastPoint == null) continue;
      summary += ` ${c.label} ends at ${format(typeof lastPoint === 'number' ? lastPoint : lastPoint.y)}.`;
    }
  }

  const labelTint = (labelColor ?? palette.label) as Color;
  const valueTint = (valueColor ?? palette.value) as Color;
  const endTint = (endValueColor ?? color ?? palette.stroke) as Color;
  const baseY = baseValue != null ? toY(baseValue) : null;
  const startLabelTop = (baseY ?? geometry?.start.y ?? plotBottom) + (dark ? 10 : LABEL_GAP);

  return (
    <View
      role="img"
      aria-label={ariaLabel ?? summary}
      {...NATIVE_GROUP}
      position="relative"
      width="100%"
      height={height}
      onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}
      {...rest}
    >
      {geometry ? (
        <Svg
          aria-hidden
          width={width}
          height={height}
          style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}
        >
          <Defs>
            {area === 'dots' ? (
              <>
                {/* On light, rows line up so the lowest sits DOTS_LIFT above the bottom of the plot. */}
                <Pattern
                  id={ids.dots}
                  patternUnits="userSpaceOnUse"
                  x={pad.left}
                  y={dark ? 0 : plotBottom - DOTS_LIFT - dotSpacing / 2}
                  width={dotSpacing}
                  height={dotSpacing}
                >
                  <Circle cx={dotSpacing / 2} cy={dotSpacing / 2} r={dotRadius} fill={dotsColor} />
                </Pattern>
                {areaFade === 'vertical' ? (
                  // Strongest just under the line, faint at the bottom, as in the design.
                  <LinearGradient
                    id={ids.fade}
                    gradientUnits="userSpaceOnUse"
                    x1={0}
                    y1={pad.top}
                    x2={0}
                    y2={plotBottom}
                  >
                    <Stop offset="0" stopColor="#fff" stopOpacity={0.36} />
                    <Stop offset="1" stopColor="#fff" stopOpacity={0.05} />
                  </LinearGradient>
                ) : (
                  <LinearGradient id={ids.fade} x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#fff" stopOpacity={0} />
                    <Stop offset="0.3" stopColor="#fff" stopOpacity={0.15} />
                    <Stop offset="1" stopColor="#fff" stopOpacity={dark ? 0.55 : 0.6} />
                  </LinearGradient>
                )}
                <Mask id={ids.mask} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
                  <Path d={geometry.area} fill={`url(#${ids.fade})`} />
                </Mask>
              </>
            ) : area === 'gradient' ? (
              <LinearGradient id={ids.grad} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={dotsColor} stopOpacity={dark ? 0.28 : 0.18} />
                <Stop offset="1" stopColor={dotsColor} stopOpacity={0} />
              </LinearGradient>
            ) : null}
          </Defs>

          {baseY != null && solidifyBaseline && baselineDash ? (
            <>
              {/* Dashed while drawing, cross-faded to solid once the line lands. */}
              <AnimatedLine
                x1={0}
                x2={width}
                y1={baseY}
                y2={baseY}
                stroke={baseStroke}
                strokeWidth={1}
                strokeDasharray={baselineDash}
                animatedProps={dashedBaseProps}
              />
              <AnimatedLine
                x1={0}
                x2={width}
                y1={baseY}
                y2={baseY}
                stroke={baseStroke}
                strokeWidth={1}
                animatedProps={solidBaseProps}
              />
            </>
          ) : baseY != null ? (
            <Line
              x1={0}
              x2={width}
              y1={baseY}
              y2={baseY}
              stroke={baseStroke}
              strokeWidth={1}
              strokeDasharray={baselineDash || undefined}
            />
          ) : null}

          {area === 'dots' ? (
            <DotsArea
              progress={progress}
              width={width}
              height={height}
              fill={`url(#${ids.dots})`}
              mask={`url(#${ids.mask})`}
            />
          ) : area === 'gradient' ? (
            <GradientArea progress={progress} d={geometry.area} fill={`url(#${ids.grad})`} />
          ) : null}

        </Svg>
      ) : null}

      {geometry && compLines.length > 0 ? (
        <ComparisonLayer geometry={geometry} progress={progress} width={width} height={height} lines={compLines} />
      ) : null}

      {geometry ? (
        <Svg
          aria-hidden
          width={width}
          height={height}
          style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}
        >
          {showGlow ? (
            <>
              <DrawPath geometry={geometry} progress={progress} color={stroke} width={strokeWidth * 6} opacity={0.05} />
              <DrawPath geometry={geometry} progress={progress} color={stroke} width={strokeWidth * 3} opacity={0.12} />
            </>
          ) : null}
          <DrawPath geometry={geometry} progress={progress} color={stroke} width={strokeWidth} opacity={1} />

          {showStart ? (
            <Circle
              cx={geometry.start.x}
              cy={geometry.start.y}
              r={startRing ? dotR - 1.25 : dotR - 1}
              fill={startFill}
              stroke={startRing}
              strokeWidth={startRing ? 1.5 : 0}
            />
          ) : null}

          {endDot ? (
            <TipDot
              geometry={geometry}
              progress={progress}
              halo={halo}
              color={stroke}
              radius={dotR}
              haloRadius={haloR}
              haloOpacity={showGlow ? 0.24 : dark ? 0.2 : 0.16}
            />
          ) : null}
        </Svg>
      ) : null}

      {hasStartLabel && geometry ? (
        <YStack aria-hidden position="absolute" left={labelInset} top={startLabelTop} gap={2}>
          <Caption color={labelTint} font={font} dark={dark}>
            {startLabel}
          </Caption>
          <Value color={valueTint} font={font} dark={dark}>
            {startValue}
          </Value>
        </YStack>
      ) : null}

      {endAxisLabel != null && geometry ? (
        <YStack aria-hidden position="absolute" right={labelInset} top={startLabelTop} ai="flex-end">
          <Caption color={labelTint} font={font} dark={dark}>
            {endAxisLabel}
          </Caption>
        </YStack>
      ) : null}

      {hasEndLabel && geometry ? (
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }, endLabelStyle]}
        >
          <YStack
            aria-hidden
            position="absolute"
            right={Math.max(0, width - geometry.end.x - dotR)}
            bottom={height - geometry.end.y + haloR + 6}
            ai="flex-end"
            gap={2}
          >
            <Caption color={labelTint} font={font} dark={dark}>
              {endLabel}
            </Caption>
            <Value color={endTint} font={font} dark={dark}>
              {endValue}
            </Value>
          </YStack>
        </Animated.View>
      ) : null}
    </View>
  );
}

// ── Pieces ───────────────────────────────────────────────────────

function DrawPath({
  geometry,
  progress,
  color,
  width,
  opacity,
}: {
  geometry: Geometry;
  progress: SharedValue<number>;
  color: string;
  width: number;
  opacity: number;
}) {
  const length = geometry.length + 1;
  const props = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.get()),
    // Hidden until drawing starts, so the round cap doesn't leave a dot.
    strokeOpacity: progress.get() > 0 ? opacity : 0,
  }));
  return (
    <AnimatedPath
      d={geometry.d}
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

/** Areas fade in over the later part of the draw-in. */
function useAreaFade(progress: SharedValue<number>) {
  return useAnimatedProps(() => ({
    opacity: interpolate(progress.get(), [0.35, 1], [0, 1], 'clamp'),
  }));
}

function DotsArea({
  progress,
  width,
  height,
  fill,
  mask,
}: {
  progress: SharedValue<number>;
  width: number;
  height: number;
  fill: string;
  mask: string;
}) {
  const props = useAreaFade(progress);
  return (
    <AnimatedRect x={0} y={0} width={width} height={height} fill={fill} mask={mask} animatedProps={props} />
  );
}

function GradientArea({ progress, d, fill }: { progress: SharedValue<number>; d: string; fill: string }) {
  const props = useAreaFade(progress);
  return <AnimatedPath d={d} fill={fill} animatedProps={props} />;
}

/** Where a line drawn to `progress` (0 to 1 of its length) ends. */
function tipAt(xs: number[], ys: number[], ls: number[], progress: number) {
  'worklet';
  const n = ls.length;
  if (n < 2) return { x: xs[0], y: ys[0] };
  const total = ls[n - 1];
  const target = progress * total;
  if (target >= total) return { x: xs[n - 1], y: ys[n - 1] };
  let lo = 1;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (ls[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  const a = ls[lo - 1];
  const b = ls[lo];
  const t = b > a ? Math.min(Math.max((target - a) / (b - a), 0), 1) : 1;
  return { x: xs[lo - 1] + (xs[lo] - xs[lo - 1]) * t, y: ys[lo - 1] + (ys[lo] - ys[lo - 1]) * t };
}

/** Bleed around the comparison layer, so strokes at the plot edges aren't cut. */
const REVEAL_BLEED = 6;

/**
 * Reference lines, revealed left to right in step with the main line's tip. A box that
 * grows with the tip clips them, so dashed and dotted patterns stay intact while drawing.
 */
function ComparisonLayer({
  geometry,
  progress,
  width,
  height,
  lines,
}: {
  geometry: Geometry;
  progress: SharedValue<number>;
  width: number;
  height: number;
  lines: { d: string; color: string; width: number; dasharray: string | undefined; cap: 'butt' | 'round' }[];
}) {
  const { xs, ys, ls } = geometry;
  const style = useAnimatedStyle(() => {
    const p = progress.get();
    const x = p >= 1 ? width : tipAt(xs, ys, ls, p).x;
    return { width: p <= 0 ? 0 : x + REVEAL_BLEED };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', left: -REVEAL_BLEED, top: -REVEAL_BLEED, height: height + REVEAL_BLEED * 2, overflow: 'hidden' },
        style,
      ]}
    >
      <Svg width={width + REVEAL_BLEED * 2} height={height + REVEAL_BLEED * 2}>
        <G transform={`translate(${REVEAL_BLEED} ${REVEAL_BLEED})`}>
          {lines.map((l, i) => (
            <Path
              key={i}
              d={l.d}
              fill="none"
              stroke={l.color}
              strokeWidth={l.width}
              strokeDasharray={l.dasharray}
              strokeLinecap={l.cap}
              strokeLinejoin="round"
            />
          ))}
        </G>
      </Svg>
    </Animated.View>
  );
}

export type LineChartSwatchProps = {
  /** Line color. Default `color10`. */
  color?: Color;
  /** Line width in px. Default `1.5`. */
  strokeWidth?: number;
  /** Same styles as a comparison line. Default `'dashed'`. */
  dash?: LineChartDash;
  /** Default 18. */
  width?: number;
  /** Default 8. */
  height?: number;
};

/** A short line sample for a legend, styled like a comparison line, e.g. next to "Nifty 50". */
export function LineChartSwatch({
  color = 'color10',
  strokeWidth = 1.5,
  dash = 'dashed',
  width = 18,
  height = 8,
}: LineChartSwatchProps) {
  const resolve = useColorResolver();
  const { dasharray, cap } = dashStyle(dash, undefined, strokeWidth);
  const inset = cap === 'round' ? strokeWidth / 2 : 0;
  return (
    <View aria-hidden width={width} height={height} flexShrink={0}>
      <Svg width={width} height={height}>
        <Line
          x1={inset}
          x2={width - inset}
          y1={height / 2}
          y2={height / 2}
          stroke={resolve(color)}
          strokeWidth={strokeWidth}
          strokeDasharray={dasharray}
          strokeLinecap={cap}
        />
      </Svg>
    </View>
  );
}

function TipDot({
  geometry,
  progress,
  halo,
  color,
  radius,
  haloRadius,
  haloOpacity,
}: {
  geometry: Geometry;
  progress: SharedValue<number>;
  halo: SharedValue<number>;
  color: string;
  radius: number;
  haloRadius: number;
  haloOpacity: number;
}) {
  const { xs, ys, ls } = geometry;

  // Where the drawn line currently ends: a binary search over the length samples.
  const tip = useDerivedValue(() => tipAt(xs, ys, ls, progress.get()));

  const dotProps = useAnimatedProps(() => ({
    cx: tip.get().x,
    cy: tip.get().y,
    opacity: progress.get() > 0 ? 1 : 0,
  }));
  const haloProps = useAnimatedProps(() => ({
    cx: tip.get().x,
    cy: tip.get().y,
    // The soft halo grows in as the line settles.
    opacity: interpolate(progress.get(), [0.85, 1], [0, haloOpacity], 'clamp'),
  }));
  const pulseProps = useAnimatedProps(() => {
    const p = halo.get();
    return {
      cx: tip.get().x,
      cy: tip.get().y,
      r: haloRadius + p * haloRadius * 0.8,
      opacity: p > 0 ? 0.3 * (1 - p) : 0,
    };
  });

  return (
    <>
      <AnimatedCircle r={haloRadius} fill={color} animatedProps={haloProps} />
      <AnimatedCircle r={haloRadius} fill={color} animatedProps={pulseProps} />
      <AnimatedCircle r={radius} fill={color} animatedProps={dotProps} />
    </>
  );
}

type LabelProps = { color: Color; font: TextProps['fontFamily']; dark: boolean; children: ReactNode };

/** Small uppercase caption: 10/14 semibold, 0.08em tracking on `light`. */
function Caption({ color, font, dark, children }: LabelProps) {
  if (children == null) return null;
  if (typeof children !== 'string' && typeof children !== 'number') return <>{children}</>;
  return (
    <Text
      fontFamily={font}
      fontSize={dark ? 11 : 10}
      lineHeight="14px"
      fontWeight={dark ? '400' : '600'}
      letterSpacing={dark ? 1.1 : 0.8}
      textTransform="uppercase"
      color={color as ColorTokens}
    >
      {children}
    </Text>
  );
}

/** Value under a caption: 14/20 semibold on `light`. */
function Value({ color, font, dark, children }: LabelProps) {
  if (children == null) return null;
  if (typeof children !== 'string' && typeof children !== 'number') return <>{children}</>;
  return (
    <Text
      fontFamily={font}
      fontSize={dark ? 15 : 14}
      lineHeight="20px"
      fontWeight={dark ? '400' : '600'}
      color={color as ColorTokens}
    >
      {children}
    </Text>
  );
}

/** `LineChart.Swatch`: the same as `LineChartSwatch`. */
LineChart.Swatch = LineChartSwatch;
