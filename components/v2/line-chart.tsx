import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, type LayoutChangeEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedProps,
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
  Line,
  LinearGradient,
  Mask,
  Path,
  Pattern,
  Rect,
  Stop,
} from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { Text, View, YStack, useTheme, type ColorTokens, type ViewProps } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

type Color = NonNullable<ViewProps['backgroundColor']> | (string & {});

/** A plain value (spaced evenly) or an `{ x, y }` pair (placed by `x`). */
export type LineChartPoint = number | { x: number; y: number };

export type LineChartVariant = 'light' | 'dark';

export type LineChartInsets = { top?: number; right?: number; bottom?: number; left?: number };

/** Native screen readers only treat a View as one element when it is `accessible`. */
const NATIVE_GROUP = Platform.OS === 'web' ? {} : { accessible: true };

/** Colors per variant, matched to the design: blue on white, green on navy. */
const PALETTE = {
  light: {
    stroke: '#2459E0',
    dots: '#2459E0',
    baseline: 'rgba(15, 23, 42, 0.12)',
    startDot: '#2459E0',
    label: 'color10',
    value: 'color12',
  },
  dark: {
    stroke: '#4ADE80',
    dots: '#A8B8FF',
    baseline: 'rgba(255, 255, 255, 0.22)',
    startDot: '#FFFFFF',
    label: 'rgba(255, 255, 255, 0.62)',
    value: '#FFFFFF',
  },
} as const;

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
  /** Distance between area dots in px. */
  dotSpacing?: number;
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
  /** Start dot color. */
  startDotColor?: Color;
  /** Faint horizontal line across the chart: `true` at the first value, or at a given value. */
  baseline?: boolean | number;
  baselineColor?: Color;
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
  /** Horizontal inset of the start label, in px. */
  labelInset?: number;
  /** Draw the line in on mount and whenever `data` changes. Reduced motion always shows it at once. */
  animate?: boolean;
  /** Draw-in duration in ms. */
  duration?: number;
  /** Wait before drawing in, in ms. */
  delay?: number;
  /** Called when the draw-in finishes (or at once when there is nothing to animate). */
  onAnimationEnd?: () => void;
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
  strokeWidth = 1.75,
  smoothing = 0,
  area = 'dots',
  areaColor,
  dotSpacing = 9,
  glow,
  endDot = true,
  endDotRadius,
  pulse = true,
  startDot,
  startDotColor,
  baseline,
  baselineColor,
  min: minProp,
  max: maxProp,
  insets,
  startLabel,
  startValue,
  endLabel,
  endValue,
  endValueColor,
  labelColor,
  valueColor,
  labelInset = 16,
  animate = true,
  duration = 1600,
  delay = 120,
  onAnimationEnd,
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
  const haloR = dotR * 2.1;
  const hasStartLabel = startLabel != null || startValue != null;
  const hasEndLabel = endLabel != null || endValue != null;

  const pad = {
    top: insets?.top ?? (hasEndLabel ? 56 : endDot ? haloR + 2 : 4),
    right: insets?.right ?? (endDot ? haloR + 2 : strokeWidth),
    bottom: insets?.bottom ?? (hasStartLabel ? 52 : 4),
    left: insets?.left ?? (showStart ? dotR : strokeWidth),
  };

  // ── Data → points ──
  const values = useMemo(() => data.map((p) => (typeof p === 'number' ? p : p.y)), [data]);
  const xsRaw = useMemo(
    () => data.map((p, i) => (typeof p === 'number' ? i : p.x)),
    [data]
  );
  const dataKey = useMemo(
    () => data.map((p) => (typeof p === 'number' ? p : `${p.x}:${p.y}`)).join(','),
    [data]
  );
  const baseValue =
    typeof baseline === 'number' ? baseline : baseline ? values[0] : undefined;
  const lo = minProp ?? Math.min(...values, ...(baseValue != null ? [baseValue] : []));
  const hi = maxProp ?? Math.max(...values, ...(baseValue != null ? [baseValue] : []));

  const plotW = Math.max(width - pad.left - pad.right, 1);
  const plotH = Math.max(height - pad.top - pad.bottom, 1);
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
    return buildGeometry(pts, smoothing, height);
    // dataKey stands in for values/xsRaw so a new array with the same numbers doesn't rebuild.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataKey, width, height, smoothing, toY, pad.left, plotW]);

  // ── Animation ──
  const progress = useSharedValue(animate && !reducedMotion ? 0 : 1);
  const halo = useSharedValue(0);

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
      if (looping.get()) halo.set(pulseLoop());
      finish();
    } else {
      progress.set(0);
      progress.set(
        withDelay(
          delay,
          withTiming(1, { duration, easing: Easing.inOut(Easing.cubic) }, (done) => {
            if (!done) return;
            if (looping.get()) halo.set(pulseLoop());
            scheduleOnRN(finish);
          })
        )
      );
    }
    return () => cancelAnimation(progress);
  }, [geometry, animate, reducedMotion, duration, delay, progress, halo, looping, finish]);

  // ── Colors ──
  const stroke = resolve(color ?? palette.stroke);
  const dotsColor = resolve(areaColor ?? (area === 'gradient' ? (color ?? palette.stroke) : palette.dots));
  const baseStroke = resolve(baselineColor ?? palette.baseline);
  const startFill = resolve(startDotColor ?? palette.startDot);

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
  }

  const labelTint = (labelColor ?? palette.label) as Color;
  const valueTint = (valueColor ?? palette.value) as Color;
  const endTint = (endValueColor ?? color ?? palette.stroke) as Color;
  const baseY = baseValue != null ? toY(baseValue) : null;
  const startLabelTop = (baseY ?? geometry?.start.y ?? height - pad.bottom) + 10;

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
                <Pattern
                  id={ids.dots}
                  patternUnits="userSpaceOnUse"
                  x={pad.left}
                  y={0}
                  width={dotSpacing}
                  height={dotSpacing}
                >
                  <Circle cx={dotSpacing / 2} cy={dotSpacing / 2} r={1} fill={dotsColor} />
                </Pattern>
                <LinearGradient id={ids.fade} x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor="#fff" stopOpacity={0} />
                  <Stop offset="0.3" stopColor="#fff" stopOpacity={0.15} />
                  <Stop offset="1" stopColor="#fff" stopOpacity={dark ? 0.55 : 0.6} />
                </LinearGradient>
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

          {baseY != null ? (
            <Line x1={0} x2={width} y1={baseY} y2={baseY} stroke={baseStroke} strokeWidth={1} />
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

          {showGlow ? (
            <>
              <DrawPath geometry={geometry} progress={progress} color={stroke} width={strokeWidth * 6} opacity={0.05} />
              <DrawPath geometry={geometry} progress={progress} color={stroke} width={strokeWidth * 3} opacity={0.12} />
            </>
          ) : null}
          <DrawPath geometry={geometry} progress={progress} color={stroke} width={strokeWidth} opacity={1} />

          {showStart ? (
            <Circle cx={geometry.start.x} cy={geometry.start.y} r={dotR - 1} fill={startFill} />
          ) : null}

          {endDot ? (
            <TipDot
              geometry={geometry}
              progress={progress}
              halo={halo}
              color={stroke}
              radius={dotR}
              haloRadius={haloR}
              glow={showGlow}
            />
          ) : null}
        </Svg>
      ) : null}

      {hasStartLabel && geometry ? (
        <YStack aria-hidden position="absolute" left={labelInset} top={startLabelTop} gap={2}>
          <Caption color={labelTint}>{startLabel}</Caption>
          <Value color={valueTint}>{startValue}</Value>
        </YStack>
      ) : null}

      {hasEndLabel && geometry ? (
        <YStack
          aria-hidden
          position="absolute"
          right={Math.max(0, width - geometry.end.x - dotR)}
          bottom={height - geometry.end.y + haloR + 6}
          ai="flex-end"
          gap={2}
        >
          <Caption color={labelTint}>{endLabel}</Caption>
          <Value color={endTint}>{endValue}</Value>
        </YStack>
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

function TipDot({
  geometry,
  progress,
  halo,
  color,
  radius,
  haloRadius,
  glow,
}: {
  geometry: Geometry;
  progress: SharedValue<number>;
  halo: SharedValue<number>;
  color: string;
  radius: number;
  haloRadius: number;
  glow: boolean;
}) {
  const { xs, ys, ls } = geometry;
  const total = ls[ls.length - 1];

  // Where the drawn line currently ends: a binary search over the length samples.
  const tip = useDerivedValue(() => {
    const n = ls.length;
    if (n < 2) return { x: xs[0], y: ys[0] };
    const target = progress.get() * total;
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
  });

  const dotProps = useAnimatedProps(() => ({
    cx: tip.get().x,
    cy: tip.get().y,
    opacity: progress.get() > 0 ? 1 : 0,
  }));
  const haloProps = useAnimatedProps(() => ({
    cx: tip.get().x,
    cy: tip.get().y,
    // The soft halo grows in as the line settles.
    opacity: interpolate(progress.get(), [0.85, 1], [0, glow ? 0.24 : 0.2], 'clamp'),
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

function Caption({ color, children }: { color: Color; children: ReactNode }) {
  if (children == null) return null;
  if (typeof children !== 'string' && typeof children !== 'number') return <>{children}</>;
  return (
    <Text
      fontSize={11}
      lineHeight="14px"
      letterSpacing={1.1}
      textTransform="uppercase"
      color={color as ColorTokens}
    >
      {children}
    </Text>
  );
}

function Value({ color, children }: { color: Color; children: ReactNode }) {
  if (children == null) return null;
  if (typeof children !== 'string' && typeof children !== 'number') return <>{children}</>;
  return (
    <Text fontSize={15} lineHeight="20px" color={color as ColorTokens}>
      {children}
    </Text>
  );
}
