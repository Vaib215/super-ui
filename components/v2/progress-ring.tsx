import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Text, View, YStack, useTheme, type ColorTokens, type ViewProps } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Color = ColorTokens | (string & {});

export type ProgressRingVariant = 'light' | 'dark';

/** Colors per variant. Dark matches the design: bright blue done, white current, dim blue to go. */
const PALETTE = {
  light: {
    fill: '#2459E0',
    current: 'color12',
    track: 'color4',
    text: 'color12',
    caption: 'color10',
  },
  dark: {
    fill: '#4C8DFF',
    current: '#FFFFFF',
    track: 'rgba(110, 140, 235, 0.3)',
    text: '#FFFFFF',
    caption: 'rgba(255, 255, 255, 0.62)',
  },
} as const;

const f = (n: number) => n.toFixed(2);

/**
 * One ring segment as a filled annular sector, inset by `corner` so a same-colored stroke of
 * `2 * corner` with round joins gives it softly rounded corners.
 */
function sectorPath(c: number, r: number, thickness: number, a0: number, a1: number, corner: number) {
  const ro = r + thickness / 2 - corner;
  const ri = Math.max(r - thickness / 2 + corner, 0.1);
  const oo = corner / ro;
  const oi = corner / ri;
  const s0 = a0 + oo;
  const s1 = a1 - oo;
  const e0 = a0 + oi;
  const e1 = a1 - oi;
  const large = s1 - s0 > Math.PI ? 1 : 0;
  const pt = (rad: number, a: number) => `${f(c + rad * Math.cos(a))} ${f(c + rad * Math.sin(a))}`;
  return (
    `M${pt(ro, s0)} A${f(ro)} ${f(ro)} 0 ${large} 1 ${pt(ro, s1)} ` +
    `L${pt(ri, e1)} A${f(ri)} ${f(ri)} 0 ${large} 0 ${pt(ri, e0)} Z`
  );
}

/** Full circle starting at the top, drawn clockwise, so a dash offset fills from 12 o'clock. */
function circlePath(c: number, r: number) {
  return `M${f(c)} ${f(c - r)} A${f(r)} ${f(r)} 0 1 1 ${f(c)} ${f(c + r)} A${f(r)} ${f(r)} 0 1 1 ${f(c)} ${f(c - r)}`;
}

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

export type ProgressRingProps = Omit<ViewProps, 'children'> & {
  /** Number of segments, or the maximum of a continuous ring. */
  total: number;
  /** How many are done. Animates when it changes. */
  value: number;
  /** Split the ring into `total` segments. Off draws one continuous arc. */
  segmented?: boolean;
  /** Segment shown in `currentColor` (the one in progress). Defaults to `value`; `null` for none. */
  current?: number | null;
  /** `dark` for navy cards (as in the design), `light` for white ones. */
  variant?: ProgressRingVariant;
  /** Outer diameter in px. */
  size?: number;
  /** Ring thickness in px. */
  thickness?: number;
  /** Space between segments in px. */
  gap?: number;
  /** Corner radius of each segment in px. Up to half the thickness (fully round ends). */
  cornerRadius?: number;
  /** Where the first segment starts, in degrees clockwise from 12 o'clock. */
  startAngle?: number;
  /** Color of finished segments. */
  color?: Color;
  /** Color of the current segment. */
  currentColor?: Color;
  /** Color of the remaining segments. */
  trackColor?: Color;
  /** Fixed colors for particular segments, e.g. `{ 12: '#D9A531' }` for a bonus slot. */
  segmentColors?: Partial<Record<number, Color>>;
  /** Small text under the fraction, e.g. "Counted". */
  caption?: ReactNode;
  /** Hide the default "value/total" centre text. */
  showValue?: boolean;
  /** Color of the centre fraction. */
  textColor?: Color;
  /** Color of the caption. */
  captionColor?: Color;
  /** Milliseconds for value changes. Reduced motion jumps straight there. */
  animationDuration?: number;
  /** Fill from empty on mount. */
  animateOnMount?: boolean;
  /** Read out as the value, e.g. "3 of 13 months counted". Defaults to "value of total caption". */
  valueText?: string;
  /** Custom centre content. Replaces the fraction and caption. */
  children?: ReactNode;
};

/**
 * Ring of rounded segments (or one continuous arc) showing how many of `total` are done, with the
 * one in progress highlighted and a fraction in the middle. Fills on the UI thread when `value`
 * changes. Announced as a progress bar with its value.
 */
export function ProgressRing({
  total,
  value,
  segmented = true,
  current,
  variant = 'light',
  size = 96,
  thickness,
  gap = 5,
  cornerRadius = 1.5,
  startAngle = 0,
  color,
  currentColor,
  trackColor,
  segmentColors,
  caption,
  showValue = true,
  textColor,
  captionColor,
  animationDuration = 700,
  animateOnMount = true,
  valueText,
  children,
  'aria-label': ariaLabel,
  ...rest
}: ProgressRingProps) {
  const resolve = useColorResolver();
  const reducedMotion = useReducedMotion();
  const palette = PALETTE[variant];

  const count = Math.max(1, Math.floor(total));
  const done = Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), count);
  const active = current === undefined ? (done < count ? Math.floor(done) : null) : current;
  const stroke = thickness ?? Math.max(4, Math.round(size * 0.075));
  const corner = Math.min(Math.max(cornerRadius, 0), stroke / 2);

  // ── Animation ──
  const progress = useSharedValue(animateOnMount && !reducedMotion ? 0 : done);
  useEffect(() => {
    progress.set(
      reducedMotion
        ? done
        : withTiming(done, { duration: animationDuration, easing: Easing.out(Easing.cubic) })
    );
    return () => cancelAnimation(progress);
  }, [done, reducedMotion, animationDuration, progress]);

  // ── Geometry ──
  const c = size / 2;
  const r = (size - stroke) / 2;
  const segments = useMemo(() => {
    if (!segmented) return [];
    const slot = (Math.PI * 2) / count;
    const gapAngle = Math.min(gap / r, slot * 0.8);
    const base = ((startAngle - 90) * Math.PI) / 180;
    return Array.from({ length: count }, (_, i) => {
      const a0 = base + i * slot + gapAngle / 2;
      return sectorPath(c, r, stroke, a0, a0 + slot - gapAngle, corner);
    });
  }, [segmented, count, gap, r, c, stroke, corner, startAngle]);
  const ring = useMemo(() => circlePath(c, r), [c, r]);

  const fill = resolve(color ?? palette.fill);
  const track = resolve(trackColor ?? palette.track);
  const now = resolve(currentColor ?? palette.current);

  const shown = Number.isInteger(done) ? String(done) : done.toFixed(1);
  const captionText = typeof caption === 'string' ? caption : undefined;
  const readout =
    valueText ?? `${shown} of ${count}${captionText ? ` ${captionText.toLowerCase()}` : ''}`;

  return (
    <View
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={count}
      aria-valuenow={done}
      aria-valuetext={readout}
      width={size}
      height={size}
      ai="center"
      jc="center"
      {...rest}
    >
      <Svg aria-hidden width={size} height={size} style={{ position: 'absolute', left: 0, top: 0 }}>
        {segmented ? (
          segments.map((d, i) => {
            const fixed = segmentColors?.[i];
            return (
              <Segment
                key={i}
                d={d}
                index={i}
                progress={progress}
                corner={corner}
                base={fixed != null ? resolve(fixed) : i === active ? now : track}
                fill={fixed != null ? null : fill}
              />
            );
          })
        ) : (
          <ContinuousArc
            d={ring}
            radius={r}
            total={count}
            progress={progress}
            stroke={stroke}
            fill={fill}
            track={track}
          />
        )}
      </Svg>

      <YStack aria-hidden ai="center" maxWidth={size - stroke * 2 - 8}>
        {children ?? (
          <>
            {showValue ? (
              <Text
                fontSize={Math.round(size * 0.235)}
                lineHeight={`${Math.round(size * 0.28)}px`}
                fontWeight="500"
                color={(textColor ?? palette.text) as ColorTokens}
                numberOfLines={1}
              >
                {shown}/{count}
              </Text>
            ) : null}
            {caption != null ? (
              typeof caption === 'string' || typeof caption === 'number' ? (
                <Text
                  fontSize={Math.max(10, Math.round(size * 0.125))}
                  lineHeight={`${Math.max(13, Math.round(size * 0.16))}px`}
                  color={(captionColor ?? palette.caption) as ColorTokens}
                  numberOfLines={1}
                >
                  {caption}
                </Text>
              ) : (
                caption
              )
            ) : null}
          </>
        )}
      </YStack>
    </View>
  );
}

function Segment({
  d,
  index,
  progress,
  corner,
  base,
  fill,
}: {
  d: string;
  index: number;
  progress: SharedValue<number>;
  corner: number;
  base: string;
  fill: string | null;
}) {
  // Each segment fades to the fill color as the progress passes it, so a jump of several
  // segments sweeps around the ring.
  const props = useAnimatedProps(() => ({
    opacity: Math.min(Math.max(progress.get() - index, 0), 1),
  }));
  const edge = corner > 0 ? { strokeWidth: corner * 2, strokeLinejoin: 'round' as const } : {};
  return (
    <>
      <Path d={d} fill={base} stroke={corner > 0 ? base : undefined} {...edge} />
      {fill ? (
        <AnimatedPath
          d={d}
          fill={fill}
          stroke={corner > 0 ? fill : undefined}
          {...edge}
          animatedProps={props}
        />
      ) : null}
    </>
  );
}

function ContinuousArc({
  d,
  radius,
  total,
  progress,
  stroke,
  fill,
  track,
}: {
  d: string;
  radius: number;
  total: number;
  progress: SharedValue<number>;
  stroke: number;
  fill: string;
  track: string;
}) {
  const length = 2 * Math.PI * radius;
  const props = useAnimatedProps(() => {
    const p = Math.min(Math.max(progress.get() / total, 0), 1);
    return {
      strokeDashoffset: length * (1 - p),
      // Hidden at zero so the round cap doesn't leave a dot.
      strokeOpacity: p > 0 ? 1 : 0,
    };
  });
  return (
    <>
      <Path d={d} fill="none" stroke={track} strokeWidth={stroke} />
      <AnimatedPath
        d={d}
        fill="none"
        stroke={fill}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${length} ${length}`}
        animatedProps={props}
      />
    </>
  );
}
