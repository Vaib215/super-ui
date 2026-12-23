import { ArrowDown, ArrowUp } from '@tamagui/lucide-icons-2';
import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { Platform, StyleSheet, TextInput } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  Text,
  View,
  XStack,
  YStack,
  getConfig,
  useTheme,
  useThemeName,
  type ColorTokens,
  type TextProps,
  type XStackProps,
  type YStackProps,
} from 'tamagui';
import { GlassSurface, useGlass } from '@/components/v2/glass';

import { RollingNumber } from '@/components/v2/rolling-number';

const SERIF = Platform.select({
  web: 'ui-serif, Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

export type MetricSize = 'sm' | 'md' | 'lg' | 'xl';
export type MetricTone = 'positive' | 'negative' | 'neutral' | 'accent';
export type MetricChangeVariant = 'pill' | 'text' | 'glass';

/**
 * `valueLine` is the value's line height, `change` the pill text size and `changeText` the size of
 * the plain-text change (`changeVariant="text"`).
 */
const SIZES: Record<
  MetricSize,
  { value: number; valueLine: number; label: number; gap: number; change: number; changeText: number }
> = {
  sm: { value: 26, valueLine: 30, label: 13, gap: 2, change: 12, changeText: 13 },
  md: { value: 34, valueLine: 42, label: 14, gap: 2, change: 12, changeText: 14 },
  lg: { value: 40, valueLine: 46, label: 14, gap: 6, change: 13, changeText: 15 },
  xl: { value: 56, valueLine: 64, label: 16, gap: 6, change: 14, changeText: 16 },
};

const CARD_PAD = 20;
const isWeb = Platform.OS === 'web';
const nativeGroup = isWeb ? null : { accessible: true };
const plain = (n: ReactNode) => typeof n === 'string' || typeof n === 'number';

/** Infers a tone from a leading "+" or "-"/"−". */
function toneOf(node: ReactNode): MetricTone {
  const s = typeof node === 'number' ? String(node) : typeof node === 'string' ? node.trim() : '';
  if (s.startsWith('-') || s.startsWith('−')) return 'negative';
  if (s.startsWith('+') || (typeof node === 'number' && node > 0)) return 'positive';
  return 'neutral';
}

/**
 * Formats an amount with a currency symbol and Indian ("12,00,000") or western
 * ("1,200,000") grouping. A worklet, so a count-up can run it on the UI thread.
 */
export function formatAmount(
  n: number,
  currency = '₹',
  decimals = 0,
  grouping: 'indian' | 'western' = 'indian',
) {
  'worklet';
  const fixed = Math.abs(n).toFixed(decimals);
  const dot = fixed.indexOf('.');
  const int = dot === -1 ? fixed : fixed.slice(0, dot);
  const dec = dot === -1 ? '' : fixed.slice(dot);
  let out = '';
  const len = int.length;
  for (let i = 0; i < len; i++) {
    const fromEnd = len - i;
    out += int[i];
    if (fromEnd > 1) {
      const sep =
        grouping === 'western'
          ? (fromEnd - 1) % 3 === 0
          : fromEnd - 1 === 3 || (fromEnd - 1 > 3 && (fromEnd - 1 - 3) % 2 === 0);
      if (sep) out += ',';
    }
  }
  return `${n < 0 ? '−' : ''}${currency}${out}${dec}`;
}

type Palette = {
  label: string;
  value: string;
  muted: string;
  divider: string;
  tones: Record<MetricTone, string>;
  tints: Record<MetricTone, string>;
};

const LIGHT: Palette = {
  label: 'color11',
  value: 'color12',
  muted: 'color10',
  divider: 'color4',
  tones: { positive: 'green10', negative: 'red10', neutral: 'color11', accent: 'blue10' },
  tints: { positive: 'green3', negative: 'red3', neutral: 'color3', accent: 'blue3' },
};

const DARK: Palette = {
  label: 'rgba(255,255,255,0.7)',
  value: 'white',
  muted: 'rgba(255,255,255,0.55)',
  divider: 'rgba(255,255,255,0.14)',
  tones: { positive: '#4ade80', negative: '#f87171', neutral: 'white', accent: '#93c5fd' },
  tints: {
    positive: 'rgba(74,222,128,0.16)',
    negative: 'rgba(248,113,113,0.16)',
    neutral: 'rgba(255,255,255,0.1)',
    accent: 'rgba(147,197,253,0.16)',
  },
};

/** `inset` is the card padding, so hairlines can run edge to edge. */
type MetricContextValue = { palette: Palette; inset: number; font: TextProps['fontFamily'] };

const MetricContext = createContext<MetricContextValue>({ palette: LIGHT, inset: 0, font: undefined });

// ── Root ─────────────────────────────────────────────────────────

export type MetricProps = Omit<YStackProps, 'children' | 'title'> & {
  /** Small line above the value, e.g. "Profit so far". */
  label?: ReactNode;
  /** Render the label as small uppercase tracked text, e.g. "VALUE AFTER 3 YEARS". */
  eyebrow?: boolean;
  /** The number to show (formatted with `format`), or any node. */
  value: number | ReactNode;
  /** Formats a numeric value. With `signed` it gets the absolute value. */
  format?: (value: number) => string;
  /** Currency symbol of the built-in formatter. */
  currency?: string;
  /** Decimal places of the built-in formatter. */
  decimals?: number;
  /** Digit grouping of the built-in formatter: "12,00,000" or "1,200,000". */
  grouping?: 'indian' | 'western';
  /** Prefix "+" / "−" and color the value green / red. Zero stays neutral. */
  signed?: boolean;
  /** Overrides the value color. */
  color?: ColorTokens;
  /** Overrides the label color (default `color11`, or `color10` for an eyebrow). */
  labelColor?: ColorTokens;
  size?: MetricSize;
  /** Serif display face for the value (and title). */
  serif?: boolean;
  /** Font for the value. Overrides `serif`. */
  valueFontFamily?: string;
  /** Font for the header title. Defaults to the serif face when `serif`. */
  titleFontFamily?: string;
  /**
   * Font for every other text (label, eyebrow, change, subtitle, tag, stats), and
   * for the value and title unless `serif`, `valueFontFamily` or `titleFontFamily`
   * says otherwise, e.g. "figtree" (a config font key). Defaults to the body font.
   */
  fontFamily?: string;
  /** Change next to the value, e.g. "+11.6%" or "+₹40,500 · 4.8% since 2 Sep". */
  change?: ReactNode;
  /** Change color. `auto` reads the leading "+" or "−". */
  changeTone?: MetricTone | 'auto';
  /** Overrides the change's text (and arrow) color, e.g. a brand link blue. Wins over `changeTone`. */
  changeColor?: ColorTokens;
  /** Overrides the pill's fill for `changeVariant="pill"`. */
  changeBackgroundColor?: ColorTokens;
  /** `pill` is a tinted capsule, `text` plain colored text, `glass` a translucent capsule with an arrow. */
  changeVariant?: MetricChangeVariant;
  /** `inline` after the value, `end` at the row's far end, `below` under the value. */
  changePlacement?: 'inline' | 'end' | 'below';
  /** Arrow before the change. Defaults to on for `glass`. */
  changeArrow?: boolean;
  /**
   * Liquid Glass (iOS 26+, clear style) under the `glass` change pill, which keeps its translucent
   * fill and border. Defaults to the `GlassProvider` setting (on). Off on Android, web and with
   * Reduce Transparency.
   */
  glass?: boolean;
  /**
   * Fades the change in (true) or out (false) without remounting it, e.g. once a chart above
   * has drawn. Its space is kept, so nothing shifts. Default true.
   */
  changeVisible?: boolean;
  /** Wait in ms before the change fades in, on mount and whenever `changeVisible` turns on. Default 0. */
  changeDelay?: number;
  /** Header title above the metric, e.g. an instrument name. */
  title?: ReactNode;
  /** Muted line under the title. */
  subtitle?: ReactNode;
  /** Right side of the header, e.g. `<Metric.Tag>BUY</Metric.Tag>`. */
  trailing?: ReactNode;
  /** Line between the header and the metric. Defaults to on for cards. */
  headerDivider?: boolean;
  /** `dark` for dark or image backgrounds: white text, translucent pills. */
  tone?: 'light' | 'dark';
  /** `card` adds a white rounded surface with a hairline border. */
  surface?: 'card' | 'plain';
  /** Center the label, value and change (hero layout). */
  align?: 'start' | 'center';
  /** Count up to the value on mount, on the UI thread. Needs a numeric value and the built-in formatter. */
  countUp?: boolean;
  /** Where the count starts. */
  countFrom?: number;
  /** Count-up length in ms. */
  countDuration?: number;
  /**
   * Roll the value like an odometer when it changes (see RollingNumber): only changed digits move,
   * up when it grows and down when it shrinks, and the color cross-fades when the sign flips.
   * Works with a number or a plain string. With `countUp` it counts up on mount, then rolls on
   * later changes.
   */
  rolling?: boolean;
  /** Rendered below, e.g. `<Metric.Stats>`. */
  children?: ReactNode;
};

/**
 * A key number: a small label, a big value colored by sign, and an optional
 * change pill or delta. Add a header (title, subtitle, tag) and stats below,
 * show it on a card or plain, light or dark.
 */
function MetricRoot({
  label,
  eyebrow = false,
  value,
  format,
  currency = '₹',
  decimals = 0,
  grouping = 'indian',
  signed = false,
  color,
  labelColor,
  size = 'md',
  serif = false,
  valueFontFamily,
  titleFontFamily,
  fontFamily,
  change,
  changeTone = 'auto',
  changeColor,
  changeBackgroundColor,
  changeVariant,
  changePlacement,
  changeArrow,
  glass,
  title,
  subtitle,
  trailing,
  headerDivider,
  tone = 'light',
  surface = 'card',
  align = 'start',
  countUp = false,
  countFrom = 0,
  countDuration = 900,
  rolling = false,
  changeVisible = true,
  changeDelay = 0,
  children,
  ...rest
}: MetricProps) {
  const dark = tone === 'dark';
  const themeDark = useThemeName().startsWith('dark');
  const palette = dark ? DARK : LIGHT;
  const s = SIZES[size];
  const centered = align === 'center';
  const variant: MetricChangeVariant = changeVariant ?? (dark ? 'glass' : 'pill');
  const glassOn = useGlass(glass);
  const placement = changePlacement ?? (centered ? 'below' : 'end');
  const card = surface === 'card';
  const hasHeader = title != null || subtitle != null || trailing != null;
  const showHeaderDivider = headerDivider ?? card;

  const numeric = typeof value === 'number' && Number.isFinite(value);
  const sign = numeric && signed ? Math.sign(value as number) : 0;
  const prefix = sign > 0 ? '+' : sign < 0 ? '−' : '';
  const fmt = (n: number) => format?.(n) ?? formatAmount(n, currency, decimals, grouping);
  const text = numeric
    ? prefix + fmt(signed ? Math.abs(value as number) : (value as number))
    : null;
  const valueColor = (color ??
    (sign > 0 ? palette.tones.positive : sign < 0 ? palette.tones.negative : palette.value)) as ColorTokens;
  const font = fontFamily as TextProps['fontFamily'];
  const valueFont = valueFontFamily ?? (serif ? SERIF : fontFamily);
  const resolvedTone: MetricTone = changeTone === 'auto' ? toneOf(change) : changeTone;

  const valueTextProps: TextProps = {
    fontSize: s.value,
    lineHeight: `${s.valueLine}px` as any,
    fontWeight: '600',
    letterSpacing: -Math.round(s.value * 2) / 100,
    color: valueColor,
    fontFamily: valueFont as any,
    fontVariant: ['tabular-nums'],
  };

  const rollingValue = (shown: string) => (
    <RollingNumber
      value={shown}
      fontSize={s.value}
      lineHeight={s.valueLine}
      fontWeight="600"
      letterSpacing={valueTextProps.letterSpacing as number}
      fontFamily={valueFont}
      color={valueColor}
    />
  );
  const settled = text == null ? null : rolling ? rollingValue(text) : <Text {...valueTextProps}>{text}</Text>;

  const valueNode = text != null ? (
    countUp && !format ? (
      <CountUp
        to={value as number}
        from={countFrom}
        duration={countDuration}
        signed={signed}
        currency={currency}
        decimals={decimals}
        grouping={grouping}
        text={text}
        textProps={valueTextProps}
        settled={settled}
      />
    ) : (
      settled
    )
  ) : plain(value) ? (
    rolling ? (
      rollingValue(String(value))
    ) : (
      <Text {...valueTextProps}>{value as ReactNode}</Text>
    )
  ) : (
    (value as ReactNode)
  );

  const changeNode =
    change == null ? null : (
      <ChangeFade visible={changeVisible} delay={changeDelay}>
        <Change
          tone={resolvedTone}
          variant={variant}
          arrow={changeArrow ?? variant === 'glass'}
          fontSize={variant === 'text' ? s.changeText : s.change}
          palette={palette}
          font={font}
          color={changeColor}
          backgroundColor={changeBackgroundColor}
          liquidGlass={glassOn}
          dark={dark}
        >
          {change}
        </Change>
      </ChangeFade>
    );

  const labelNode =
    label == null ? null : plain(label) ? (
      <Text
        fontFamily={font}
        fontSize={eyebrow ? 10 : s.label}
        lineHeight={eyebrow ? '14px' : `${Math.round(s.label * 1.4)}px`}
        letterSpacing={eyebrow ? 0.8 : 0}
        textTransform={eyebrow ? 'uppercase' : 'none'}
        fontWeight={eyebrow ? '600' : '400'}
        color={(labelColor ?? (eyebrow ? palette.muted : palette.label)) as ColorTokens}
        textAlign={centered ? 'center' : 'left'}
      >
        {label}
      </Text>
    ) : (
      label
    );

  return (
    <MetricContext.Provider value={{ palette, inset: card ? CARD_PAD : 0, font }}>
      <YStack
        width="100%"
        {...(card
          ? {
              padding: CARD_PAD,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: palette.divider as ColorTokens,
              backgroundColor: (dark ? 'rgba(255,255,255,0.06)' : themeDark ? 'color1' : 'white1') as ColorTokens,
            }
          : null)}
        {...rest}
      >
        {hasHeader && (
          <>
            <XStack ai="flex-start" gap={12}>
              <YStack {...nativeGroup} flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} gap={2}>
                {title != null &&
                  (plain(title) ? (
                    <Text
                      role="heading"
                      fontSize={serif ? 22 : 17}
                      lineHeight={serif ? '28px' : '23px'}
                      fontWeight={serif ? '700' : '600'}
                      fontFamily={(titleFontFamily ?? (serif ? SERIF : fontFamily)) as any}
                      color={palette.value as ColorTokens}
                    >
                      {title}
                    </Text>
                  ) : (
                    title
                  ))}
                {subtitle != null &&
                  (plain(subtitle) ? (
                    <Text fontFamily={font} fontSize={13} lineHeight="18px" color={palette.muted as ColorTokens}>
                      {subtitle}
                    </Text>
                  ) : (
                    subtitle
                  ))}
              </YStack>
              {trailing}
            </XStack>
            {showHeaderDivider ? (
              <View
                aria-hidden
                height={1}
                backgroundColor={palette.divider as ColorTokens}
                marginTop={14}
                marginBottom={18}
                marginHorizontal={card ? -CARD_PAD : 0}
              />
            ) : (
              <View height={12} />
            )}
          </>
        )}

        <YStack {...nativeGroup} gap={s.gap} ai={centered ? 'center' : 'stretch'}>
          {labelNode}
          <XStack
            // Plain-text changes share the value's baseline; capsules center on it.
            ai={variant === 'text' ? 'baseline' : 'center'}
            jc={centered ? 'center' : placement === 'end' ? 'space-between' : 'flex-start'}
            gap={placement === 'inline' ? 10 : 12}
            flexWrap="wrap"
          >
            {valueNode}
            {placement !== 'below' ? changeNode : null}
          </XStack>
          {placement === 'below' && changeNode ? (
            <View marginTop={centered ? 10 : 4} alignSelf={centered ? 'center' : 'flex-start'}>
              {changeNode}
            </View>
          ) : null}
        </YStack>

        {children}
      </YStack>
    </MetricContext.Provider>
  );
}

// ── Change ───────────────────────────────────────────────────────

const CHANGE_FADE_MS = 300;

/** Animated opacity for the change, so it can fade in late without mounting late (and popping). */
function ChangeFade({ visible, delay, children }: { visible: boolean; delay: number; children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(visible && delay <= 0 ? 1 : 0);
  useEffect(() => {
    const to = visible ? 1 : 0;
    const fade = withTiming(to, { duration: reducedMotion ? 0 : CHANGE_FADE_MS, easing: Easing.out(Easing.cubic) });
    opacity.set(visible && delay > 0 ? withDelay(delay, fade) : fade);
    return () => cancelAnimation(opacity);
  }, [visible, delay, reducedMotion, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.View style={style} aria-hidden={!visible || undefined}>
      {children}
    </Animated.View>
  );
}

function Change({
  tone,
  variant,
  arrow,
  fontSize,
  palette,
  font,
  color,
  backgroundColor,
  liquidGlass,
  dark,
  children,
}: {
  tone: MetricTone;
  variant: MetricChangeVariant;
  arrow: boolean;
  fontSize: number;
  palette: Palette;
  font: TextProps['fontFamily'];
  color?: string;
  backgroundColor?: string;
  liquidGlass: boolean;
  dark: boolean;
  children: ReactNode;
}) {
  const theme = useTheme();
  const glass = variant === 'glass';
  const fg = color ?? (glass ? palette.value : palette.tones[tone]);
  const fgRaw = resolveColor(theme, fg);
  const Arrow = tone === 'negative' ? ArrowDown : ArrowUp;
  const content = (
    <>
      {arrow && tone !== 'neutral' ? (
        <View aria-hidden>
          <Arrow size={fontSize + 2} color={fgRaw} strokeWidth={2} />
        </View>
      ) : null}
      {plain(children) ? (
        <Text
          fontFamily={font}
          fontSize={fontSize}
          lineHeight={`${Math.round(fontSize * (variant === 'text' ? 1.43 : 1.35))}px`}
          fontWeight={variant === 'text' ? '500' : glass ? '400' : '600'}
          color={fg as ColorTokens}
          fontVariant={['tabular-nums']}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </>
  );

  if (variant === 'text') {
    return (
      <XStack ai="center" gap={4}>
        {content}
      </XStack>
    );
  }

  return (
    <XStack
      ai="center"
      gap={glass ? 8 : 4}
      height={glass ? fontSize * 2.5 : fontSize * 2.1}
      paddingHorizontal={glass ? fontSize * 1.15 : fontSize * 0.8}
      borderRadius={999}
      backgroundColor={(backgroundColor ?? (glass ? 'rgba(255,255,255,0.08)' : palette.tints[tone])) as ColorTokens}
      borderWidth={glass ? 1 : 0}
      borderColor={(glass ? 'rgba(255,255,255,0.22)' : 'transparent') as ColorTokens}
    >
      <GlassSurface
        enabled={liquidGlass && glass}
        radius={fontSize * 1.25}
        inset={1}
        variant="clear"
        colorScheme={dark ? 'dark' : 'light'}
      />
      {content}
    </XStack>
  );
}

// ── Tag ──────────────────────────────────────────────────────────

export type MetricTagProps = Omit<XStackProps, 'children'> & {
  /** Green, red, grey or blue tint. */
  tone?: MetricTone;
  /** Overrides the text color. Set the fill with `backgroundColor`. */
  color?: ColorTokens;
  children: ReactNode;
};

/** Small tinted tag for the header, e.g. "BUY". */
function MetricTag({ tone = 'positive', color, children, ...rest }: MetricTagProps) {
  const { palette, font } = useContext(MetricContext);
  return (
    <XStack
      height={24}
      paddingHorizontal={9}
      borderRadius={6}
      ai="center"
      backgroundColor={palette.tints[tone] as ColorTokens}
      flexShrink={0}
      {...rest}
    >
      {plain(children) ? (
        <Text
          fontFamily={font}
          fontSize={12}
          lineHeight="16px"
          fontWeight="600"
          letterSpacing={0.4}
          textTransform="uppercase"
          color={(color ?? palette.tones[tone]) as ColorTokens}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </XStack>
  );
}

// ── Stats ────────────────────────────────────────────────────────

export type MetricStatsProps = Omit<XStackProps, 'children'> & {
  /** `Metric.Stat`s. */
  children: ReactNode;
  /** Thin lines between columns. */
  dividers?: boolean;
};

/** A row of value-over-label columns under the metric, split from it by a hairline. */
function MetricStats({ children, dividers = true, ...rest }: MetricStatsProps) {
  const { palette, inset } = useContext(MetricContext);
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <YStack marginTop={18}>
      <View aria-hidden height={1} backgroundColor={palette.divider as ColorTokens} marginHorizontal={-inset} />
      <XStack role="list" paddingTop={16} {...rest}>
        {items.map((item, i) => (
          <Fragment key={item.key ?? i}>
            {dividers && i > 0 ? (
              <View
                aria-hidden
                width={1}
                alignSelf="stretch"
                marginVertical={2}
                backgroundColor={palette.divider as ColorTokens}
              />
            ) : null}
            <View flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} paddingLeft={i > 0 ? 16 : 0} paddingRight={8}>
              {item}
            </View>
          </Fragment>
        ))}
      </XStack>
    </YStack>
  );
}

export type MetricStatProps = Omit<YStackProps, 'children'> & {
  value: ReactNode;
  label: ReactNode;
  /** Value color. `auto` reads a leading "+" (green) or "−" (red). */
  tone?: MetricTone | 'auto';
  /** Overrides the value color, e.g. a brand green. Wins over `tone`. */
  color?: ColorTokens;
};

/** One column of `Metric.Stats`: value on top, muted label under it. */
function MetricStat({ value, label, tone = 'auto', color, ...rest }: MetricStatProps) {
  const { palette, font } = useContext(MetricContext);
  const t = tone === 'auto' ? toneOf(value) : tone;
  const fg = color ?? (t === 'neutral' ? palette.value : palette.tones[t]);
  return (
    <YStack
      role="listitem"
      {...(isWeb
        ? null
        : { accessible: true, accessibilityLabel: plain(label) && plain(value) ? `${label}: ${value}` : undefined })}
      gap={2}
      {...rest}
    >
      {plain(value) ? (
        <Text fontFamily={font} fontSize={17} lineHeight="22px" fontWeight="600" color={fg as ColorTokens} numberOfLines={1}>
          {value}
        </Text>
      ) : (
        value
      )}
      {plain(label) ? (
        <Text fontFamily={font} fontSize={13} lineHeight="18px" color={palette.muted as ColorTokens} numberOfLines={1}>
          {label}
        </Text>
      ) : (
        label
      )}
    </YStack>
  );
}

// ── Count-up ─────────────────────────────────────────────────────

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/**
 * Counts from `from` to `to` on the UI thread by writing the text of a read-only
 * input, so React doesn't re-render per frame. A hidden copy of the final text
 * sizes the box and is what screen readers get; the input is swapped out when done.
 */
function CountUp({
  to,
  from,
  duration,
  signed,
  currency,
  decimals,
  grouping,
  text,
  textProps,
  settled,
}: {
  to: number;
  from: number;
  duration: number;
  signed: boolean;
  currency: string;
  decimals: number;
  grouping: 'indian' | 'western';
  text: string;
  textProps: TextProps;
  /** Shown once the count is done (or skipped): the plain value, or the rolling one. */
  settled: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const theme = useTheme();
  const progress = useSharedValue(from);
  // Counts once, from the values at mount; later value changes show (or, with `rolling`, roll to) the new value.
  const [start] = useState(() => ({ from, to, duration }));
  const [done, setDone] = useState(false);
  const running = !done && !reducedMotion && from !== to;

  useEffect(() => {
    if (reducedMotion || start.from === start.to) return;
    progress.set(start.from);
    progress.set(
      withTiming(start.to, { duration: start.duration, easing: Easing.out(Easing.cubic) }, (finished) => {
        if (finished) scheduleOnRN(setDone, true);
      }),
    );
    return () => cancelAnimation(progress);
  }, [reducedMotion, start, progress]);

  const animatedProps = useAnimatedProps(() => {
    const v = progress.get();
    const sign = signed && to !== 0 ? (to > 0 ? '+' : '−') : '';
    return { text: sign + formatAmount(signed ? Math.abs(v) : v, currency, decimals, grouping) } as any;
  });

  if (!running) return settled;

  const fontSize = textProps.fontSize as number;
  return (
    <View>
      {/* Final text: sizes the box and is the accessible value. */}
      <Text {...textProps} opacity={0}>
        {text}
      </Text>
      <AnimatedTextInput
        aria-hidden
        editable={false}
        pointerEvents="none"
        underlineColorAndroid="transparent"
        caretHidden
        // Keep the input out of the tab order on the web.
        tabIndex={-1}
        defaultValue={text}
        animatedProps={animatedProps}
        style={[
          StyleSheet.absoluteFill,
          {
            padding: 0,
            margin: 0,
            borderWidth: 0,
            backgroundColor: 'transparent',
            fontSize,
            fontWeight: textProps.fontWeight as any,
            fontFamily: resolveFontFamily(textProps.fontFamily, textProps.fontWeight),
            letterSpacing: textProps.letterSpacing as number,
            color: resolveColor(theme, String(textProps.color)),
            fontVariant: ['tabular-nums'],
            includeFontPadding: false,
            ...(isWeb ? ({ outlineStyle: 'none' } as object) : null),
          },
        ]}
      />
    </View>
  );
}

/** A raw style can't take a config font key; map it to that font's face for the weight. */
function resolveFontFamily(family: unknown, weight: unknown): string | undefined {
  if (typeof family !== 'string') return undefined;
  const key = family.startsWith('$') ? family.slice(1) : family;
  const font = (getConfig().fonts as Record<string, any>)[key];
  if (!font) return family;
  const fam = font.face?.[String(weight ?? 400)]?.normal ?? font.family;
  return typeof fam === 'string' ? fam : fam?.val;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

export const Metric = Object.assign(MetricRoot, {
  Tag: MetricTag,
  Stats: MetricStats,
  Stat: MetricStat,
});
