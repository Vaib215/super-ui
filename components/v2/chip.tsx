import { Check } from '@tamagui/lucide-icons-2';
import {
  createContext,
  isValidElement,
  useContext,
  type ComponentType,
  type ReactNode,
} from 'react';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { css, useReducedMotion } from 'react-native-reanimated';
import {
  Text,
  View,
  XStack,
  useTheme,
  type ColorTokens,
  type TextProps,
  type ViewProps,
  type XStackProps,
} from 'tamagui';
import { GlassSurface, LiquidView, glassRadius, glassTint, useGlass, useLiquidPress } from '@/components/v2/glass';

export type ChipVariant = 'subtle' | 'outline' | 'solid';
/** `tag` is a compact uppercase label with small corners, e.g. "BUY". */
export type ChipSize = 'tag' | 'sm' | 'md' | 'lg';
/** Tints a `subtle` chip: fill, text, icon and dot. */
export type ChipTone = 'neutral' | 'accent' | 'positive' | 'negative' | 'warning';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type ChipIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

const SIZES: Record<
  ChipSize,
  {
    height: number;
    paddingX: number;
    fontSize: number;
    icon: number;
    dot: number;
    check: number;
    gap: number;
  }
> = {
  tag: { height: 20, paddingX: 6, fontSize: 11, icon: 12, dot: 5, check: 14, gap: 4 },
  sm: { height: 28, paddingX: 12, fontSize: 13, icon: 14, dot: 6, check: 18, gap: 6 },
  md: { height: 34, paddingX: 14, fontSize: 15, icon: 16, dot: 7, check: 22, gap: 8 },
  lg: { height: 42, paddingX: 16, fontSize: 16, icon: 18, dot: 8, check: 26, gap: 10 },
};

/** Liquid Glass press highlight: the label color over the fill, at this opacity, at full press. */
const GLOW: Record<ChipVariant, number> = { solid: 0.16, subtle: 0.05, outline: 0.04 };

const VARIANTS: Record<
  ChipVariant,
  { bg: string; bgHover: string; border: string; text: string; strong: string; icon: string }
> = {
  subtle: {
    bg: 'color3',
    bgHover: 'color4',
    border: 'transparent',
    text: 'color11',
    strong: 'color12',
    icon: 'color11',
  },
  // `color1` rather than `background`: the theme's `background` is a light grey.
  outline: {
    bg: 'color1',
    bgHover: 'color2',
    border: 'color5',
    text: 'color11',
    strong: 'color12',
    icon: 'color11',
  },
  solid: {
    bg: 'color12',
    bgHover: 'color11',
    border: 'transparent',
    text: 'color3',
    strong: 'color1',
    icon: 'color3',
  },
};

/** Tinted fills for `tone`. `dot` is also the default dot color. */
const TONES: Record<
  ChipTone,
  { bg: string; bgHover: string; text: string; strong: string; icon: string; dot: string }
> = {
  neutral: { bg: 'color3', bgHover: 'color4', text: 'color11', strong: 'color12', icon: 'color11', dot: 'color9' },
  accent: { bg: 'blue3', bgHover: 'blue4', text: 'blue11', strong: 'blue12', icon: 'blue11', dot: 'blue10' },
  positive: { bg: 'green3', bgHover: 'green4', text: 'green11', strong: 'green12', icon: 'green11', dot: 'green10' },
  negative: { bg: 'red3', bgHover: 'red4', text: 'red11', strong: 'red12', icon: 'red11', dot: 'red10' },
  warning: { bg: 'orange3', bgHover: 'orange4', text: 'orange11', strong: 'orange12', icon: 'orange11', dot: 'orange10' },
};

type ChipContextValue = {
  size: ChipSize;
  variant: ChipVariant;
  strong: string;
  /** Default dot color. */
  dot: ColorTokens;
};
const ChipContext = createContext<ChipContextValue>({
  size: 'md',
  variant: 'subtle',
  strong: 'color12',
  dot: 'blue10',
});

export type ChipProps = Omit<XStackProps, 'children'> & {
  /**
   * `subtle` is a grey fill, `outline` a white fill with a hairline border (for
   * tinted backgrounds), `solid` an inverted fill.
   */
  variant?: ChipVariant;
  /** `sm`, `md` and `lg` are pills; `tag` is a small uppercase label with 4px corners. */
  size?: ChipSize;
  /**
   * Tints the fill, label, icon and dot, e.g. `positive` for a green "Live" pill.
   * Applies to the `subtle` variant (other variants only take the dot color).
   */
  tone?: ChipTone;
  /**
   * Leading icon. With no label the chip becomes a round icon-only button:
   * give it an `aria-label`.
   */
  icon?: ChipIcon;
  /** Leading colored dot. `true` uses the tone's color (accent blue by default), or pass a color. */
  dot?: boolean | ColorTokens;
  /**
   * Softly pulse a halo around the dot, e.g. for "Live". Runs on the UI thread,
   * stops on unmount and is off under reduced motion.
   */
  pulse?: boolean;
  /** Leading filled circle with a check mark. `true` uses the accent blue, or pass a color. */
  check?: boolean | ColorTokens;
  /**
   * Anything else to put before the label, e.g. an emoji or an expo-image `<Image>`.
   * Overrides icon, dot and check. Mark decorative content `aria-hidden`.
   */
  leading?: ReactNode;
  /** Something to put after the label. */
  trailing?: ReactNode;
  /** Label color. Bold runs (`<Chip.Strong>`) use the variant's strong color. */
  color?: ColorTokens;
  /** Icon color. */
  iconColor?: ColorTokens;
  /** Props for the label text. */
  textProps?: TextProps;
  disabled?: boolean;
  /**
   * Liquid Glass (iOS 26+) on a pressable chip: the same fill with tinted glass on top, and the
   * liquid press: it swells under the finger, leans after it while held and springs back on
   * release. Static and disabled chips stay flat. Defaults to the `GlassProvider` setting (on). Off
   * on Android, web and with Reduce Transparency.
   */
  glass?: boolean;
  /** Label. Strings and `<Chip.Strong>` runs are laid out as one line of text. */
  children?: ReactNode;
};

function ChipRoot({
  variant = 'subtle',
  size = 'md',
  tone,
  icon,
  dot,
  pulse = false,
  check,
  leading,
  trailing,
  color,
  iconColor,
  textProps,
  disabled = false,
  glass,
  onPress,
  children,
  ...rest
}: ChipProps) {
  const theme = useTheme();
  const glassOn = useGlass(glass);
  const sizing = SIZES[size];
  const toneTokens = tone ? TONES[tone] : null;
  const tokens =
    toneTokens && variant === 'subtle' ? { ...toneTokens, border: 'transparent' } : VARIANTS[variant];
  const dotColor = (toneTokens?.dot ?? 'blue10') as ColorTokens;
  const pressable = !!onPress && !disabled;
  const liquid = useLiquidPress(glassOn && pressable);
  const isTag = size === 'tag';
  // A lone icon (no label, no trailing) makes a round button the height of the chip.
  const iconOnly = children == null && trailing == null && leading == null && !dot && !check && !!icon;
  if (__DEV__ && iconOnly && onPress && !rest['aria-label'] && !rest.accessibilityLabel) {
    console.warn('Chip: an icon-only chip needs an aria-label so screen readers can name it.');
  }

  let lead: ReactNode = leading;
  if (lead == null) {
    if (check) lead = <ChipCheck color={check === true ? undefined : check} />;
    else if (dot) lead = <ChipDot color={dot === true ? undefined : dot} pulse={pulse} />;
    else if (icon) {
      const node = renderIcon(icon, sizing.icon, resolveColor(theme, iconColor ?? tokens.icon));
      // Decorative: the label carries the meaning.
      lead = node ? <View aria-hidden>{node}</View> : null;
    }
  }
  // A filled check circle hugs the edge, like an avatar in a pill.
  const hugsStart = leading == null && !!check;

  const radius = glassRadius(rest.borderRadius, isTag ? 4 : 999, rest.height, sizing.height);
  const surface = {
    // Static text unless it does something.
    role: onPress ? 'button' : undefined,
    'aria-disabled': onPress ? disabled : undefined,
    tabIndex: onPress ? (pressable ? 0 : -1) : undefined,
    onPress: pressable ? onPress : undefined,
    onKeyDown: pressable
      ? (e: any) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          onPress?.(e);
        }
      : undefined,
    alignSelf: 'flex-start',
    ai: 'center',
    jc: iconOnly ? 'center' : undefined,
    gap: sizing.gap,
    height: sizing.height,
    width: iconOnly ? sizing.height : undefined,
    paddingLeft: iconOnly ? 0 : hugsStart ? (sizing.height - sizing.check) / 2 : sizing.paddingX,
    paddingRight: iconOnly ? 0 : sizing.paddingX + (hugsStart ? 2 : 0),
    borderRadius: isTag ? 4 : 999,
    borderWidth: 1,
    borderColor: tokens.border as ColorTokens,
    opacity: disabled ? 0.5 : 1,
    cursor: pressable ? 'pointer' : disabled && onPress ? 'not-allowed' : undefined,
    userSelect: onPress ? 'none' : undefined,
    outlineStyle: pressable ? 'focus-visible:solid' : undefined,
    outlineWidth: pressable ? 'focus-visible:2px' : undefined,
    outlineColor: pressable ? 'focus-visible:blue8' : undefined,
    outlineOffset: 2,
  } as const;

  const body = (
    <>
      <GlassSurface
        enabled={glassOn && pressable}
        radius={radius}
        inset={1}
        tint={glassTint(rest.backgroundColor, tokens.bg)}
      />
      {liquid.enabled ? (
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[
            { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: Math.max(0, radius - 1) },
            liquid.glowStyle,
          ]}
        >
          <View
            flex={1}
            borderRadius={Math.max(0, radius - 1)}
            backgroundColor={(color ?? tokens.text) as ColorTokens}
            opacity={GLOW[variant]}
          />
        </Animated.View>
      ) : null}
      {lead}
      {children == null ? null : isTextLike(children) ? (
        <Text
          fontSize={sizing.fontSize}
          color={color ?? (tokens.text as ColorTokens)}
          numberOfLines={1}
          {...(isTag && {
            fontWeight: '600',
            letterSpacing: 0.4,
            textTransform: 'uppercase',
            lineHeight: '14px',
          })}
          {...textProps}
        >
          {children}
        </Text>
      ) : (
        children
      )}
      {trailing}
    </>
  );

  if (liquid.enabled) {
    // The liquid press replaces the color-only press feedback; the whole chip moves on the UI thread.
    const { style, onLayout, ...props } = rest;
    return (
      <ChipContext.Provider value={{ size, variant, strong: tokens.strong, dot: dotColor }}>
        <GestureDetector gesture={liquid.gesture}>
          <LiquidView
            flexDirection="row"
            {...surface}
            backgroundColor={tokens.bg as ColorTokens}
            {...props}
            style={[style, liquid.style]}
            onLayout={(e: any) => {
              liquid.onLayout(e);
              onLayout?.(e);
            }}
          >
            {body}
          </LiquidView>
        </GestureDetector>
      </ChipContext.Provider>
    );
  }

  return (
    <ChipContext.Provider value={{ size, variant, strong: tokens.strong, dot: dotColor }}>
      <XStack
        {...surface}
        backgroundColor={
          (pressable
            ? `${tokens.bg} hover:${tokens.bgHover} press:${tokens.bgHover}`
            : tokens.bg) as ColorTokens
        }
        // Color-only feedback, so there's no motion to reduce.
        transition="quick"
        {...rest}
      >
        {body}
      </XStack>
    </ChipContext.Provider>
  );
}

function isTextLike(node: ReactNode): boolean {
  if (typeof node === 'string' || typeof node === 'number') return true;
  if (Array.isArray(node)) return node.every(isTextLike);
  return isValidElement(node) && node.type === ChipStrong;
}

// ── Parts ────────────────────────────────────────────────────────

export type ChipStrongProps = TextProps;

/** A bold run inside the label, e.g. `<Chip.Strong>1 min</Chip.Strong> to finish`. */
function ChipStrong({ children, ...rest }: ChipStrongProps) {
  const { strong } = useContext(ChipContext);
  return (
    <Text fontWeight="600" color={strong as ColorTokens} {...rest}>
      {children}
    </Text>
  );
}

export type ChipDotProps = Omit<ViewProps, 'children'> & {
  /** Defaults to the chip's tone (accent blue without one). */
  color?: ColorTokens;
  /** Diameter in px. Defaults to the chip size. */
  size?: number;
  /** Softly pulse a halo around the dot. UI thread; off under reduced motion. */
  pulse?: boolean;
};

/** A soft ring that grows out of the dot and fades. */
const HALO = css.keyframes({
  '0%': { opacity: 0.55, transform: [{ scale: 1 }] },
  '70%': { opacity: 0, transform: [{ scale: 2.6 }] },
  '100%': { opacity: 0, transform: [{ scale: 2.6 }] },
});

/** Small colored dot for status. */
function ChipDot({ color, size, pulse = false, ...rest }: ChipDotProps) {
  const ctx = useContext(ChipContext);
  const d = size ?? SIZES[ctx.size].dot;
  const fill = color ?? ctx.dot;
  if (!pulse) {
    return (
      <View width={d} height={d} borderRadius={d / 2} backgroundColor={fill} aria-hidden {...rest} />
    );
  }
  return <PulseDot d={d} color={fill} {...rest} />;
}

function PulseDot({ d, color, ...rest }: Omit<ViewProps, 'children'> & { d: number; color: ColorTokens }) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  return (
    <View width={d} height={d} aria-hidden {...rest}>
      {reducedMotion ? null : (
        // A CSS animation: real CSS on web, UI thread natively, removed with the dot.
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: d,
            height: d,
            borderRadius: d / 2,
            backgroundColor: resolveColor(theme, color),
            animationName: HALO,
            animationDuration: '1800ms',
            animationIterationCount: 'infinite',
            animationTimingFunction: 'ease-out',
          }}
        />
      )}
      <View width={d} height={d} borderRadius={d / 2} backgroundColor={color} />
    </View>
  );
}

export type ChipCheckProps = Omit<ViewProps, 'children'> & {
  /** Circle fill. */
  color?: ColorTokens;
  /** Check mark color. */
  checkColor?: ColorTokens;
  /** Diameter in px. Defaults to the chip size. */
  size?: number;
};

/** Filled circle with a check mark, e.g. "✓ you're in". */
function ChipCheck({ color = 'blue10', checkColor = 'white', size, ...rest }: ChipCheckProps) {
  const ctx = useContext(ChipContext);
  const theme = useTheme();
  const d = size ?? SIZES[ctx.size].check;
  return (
    <View
      width={d}
      height={d}
      borderRadius={d / 2}
      backgroundColor={color}
      ai="center"
      jc="center"
      aria-hidden
      {...rest}
    >
      <Check size={Math.round(d * 0.55)} color={resolveColor(theme, checkColor)} strokeWidth={2} />
    </View>
  );
}

function renderIcon(icon: ChipIcon, size: number, color: string) {
  if (icon == null || icon === false) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && '$$typeof' in (icon as object))) {
    const Icon = icon as ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
    return <Icon size={size} color={color} strokeWidth={1.75} />;
  }
  return icon as ReactNode;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

export const Chip = Object.assign(ChipRoot, {
  Strong: ChipStrong,
  Dot: ChipDot,
  Check: ChipCheck,
});
