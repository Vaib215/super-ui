import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, type HostInstance, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LayoutAnimationConfig,
  LinearTransition,
  cancelAnimation,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { getConfig, useTheme, type ColorTokens } from 'tamagui';

const isWeb = Platform.OS === 'web';

/** 0-9 twice, one per line: a column shows one line and slides the strip to roll. */
const STRIP = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0\n1\n2\n3\n4\n5\n6\n7\n8\n9';
const ROLL_EASING = Easing.bezier(0.22, 1, 0.36, 1);
const GLIDE_EASING = Easing.bezier(0.25, 0.1, 0.25, 1);
const COLOR_MS = 250;

export type RollingNumberProps = {
  /**
   * The value. A number is formatted (see `format`, `currency`, `decimals`, `grouping`, `signed`);
   * a string is rolled as-is, and its digits (with a leading − or - for negative) set the direction.
   */
  value: number | string;
  /** Formats a numeric value. With `signed` it gets the absolute value. */
  format?: (value: number) => string;
  /** Currency symbol of the built-in formatter, e.g. "₹". Default none. */
  currency?: string;
  /** Decimal places of the built-in formatter. */
  decimals?: number;
  /** Digit grouping of the built-in formatter: "1,04,820" or "104,820". */
  grouping?: 'indian' | 'western';
  /** Prefix "+" / "−" on the absolute value and color it `positiveColor` / `negativeColor` (unless `color`). Zero stays neutral. */
  signed?: boolean;
  fontSize?: number;
  /** Line height in px; also the height of each rolling column. Defaults to round(fontSize × 1.25). */
  lineHeight?: number;
  fontWeight?: TextStyle['fontWeight'];
  /** A config font key such as "figtree" (resolved to its face for the weight on native) or a raw family. Defaults to the body font. */
  fontFamily?: string;
  letterSpacing?: number;
  /** Text color: a theme token or a raw color. Changes cross-fade. Default `color12`, or the tone colors with `signed`. */
  color?: ColorTokens | string;
  /** Color of a positive value with `signed` and no `color`. */
  positiveColor?: ColorTokens | string;
  /** Color of a negative value with `signed` and no `color`. */
  negativeColor?: ColorTokens | string;
  /** Roll length in ms for one changed digit. */
  duration?: number;
  /** ms between changed digits starting to roll, rightmost first. */
  stagger?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * A number that rolls like an odometer when it changes. Only the changed characters
 * move, staggered from the right: up when the value grows, down when it shrinks. Added
 * or removed digits fade in or out while the rest glide to their new places, and the
 * color cross-fades (e.g. green to red when the sign flips). Runs on the UI thread;
 * under reduced motion the new value shows at once.
 */
export function RollingNumber({
  value,
  format,
  currency = '',
  decimals = 0,
  grouping = 'indian',
  signed = false,
  fontSize = 17,
  lineHeight,
  fontWeight = '600',
  fontFamily,
  letterSpacing,
  color,
  positiveColor = 'green10',
  negativeColor = 'red10',
  duration = 600,
  stagger = 60,
  style,
}: RollingNumberProps) {
  const reduced = useReducedMotion();
  const theme = useTheme();

  const numeric = typeof value === 'number' && Number.isFinite(value);
  const fmt = (n: number) => format?.(n) ?? formatAmount(n, currency, decimals, grouping);
  const text =
    typeof value === 'string'
      ? value
      : !numeric
        ? String(value)
        : signed
          ? (value > 0 ? '+' : value < 0 ? '−' : '') + fmt(Math.abs(value))
          : fmt(value);
  const num = numeric ? (value as number) : numericOf(text);

  // The previous text and the roll direction, updated while rendering so the first
  // frame of a change already knows what to roll from.
  const [state, setState] = useState({ text, prev: text, num, dir: 1, gen: 0 });
  if (state.text !== text) {
    const dir = num != null && state.num != null && num < state.num ? -1 : 1;
    setState({ text, prev: state.text, num, dir, gen: state.gen + 1 });
  }

  const lh = lineHeight ?? Math.round(fontSize * 1.25);
  const animate = !reduced;
  const updating = state.gen > 0 && animate;
  const fade = Math.round(Math.min(duration * 0.5, 300));

  const slots = toSlots(state.text);
  const prevChars = new Map<string, string>();
  for (const s of toSlots(state.prev)) prevChars.set(s.key, s.char);
  // Changed and new digits roll one after another, rightmost first.
  const delays = new Map<string, number>();
  let order = 0;
  for (let i = slots.length - 1; i >= 0; i--) {
    const s = slots[i];
    if (s.digit >= 0 && prevChars.get(s.key) !== s.char) delays.set(s.key, order++ * stagger);
  }

  const tone = signed && num != null && num !== 0 ? (num > 0 ? positiveColor : negativeColor) : 'color12';
  const rawColor = resolveColor(theme, color ?? tone);
  const font = resolveFont(fontFamily, fontWeight);

  // One color, cross-faded on change, shared by every glyph.
  const fromColor = useSharedValue(rawColor);
  const toColor = useSharedValue(rawColor);
  const mix = useSharedValue(1);
  useEffect(() => {
    if (toColor.get() === rawColor) return;
    cancelAnimation(mix);
    if (reduced) {
      fromColor.set(rawColor);
      toColor.set(rawColor);
      mix.set(1);
      return;
    }
    // Start from the color on screen, so an interrupted fade doesn't jump.
    fromColor.set(interpolateColor(mix.get(), [0, 1], [fromColor.get(), toColor.get()]));
    toColor.set(rawColor);
    mix.set(0);
    mix.set(withTiming(1, { duration: COLOR_MS, easing: Easing.out(Easing.quad) }));
  }, [rawColor, reduced, fromColor, toColor, mix]);
  const colorStyle = useAnimatedStyle(() => ({
    color: interpolateColor(mix.get(), [0, 1], [fromColor.get(), toColor.get()]),
  }));

  const textStyle: TextStyle = {
    fontSize,
    lineHeight: lh,
    fontFamily: font.fontFamily,
    fontWeight: font.fontWeight,
    letterSpacing,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
    includeFontPadding: false,
    ...(isWeb ? ({ userSelect: 'none' } as TextStyle) : null),
  };

  // Web only: a leaving slot fades out in a copy that Reanimated places while React is still
  // swapping slots, so in a centered row (which re-centers once the swap is done) the copy lands
  // off its old place. Put each copy back where its slot was after the previous update.
  const rowRef = useRef<HostInstance>(null);
  const placed = useRef(new Map<string, { left: number; top: number }>());
  useLayoutEffect(() => {
    const row = rowRef.current as unknown as HTMLElement | null;
    if (!isWeb || !row?.getBoundingClientRect) return;
    const box = row.getBoundingClientRect();
    const children = row.children;
    for (let i = 0; i < children.length; i++) {
      const el = children[i] as HTMLElement & { isDummy?: boolean };
      const key = el.dataset.slot;
      if (!el.isDummy || !key || el.dataset.placed) continue;
      el.dataset.placed = '1';
      const at = placed.current.get(key);
      if (at) {
        el.style.left = `${at.left - box.left}px`;
        el.style.top = `${at.top - box.top}px`;
      }
    }
    // Layout positions (offsets ignore a running glide's transform), on the page.
    placed.current.clear();
    for (let i = 0; i < children.length; i++) {
      const el = children[i] as HTMLElement & { isDummy?: boolean };
      const key = el.dataset.slot;
      if (key && !el.isDummy) placed.current.set(key, { left: box.left + el.offsetLeft, top: box.top + el.offsetTop });
    }
  });

  const glide = animate ? LinearTransition.duration(duration).easing(GLIDE_EASING) : undefined;
  const fadeOut = animate ? FadeOut.duration(fade) : undefined;

  return (
    <Animated.View
      style={[styles.root, style]}
      {...(isWeb ? null : { accessible: true, accessibilityRole: 'text' as const, accessibilityLabel: text })}
      // Native slots glide within the number, so the number glides too when its parent moves it
      // (e.g. it is centered and got wider). The web transition would scale it instead, and the
      // web slots already glide from where they were on the page.
      layout={isWeb ? undefined : glide}
    >
      <LayoutAnimationConfig skipExiting>
        <View ref={rowRef} aria-hidden importantForAccessibility="no-hide-descendants" style={styles.row}>
          {slots.map((s) => {
            const delay = delays.get(s.key) ?? 0;
            const entering = updating ? FadeIn.duration(fade).delay(s.digit >= 0 ? delay : 0) : undefined;
            return (
              <Animated.View
                key={s.key}
                style={{ height: lh }}
                layout={glide}
                entering={entering}
                exiting={fadeOut}
                {...(isWeb ? ({ dataSet: { slot: s.key } } as object) : null)}
              >
                {s.digit >= 0 ? (
                  <DigitColumn
                    digit={s.digit}
                    // A digit that wasn't there before rolls up from 0.
                    fresh={updating && !prevChars.has(s.key)}
                    dir={prevChars.has(s.key) ? state.dir : 1}
                    delay={delay}
                    duration={duration}
                    reduced={reduced}
                    height={lh}
                    textStyle={textStyle}
                    colorStyle={colorStyle}
                  />
                ) : (
                  <Animated.Text style={[textStyle, colorStyle]}>{s.char}</Animated.Text>
                )}
              </Animated.View>
            );
          })}
        </View>
      </LayoutAnimationConfig>
      {isWeb ? <Text style={styles.srOnly}>{text}</Text> : null}
    </Animated.View>
  );
}

type ColorStyle = ReturnType<typeof useAnimatedStyle>;

/** One digit: a clipped, line-high window onto the 0-9-0-9 strip, slid to `digit`. */
function DigitColumn({
  digit,
  fresh,
  dir,
  delay,
  duration,
  reduced,
  height,
  textStyle,
  colorStyle,
}: {
  digit: number;
  fresh: boolean;
  dir: number;
  delay: number;
  duration: number;
  reduced: boolean;
  height: number;
  textStyle: TextStyle;
  colorStyle: ColorStyle;
}) {
  const pos = useSharedValue(fresh ? 0 : digit);
  const shown = useRef(fresh ? 0 : digit);

  useEffect(() => {
    // Only a new digit rolls; a new delay or direction alone leaves a running roll alone.
    if (shown.current === digit) return;
    shown.current = digit;
    cancelAnimation(pos);
    if (reduced) {
      pos.set(digit);
      return;
    }
    // Where the strip is now, as 0-10 (it may be mid-roll).
    const at = ((pos.get() % 10) + 10) % 10;
    let start = at;
    let target: number;
    if (dir > 0) {
      // Up: the next `digit` at or after `at`.
      target = digit + 10 * Math.ceil((at - digit) / 10);
    } else {
      // Down: jump to the same glyph in the second half, then back to the previous `digit`.
      start = at <= 9 ? at + 10 : at;
      target = digit + 10 * Math.floor((start - digit) / 10);
    }
    pos.set(start);
    const roll = withTiming(target, { duration, easing: ROLL_EASING }, (finished) => {
      // Rest on the first half, so the next roll has room either way.
      if (finished) pos.set(digit);
    });
    pos.set(delay > 0 ? withDelay(delay, roll) : roll);
  }, [digit, dir, delay, duration, reduced, pos]);

  const stripStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -pos.get() * height }],
  }));

  return (
    <View style={{ height, overflow: 'hidden' }}>
      {/* The strip gets its own full height: a text laid out inside the one-line window would be
          cut to that line on iOS, leaving only the 0 drawn. */}
      <Animated.View style={[{ height: height * 20 }, stripStyle]}>
        <Animated.Text style={[textStyle, colorStyle]}>{STRIP}</Animated.Text>
      </Animated.View>
    </View>
  );
}

// ── Helpers ──────────────────────────────────────────────────────

type Slot = { key: string; char: string; digit: number };

/**
 * Splits text into keyed characters, so a character keeps its identity when the digit
 * count changes. Digits are keyed by place from the right (`d0` is the last digit, so
 * decimals stay put), characters before the first digit by `p` + char + occurrence
 * (the ₹ in "₹940" and "+₹2,840" is the same slot), characters after the last digit
 * by `s` + char + occurrence, and separators by `m` + char + digits to their right.
 */
function toSlots(text: string): Slot[] {
  const chars = Array.from(text);
  let first = -1;
  let last = -1;
  let right = 0;
  for (let i = 0; i < chars.length; i++) {
    if (isDigit(chars[i])) {
      if (first === -1) first = i;
      last = i;
      right++;
    }
  }
  const seen = new Map<string, number>();
  const slots: Slot[] = [];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    let base: string;
    if (isDigit(c)) {
      right--;
      base = `d${right}`;
    } else if (first === -1 || i < first) {
      base = `p${c}`;
    } else if (i > last) {
      base = `s${c}`;
    } else {
      base = `m${c}${right}`;
    }
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    const digit = isDigit(c) ? c.charCodeAt(0) - 48 : -1;
    slots.push({ key: digit >= 0 ? base : `${base}~${n}`, char: c, digit });
  }
  return slots;
}

function isDigit(c: string) {
  return c >= '0' && c <= '9';
}

/** The number in a formatted string: its digits and first ".", negative with a leading − or -. */
function numericOf(text: string): number | null {
  let digits = '';
  let negative = false;
  let dot = false;
  for (const c of text) {
    if (isDigit(c)) digits += c;
    else if (c === '.' && digits && !dot) {
      digits += c;
      dot = true;
    } else if (!digits && (c === '−' || c === '-')) negative = true;
  }
  if (!digits) return null;
  const n = parseFloat(digits);
  return negative ? -n : n;
}

/** Currency symbol plus Indian ("1,04,820") or western ("104,820") grouping. Negatives get a real minus. */
function formatAmount(n: number, currency: string, decimals: number, grouping: 'indian' | 'western') {
  const fixed = Math.abs(n).toFixed(decimals);
  const dot = fixed.indexOf('.');
  const int = dot === -1 ? fixed : fixed.slice(0, dot);
  const dec = dot === -1 ? '' : fixed.slice(dot);
  let out = '';
  for (let i = 0; i < int.length; i++) {
    const fromEnd = int.length - i - 1;
    out += int[i];
    if (fromEnd > 0) {
      const sep = grouping === 'western' ? fromEnd % 3 === 0 : fromEnd === 3 || (fromEnd > 3 && (fromEnd - 3) % 2 === 0);
      if (sep) out += ',';
    }
  }
  return `${n < 0 ? '−' : ''}${currency}${out}${dec}`;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

/**
 * A raw text style can't take a config font key. Native gets that font's face for the
 * weight (so no weight is synthesized), the web its family plus the weight. No family
 * means the config's default (body) font, as a Tamagui Text would use.
 */
function resolveFont(family: string | undefined, weight: TextStyle['fontWeight']): Pick<TextStyle, 'fontFamily' | 'fontWeight'> {
  const config = getConfig() as { fonts?: Record<string, any>; defaultFont?: string; settings?: { defaultFont?: string } };
  const name = family ?? config.defaultFont ?? config.settings?.defaultFont ?? 'body';
  const font = config.fonts?.[name.startsWith('$') ? name.slice(1) : name];
  if (!font) return { fontFamily: family, fontWeight: weight };
  const own = valueOf(font.family);
  if (isWeb) return { fontFamily: own, fontWeight: weight };
  const face = valueOf(font.face?.[String(weight ?? 400)]?.normal);
  return face ? { fontFamily: face } : { fontFamily: own, fontWeight: weight };
}

function valueOf(v: unknown): string | undefined {
  if (typeof v === 'string') return v;
  const val = (v as { val?: unknown } | undefined)?.val;
  return typeof val === 'string' ? val : undefined;
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row' },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
