import { useMemo } from 'react';
import { StyleSheet, View as RNView, type ViewStyle } from 'react-native';
import Animated, { css, useReducedMotion, type CSSKeyframesRule } from 'react-native-reanimated';
import { View, useTheme, type ViewProps } from 'tamagui';

type Color = NonNullable<ViewProps['backgroundColor']>;

export type DotMatrixPattern = 'twinkle' | 'wave' | 'scan' | 'ripple';

/** Seconds for one pass of a pattern at speed 1. */
const CYCLE = 1.6;
/** Where the loop appears to start, and where it rests when motion is reduced. Picked for a pleasant mix of shades. */
const STILL_TIME = 0.55;
/** Share of a cycle each dot spends lit, per pattern. */
const PULSE_WIDTH: Record<DotMatrixPattern, number> = {
  wave: 0.45,
  scan: 0.32,
  ripple: 0.4,
  twinkle: 0.3,
};
/** Twinkle peaks are quantised to a few levels so dots share a handful of keyframe rules. */
const TWINKLE_PEAKS = [0.6, 0.8, 1];
/** Keyframe samples across one pulse. Linear between samples traces the curve closely. */
const SAMPLES = 8;

function fract(x: number) {
  return x - Math.floor(x);
}

/** A soft bump: 0 at the edges of `[0, width]`, 1 in the middle, 0 elsewhere. */
function pulse(p: number, width: number) {
  if (p >= width) return 0;
  const s = Math.sin((Math.PI * p) / width);
  return s * s;
}

/** Stable pseudo-random number in [0, 1) for a dot, so server and client render alike. */
function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Lit-layer scale for a lit amount: only the brightest dots grow. */
function scaleFor(lit: number, activeScale: number) {
  return 1 + (activeScale - 1) * lit * lit * lit;
}

const keyframeCache = new Map<string, CSSKeyframesRule>();

/**
 * One pulse of the lit layer, shared by every dot that uses it (and by every loader with the same
 * settings), so the browser and the native CSS engine only hold a few rules.
 */
function pulseKeyframes(width: number, peak: number, activeScale: number): CSSKeyframesRule {
  const key = `${width}|${peak}|${activeScale}`;
  let rule = keyframeCache.get(key);
  if (!rule) {
    const frames: Record<string, { opacity: number; transform: { scale: number }[] }> = {};
    for (let k = 0; k <= SAMPLES; k++) {
      const s = Math.sin((Math.PI * k) / SAMPLES);
      const lit = s * s * peak;
      frames[`${+((k / SAMPLES) * width * 100).toFixed(2)}%`] = {
        opacity: +lit.toFixed(3),
        transform: [{ scale: +scaleFor(lit, activeScale).toFixed(3) }],
      };
    }
    frames['100%'] = { opacity: 0, transform: [{ scale: 1 }] };
    rule = css.keyframes(frames);
    keyframeCache.set(key, rule);
  }
  return rule;
}

/** Adds alpha to a hex or `rgb()` color. Other formats pass through unchanged. */
function withAlpha(color: string, alpha: number) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].replace(/./g, '$&$&') : hex[1];
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(color);
  if (rgb) return `rgba(${rgb[1]}, ${rgb[2]}, ${rgb[3]}, ${alpha})`;
  return color;
}

/** Resolves a theme token (`blue9`, `$blue4`) to a raw color for native styles. Other values pass through. */
function useColorResolver() {
  const theme = useTheme() as unknown as Record<string, { val?: string } | undefined>;
  return (color: Color) => {
    const value = String(color);
    const token = theme[value.startsWith('$') ? value.slice(1) : value];
    return token?.val ?? value;
  };
}

type DotPlan = {
  left: number;
  top: number;
  /** Resting brightness, 0 to 1. Drawn as a static tint. */
  rest: number;
  /** Lit-layer look when motion is off. */
  still: { opacity: number; scale: number };
  /** Animation settings when motion is on. */
  rule: CSSKeyframesRule;
  /** Seconds per loop. */
  duration: number;
  /** Seconds, negative, so the loop starts partway through and every dot is in phase from frame one. */
  delay: number;
};

export type DotMatrixLoaderProps = Omit<ViewProps, 'children'> & {
  rows?: number;
  cols?: number;
  /** Dot diameter in px. */
  dotSize?: number;
  /** Space between dots in px. */
  gap?: number;
  /** How the dots light up. `twinkle` is random, `wave` runs diagonally, `scan` sweeps columns, `ripple` spreads from the middle. */
  pattern?: DotMatrixPattern;
  /** Playback speed. 2 is twice as fast. */
  speed?: number;
  /** Color of a resting dot. */
  color?: Color;
  /** Color of a fully lit dot. */
  activeColor?: Color;
  /** Size of a fully lit dot, relative to `dotSize`. */
  activeScale?: number;
  /** Soft halo around lit dots. */
  glow?: boolean;
  /** Freeze the animation. It also stays still when the OS asks for reduced motion. */
  paused?: boolean;
  /** Read out by screen readers. */
  label?: string;
};

/**
 * A small grid of dots that pulse in a loop, for "working on it" moments.
 *
 * Each dot is one static circle plus one lit layer driven by a CSS animation (opacity and scale
 * only), so the loop runs on the UI thread natively and as a real CSS animation on web, with no
 * per-frame JavaScript.
 */
export function DotMatrixLoader({
  rows = 5,
  cols = 5,
  dotSize = 10,
  gap = 8,
  pattern = 'twinkle',
  speed = 1,
  color = 'blue4',
  activeColor = 'blue9',
  activeScale = 1.35,
  glow = true,
  paused = false,
  label = 'Loading',
  ...rest
}: DotMatrixLoaderProps) {
  const resolve = useColorResolver();
  const reducedMotion = useReducedMotion();
  const base = resolve(color);
  const lit = resolve(activeColor);
  const pitch = dotSize + gap;
  const rate = speed > 0 ? speed : 1;

  const plans = useMemo<DotPlan[]>(() => {
    const width = PULSE_WIDTH[pattern] ?? PULSE_WIDTH.twinkle;
    const shared = pulseKeyframes(width, 1, activeScale);
    const cr = (rows - 1) / 2;
    const cc = (cols - 1) / 2;
    const maxR = Math.hypot(cr, cc) || 1;

    return Array.from({ length: rows * cols }, (_, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      let offset: number;
      let cycles = 1;
      let peak = 1;
      let rule = shared;
      if (pattern === 'wave') {
        offset = ((row + col) / Math.max(rows + cols - 2, 1)) * 0.6;
      } else if (pattern === 'scan') {
        offset = col / (cols + 1);
      } else if (pattern === 'ripple') {
        offset = (Math.hypot(row - cr, col - cc) / maxR) * 0.55;
      } else {
        // Twinkle: each dot has its own rate, phase and peak.
        cycles = 0.55 + hash(i + 101) * 0.9;
        const raw = 0.55 + hash(i + 301) * 0.45;
        peak = TWINKLE_PEAKS.reduce((a, b) => (Math.abs(b - raw) < Math.abs(a - raw) ? b : a));
        rule = pulseKeyframes(width, peak, activeScale);
        offset = -hash(i + 201) / cycles;
      }
      // Progress at the start, in loops, matching the old clock at STILL_TIME.
      const progress = fract((STILL_TIME - offset) * cycles);
      const litNow = pulse(progress, width) * peak;
      const duration = CYCLE / cycles / rate;
      return {
        left: col * pitch,
        top: row * pitch,
        rest: +(0.04 + hash(i + 1) * 0.22).toFixed(3),
        still: { opacity: +litNow.toFixed(3), scale: +scaleFor(litNow, activeScale).toFixed(3) },
        rule,
        duration: +duration.toFixed(3),
        delay: +(-progress * duration).toFixed(3),
      };
    });
  }, [rows, cols, pattern, activeScale, pitch, rate]);

  const round = useMemo(
    () => ({ width: dotSize, height: dotSize, borderRadius: dotSize / 2 }),
    [dotSize]
  );
  const litBase = useMemo<ViewStyle>(
    () => ({
      position: 'absolute',
      left: 0,
      top: 0,
      ...round,
      backgroundColor: lit,
      // Static glow. It fades with the layer's opacity; the shadow itself never animates.
      ...(glow ? { boxShadow: `0 0 ${dotSize}px ${dotSize / 4}px ${withAlpha(lit, 0.5)}` } : null),
    }),
    [round, lit, glow, dotSize]
  );

  return (
    <View
      role="progressbar"
      aria-label={label}
      aria-busy
      width={cols * dotSize + (cols - 1) * gap}
      height={rows * dotSize + (rows - 1) * gap}
      {...rest}
    >
      {plans.map((plan, i) => (
        <RNView
          key={i}
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          pointerEvents="none"
          style={[round, { position: 'absolute', left: plan.left, top: plan.top, backgroundColor: base }]}
        >
          <RNView style={[round, styles.fill, { backgroundColor: lit, opacity: plan.rest }]} />
          {reducedMotion ? (
            <RNView
              style={[
                litBase,
                { opacity: plan.still.opacity, transform: [{ scale: plan.still.scale }] },
              ]}
            />
          ) : (
            <Animated.View
              style={[
                litBase,
                {
                  // Matches the first animated frame, so server-rendered HTML doesn't flash.
                  opacity: plan.still.opacity,
                  transform: [{ scale: plan.still.scale }],
                  animationName: plan.rule,
                  animationDuration: `${plan.duration}s`,
                  animationDelay: `${plan.delay}s`,
                  animationIterationCount: 'infinite',
                  animationTimingFunction: 'linear',
                  animationPlayState: paused ? 'paused' : 'running',
                },
              ]}
            />
          )}
        </RNView>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', left: 0, top: 0 },
});
