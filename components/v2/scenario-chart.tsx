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
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Text, View, XStack, YStack, useTheme, type ViewProps, type YStackProps } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Color = NonNullable<ViewProps['backgroundColor']>;
type Point = { x: number; y: number };

/** Space kept above the highest and below the lowest value, in px. */
const INSET = 8;
const LABEL_HEIGHT = 15;
/** Room for clip rectangles to reach past the plot (round caps, the end dot). */
const BLEED = 1000;
/**
 * The line is drawn on an SVG this much larger than the plot on every side. react-native-svg
 * on iOS clips to the view's frame even with overflow visible, which would cut the end dot,
 * round caps and anything at the plot's edges in half.
 */
const PAD = 12;
/** Area fill opacity at the line's edge and at the baseline, per side. */
const AREA_UP = [0.25, 0.04] as const;
const AREA_DOWN = [0.28, 0.04] as const;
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
  /**
   * `direction` (default): the whole line takes the up, down or flat color by where it ends.
   * `split`: the part above the start value is `upColor` and the part below is `downColor`.
   */
  colorMode?: 'direction' | 'split';
  /** Fill between the line and the baseline with a gradient in the line's color. */
  area?: boolean;
  /** Opacity of the area fill at its strongest, next to the line. */
  areaOpacity?: number;
  /** Show a dot where the line ends. */
  showEndDot?: boolean;
  /** Give the end dot a ring in the card color, so it stands off the line. */
  endDotRing?: boolean;
  /** Color of the end value label. Defaults to the color at the line's end. */
  endValueColor?: Color;
  /** Callout left of the end dot, e.g. "−10% · ₹90,000". A string is drawn as a tinted pill. */
  endBadge?: ReactNode;
  /** Pill background. Defaults by direction: green3, red3 or color3. */
  badgeTint?: Color;
  /** Pill text. Defaults by direction: green11, red11 or color11. */
  badgeTextColor?: Color;
  /** Anything to place just right of the end dot, e.g. a small marker. Decorative. */
  endAccessory?: ReactNode;
  /** Background of the card. Also the ring around the end dot. */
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
  height = 87,
  smoothing = 0.2,
  upColor = 'green10',
  downColor = 'red10',
  flatColor = 'color11',
  baselineColor = 'color9',
  valueColor = 'color12',
  labelColor = 'color9',
  captionColor = 'color12',
  strokeWidth = 2.5,
  colorMode = 'direction',
  area = false,
  areaOpacity,
  showEndDot = true,
  endDotRing = false,
  endValueColor,
  endBadge,
  badgeTint,
  badgeTextColor,
  endAccessory,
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
  const split = colorMode === 'split';
  // In split mode every color follows the side the line ends on, which is `direction`.
  const endColor = lineColor;
  const tone = direction > 0 ? 'up' : direction < 0 ? 'down' : 'flat';
  const pillTint = badgeTint ?? (tone === 'up' ? 'green3' : tone === 'down' ? 'red3' : 'color3');
  const pillText = badgeTextColor ?? (tone === 'up' ? 'green11' : tone === 'down' ? 'red11' : 'color11');
  const ids = useId().replace(/[^a-zA-Z0-9_-]/g, '');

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
  // The area is revealed left to right by a clipping box that grows with the line.
  const areaStyle = useAnimatedStyle(() => ({ width: width * progress.get() }));
  const calloutStyle = useAnimatedStyle(() => ({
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
  const start = coords[0];
  const areaD = d && end && start ? `${d} L${end.x.toFixed(2)} ${fromY.toFixed(2)} L${start.x.toFixed(2)} ${fromY.toFixed(2)} Z` : '';
  const topY = Math.min(fromY, ...coords.map((c) => c.y));
  const bottomY = Math.max(fromY, ...coords.map((c) => c.y));
  const upFill = resolve(split ? upColor : lineColor);
  const downFill = resolve(split ? downColor : lineColor);
  const upOpacity = areaOpacity ?? AREA_UP[0];
  const downOpacity = areaOpacity ?? AREA_DOWN[0];
  const dotRadius = endDotRing ? Math.max(5, strokeWidth + 2) : strokeWidth + 2;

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
      borderRadius={8}
      backgroundColor={surfaceColor}
      // Design insets (10 / 8 / 16) minus the 1px border, which React Native draws outside the padding.
      paddingTop={9}
      paddingBottom={7}
      paddingHorizontal={15}
      gap={3}
      {...rest}
    >
      {caption != null ? (
        typeof caption === 'string' ? (
          <Text aria-hidden fontSize={12} lineHeight="16px" fontWeight="500" color={captionColor}>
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
            <Text key={i} fontSize={11} fontWeight="500" height={0} opacity={0} overflow="hidden">
              {t}
            </Text>
          ))}
          <Text
            position="absolute"
            right={0}
            top={fromY - LABEL_HEIGHT / 2}
            fontSize={11}
            lineHeight={`${LABEL_HEIGHT}px`}
            fontWeight="500"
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
              fontWeight="500"
              color={endValueColor ?? endColor}
            >
              {toText}
            </Text>
          ) : null}
        </View>

        <YStack flex={1} marginRight={14} gap={12}>
          <View
            height={height}
            onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
          >
            {width > 0 && area && areaD ? (
              // Its own layer, so the reveal is a plain animated width rather than an animated clip path.
              <Animated.View style={[{ position: 'absolute', left: 0, top: 0, height, overflow: 'hidden' }, areaStyle]}>
                <Svg width={width} height={height}>
                  <Defs>
                    <ClipPath id={`${ids}-au`}>
                      <Rect x={-BLEED} y={-BLEED} width={width + BLEED * 2} height={fromY + BLEED} />
                    </ClipPath>
                    <ClipPath id={`${ids}-ad`}>
                      <Rect x={-BLEED} y={fromY} width={width + BLEED * 2} height={BLEED} />
                    </ClipPath>
                    <LinearGradient id={`${ids}-gu`} x1="0" y1={topY} x2="0" y2={fromY} gradientUnits="userSpaceOnUse">
                      <Stop offset="0" stopColor={upFill} stopOpacity={upOpacity} />
                      <Stop offset="1" stopColor={upFill} stopOpacity={AREA_UP[1]} />
                    </LinearGradient>
                    <LinearGradient id={`${ids}-gd`} x1="0" y1={fromY} x2="0" y2={bottomY} gradientUnits="userSpaceOnUse">
                      <Stop offset="0" stopColor={downFill} stopOpacity={AREA_DOWN[1]} />
                      <Stop offset="1" stopColor={downFill} stopOpacity={downOpacity} />
                    </LinearGradient>
                  </Defs>
                  <Path d={areaD} fill={`url(#${ids}-gu)`} clipPath={`url(#${ids}-au)`} />
                  <Path d={areaD} fill={`url(#${ids}-gd)`} clipPath={`url(#${ids}-ad)`} />
                </Svg>
              </Animated.View>
            ) : null}
            {width > 0 ? (
              <Svg
                width={width + PAD * 2}
                height={height + PAD * 2}
                style={{ position: 'absolute', left: -PAD, top: -PAD }}
              >
                {split ? (
                  // Clip rectangles in the SVG's own coordinates (the plot sits PAD in), referenced
                  // from untransformed groups so every renderer reads them the same way.
                  <Defs>
                    <ClipPath id={`${ids}-lu`}>
                      <Rect x={0} y={0} width={width + PAD * 2} height={fromY + PAD} />
                    </ClipPath>
                    <ClipPath id={`${ids}-ld`}>
                      <Rect x={0} y={fromY + PAD} width={width + PAD * 2} height={height + PAD * 2} />
                    </ClipPath>
                  </Defs>
                ) : null}
                <G transform={`translate(${PAD} ${PAD})`}>
                  <Line
                    x1={0}
                    x2={width}
                    y1={fromY}
                    y2={fromY}
                    stroke={resolve(baselineColor)}
                    strokeWidth={1}
                    strokeDasharray="3 3"
                  />
                </G>
                {split ? (
                  // One path drawn twice and clipped at the baseline: the gain part and the loss part.
                  <>
                    <G clipPath={`url(#${ids}-lu)`}>
                      <G transform={`translate(${PAD} ${PAD})`}>
                        <AnimatedPath
                          d={d}
                          fill="none"
                          stroke={resolve(upColor)}
                          strokeWidth={strokeWidth}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray={`${length} ${length}`}
                          animatedProps={lineProps}
                        />
                      </G>
                    </G>
                    <G clipPath={`url(#${ids}-ld)`}>
                      <G transform={`translate(${PAD} ${PAD})`}>
                        <AnimatedPath
                          d={d}
                          fill="none"
                          stroke={resolve(downColor)}
                          strokeWidth={strokeWidth}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray={`${length} ${length}`}
                          animatedProps={lineProps}
                        />
                      </G>
                    </G>
                  </>
                ) : (
                  <G transform={`translate(${PAD} ${PAD})`}>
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
                  </G>
                )}
                {showEndDot && end ? (
                  <AnimatedCircle
                    cx={end.x + PAD}
                    cy={end.y + PAD}
                    r={endDotRing ? dotRadius - 1 : dotRadius}
                    fill={resolve(endColor)}
                    stroke={endDotRing ? resolve(surfaceColor) : undefined}
                    strokeWidth={endDotRing ? 2 : 0}
                    animatedProps={dotProps}
                  />
                ) : null}
              </Svg>
            ) : null}

            {end && endBadge != null ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  { position: 'absolute', right: width - end.x + dotRadius + 3, top: end.y - 20, height: 40, justifyContent: 'center' },
                  calloutStyle,
                ]}
              >
                {typeof endBadge === 'string' || typeof endBadge === 'number' ? (
                  <View backgroundColor={pillTint as Color} borderRadius={10} paddingHorizontal={8} paddingVertical={3}>
                    <Text fontSize={11} lineHeight="14px" fontWeight="500" color={pillText as Color} numberOfLines={1}>
                      {endBadge}
                    </Text>
                  </View>
                ) : (
                  endBadge
                )}
              </Animated.View>
            ) : null}
            {end && endAccessory != null ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  { position: 'absolute', left: end.x + dotRadius, top: end.y - 20, height: 40, justifyContent: 'center' },
                  calloutStyle,
                ]}
              >
                {endAccessory}
              </Animated.View>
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
    <Text fontSize={11} lineHeight="14px" color={color}>
      {children}
    </Text>
  );
}
