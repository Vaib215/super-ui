import { isValidElement, type ComponentType, type ReactNode } from 'react';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { css, useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { GlassSurface, LiquidView, glassRadius, glassTint, useGlass, useLiquidPress } from '@/components/v2/glass';
import { haptic } from '@/components/v2/haptics';
import {
  Text,
  View,
  XStack,
  useTheme,
  useThemeName,
  type ColorTokens,
  type TextProps,
  type ViewProps,
} from 'tamagui';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type ButtonIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

const SIZES: Record<
  ButtonSize,
  {
    height: number;
    paddingX: number;
    fontSize: number;
    icon: number;
    gap: number;
  }
> = {
  sm: { height: 40, paddingX: 16, fontSize: 14, icon: 16, gap: 6 },
  md: { height: 52, paddingX: 20, fontSize: 15, icon: 18, gap: 8 },
  lg: { height: 60, paddingX: 24, fontSize: 17, icon: 20, gap: 10 },
};

/** Liquid Glass press highlight: the label color over the fill, at this opacity, at full press. */
const GLOW: Record<ButtonVariant, number> = { primary: 0.12, secondary: 0.05, ghost: 0.06 };

type Tokens = {
  bg: string;
  bgHover: string;
  border: string;
  text: string;
};

const PRIMARY_LIGHT: Tokens = {
  bg: 'black1',
  bgHover: 'black4',
  border: 'transparent',
  text: 'color1',
};

/** Light-mode primary disabled: the design's flat #D9D9D9 with white text, independent of theme tokens. */
const PRIMARY_LIGHT_DISABLED: Tokens = {
  bg: 'gray6',
  bgHover: 'gray6',
  border: 'transparent',
  text: 'white1',
};

const VARIANTS: Record<ButtonVariant, { enabled: Tokens; disabled: Tokens }> = {
  primary: {
    enabled: {
      bg: 'color12',
      bgHover: 'color11',
      border: 'transparent',
      text: 'color1',
    },
    disabled: {
      bg: 'color6',
      bgHover: 'color6',
      border: 'transparent',
      text: 'color1',
    },
  },
  secondary: {
    enabled: {
      bg: 'color1',
      bgHover: 'color2',
      border: 'color7',
      text: 'color12',
    },
    disabled: {
      bg: 'color1',
      bgHover: 'color1',
      border: 'color5',
      text: 'color8',
    },
  },
  ghost: {
    enabled: {
      bg: 'transparent',
      bgHover: 'color3',
      border: 'transparent',
      text: 'color12',
    },
    disabled: {
      bg: 'transparent',
      bgHover: 'transparent',
      border: 'transparent',
      text: 'color8',
    },
  },
};

export type ButtonProps = Omit<ViewProps, 'children' | 'size' | 'variant' | 'color'> & {
  /** `primary` is the near-black fill, `secondary` an outline, `ghost` text only. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretch to the container width. Defaults to true. */
  fullWidth?: boolean;
  disabled?: boolean;
  /** Shows a spinner and ignores presses. */
  loading?: boolean;
  /** Text shown beside the spinner while loading. Without it the label is hidden. */
  loadingText?: string;
  /** Leading icon. */
  icon?: ButtonIcon;
  /** Trailing icon. */
  iconAfter?: ButtonIcon;
  /** Label and icon color. Defaults to the variant's color. */
  color?: ColorTokens;
  /** Extra props for the label text (fontFamily, fontWeight, textTransform...). */
  textProps?: TextProps;
  /** Light impact on press (native only; never while disabled or loading). Defaults to true. `setHapticsEnabled(false)` from `haptics.ts` silences it app-wide. */
  haptics?: boolean;
  /**
   * Liquid Glass (iOS 26+). `primary` and `secondary` keep their fill and outline with glass tinted
   * by the fill on top; `ghost` has no surface at rest and shows a clear glass capsule while
   * pressed. All three take the liquid press: the surface swells under the finger, leans after it
   * while held and springs back on release (none while disabled or loading). A disabled button has
   * no glass, only its flat fill. Defaults to the `GlassProvider` setting (on). Off on Android, web
   * and with Reduce Transparency.
   */
  glass?: boolean;
  children?: ReactNode;
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = true,
  disabled = false,
  loading = false,
  loadingText,
  icon,
  iconAfter,
  color,
  textProps,
  haptics = true,
  glass,
  onPress,
  children,
  ...rest
}: ButtonProps) {
  const theme = useTheme();
  const glassOn = useGlass(glass);
  const dark = useThemeName().startsWith('dark');
  const reducedMotion = useReducedMotion();
  const sizing = SIZES[size];
  let tokens = VARIANTS[variant][disabled ? 'disabled' : 'enabled'];
  // `color12` is #202020 in light mode; the design's fill is closer to true black.
  if (variant === 'primary' && !dark) tokens = disabled ? PRIMARY_LIGHT_DISABLED : PRIMARY_LIGHT;
  const fg = (color ?? tokens.text) as ColorTokens;
  const fgRaw = resolveColor(theme, fg);
  const inactive = disabled || loading;
  const liquid = useLiquidPress(glassOn && !inactive);
  const press = (e: any) => {
    if (inactive) return;
    if (haptics) haptic.light();
    onPress?.(e);
  };

  const label =
    typeof children === 'string' || typeof children === 'number' ? (
      <Text
        fontSize={sizing.fontSize}
        fontWeight="400"
        color={fg}
        userSelect="none"
        numberOfLines={1}
        {...textProps}
      >
        {children}
      </Text>
    ) : (
      children
    );

  const leadIcon = renderIcon(icon, sizing.icon, fgRaw);
  const trailIcon = renderIcon(iconAfter, sizing.icon, fgRaw);
  const content = (
    <XStack ai="center" jc="center" gap={sizing.gap}>
      {leadIcon ? <View aria-hidden>{leadIcon}</View> : null}
      {label}
      {trailIcon ? <View aria-hidden>{trailIcon}</View> : null}
    </XStack>
  );
  // While the spinner replaces the label, keep the label as the accessible name.
  const busyName =
    loading && !loadingText && (typeof children === 'string' || typeof children === 'number')
      ? String(children)
      : undefined;

  const ghost = variant === 'ghost';
  const radius = glassRadius(rest.borderRadius, ghost ? sizing.height / 2 : 4, rest.height, sizing.height);
  const surface = {
    role: 'button',
    'aria-label': busyName,
    'aria-disabled': inactive,
    'aria-busy': loading,
    // Stays focusable while loading so focus isn't lost mid-request.
    tabIndex: disabled ? -1 : 0,
    onPress: inactive ? undefined : press,
    onKeyDown: (e: any) => {
      if (inactive || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      press(e);
    },
    height: sizing.height,
    paddingHorizontal: sizing.paddingX,
    width: fullWidth ? '100%' : undefined,
    alignSelf: fullWidth ? undefined : 'flex-start',
    ai: 'center',
    jc: 'center',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: tokens.border as ColorTokens,
    backgroundColor: (inactive ? tokens.bg : `${tokens.bg} hover:${tokens.bgHover}`) as ColorTokens,
    cursor: disabled ? 'not-allowed' : loading ? 'progress' : 'pointer',
    userSelect: 'none',
    outlineStyle: 'focus-visible:solid',
    outlineWidth: 'focus-visible:2px',
    outlineColor: 'focus-visible:blue8',
    outlineOffset: 2,
  } as const;

  const body = (
    <>
      {ghost ? (
        // No surface at rest: clear glass materializes while pressed.
        <GlassSurface enabled={glassOn} radius={radius} variant={liquid.held ? 'clear' : 'none'} animate />
      ) : (
        // Disabled stays flat: glass brightens its light grey fill to near white, hiding the label.
        <GlassSurface
          enabled={glassOn && !disabled}
          radius={radius}
          inset={1}
          tint={glassTint(rest.backgroundColor, tokens.bg)}
        />
      )}
      {liquid.enabled && GLOW[variant] > 0 ? (
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[
            { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: Math.max(0, radius - 1) },
            liquid.glowStyle,
          ]}
        >
          <View flex={1} borderRadius={Math.max(0, radius - 1)} backgroundColor={fg} opacity={GLOW[variant]} />
        </Animated.View>
      ) : null}
      {loading ? (
        loadingText ? (
          <XStack ai="center" jc="center" gap={sizing.gap}>
            <InlineSpinner size={sizing.icon} color={fgRaw} still={reducedMotion} />
            <Text
              fontSize={sizing.fontSize}
              fontWeight="400"
              color={fg}
              userSelect="none"
              numberOfLines={1}
              {...textProps}
            >
              {loadingText}
            </Text>
          </XStack>
        ) : (
          <>
            {/* Keep the label in the layout so the width doesn't jump. */}
            <View opacity={0} aria-hidden>
              {content}
            </View>
            <View position="absolute" inset={0} ai="center" jc="center" aria-hidden>
              <InlineSpinner size={sizing.icon} color={fgRaw} still={reducedMotion} />
            </View>
          </>
        )
      ) : (
        content
      )}
    </>
  );

  if (glassOn) {
    // The liquid press replaces the fade and shrink; the whole surface moves on the UI thread.
    const { style, onLayout, ...props } = rest;
    return (
      <GestureDetector gesture={liquid.gesture}>
        <LiquidView
          {...surface}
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
    );
  }

  return (
    <View
      {...surface}
      opacity={inactive ? undefined : variant === 'primary' ? 'press:0.88' : 'press:0.7'}
      scale={inactive || reducedMotion ? undefined : 'press:0.985'}
      transition={reducedMotion ? undefined : 'quick'}
      {...rest}
    >
      {body}
    </View>
  );
}

function renderIcon(icon: ButtonIcon | undefined, size: number, color: string) {
  if (icon == null || icon === false) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && '$$typeof' in (icon as object))) {
    const Icon = icon as ComponentType<{ size?: number; color?: string }>;
    return <Icon size={size} color={color} />;
  }
  return icon as ReactNode;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

const SPIN = css.keyframes({
  from: { transform: [{ rotate: '0deg' }] },
  to: { transform: [{ rotate: '360deg' }] },
});

/**
 * Small arc spinner, kept inline so this file has no sibling imports. Rotates
 * with a CSS animation (UI thread on native, real CSS on web); `still` shows a
 * static arc for reduced motion.
 */
function InlineSpinner({ size, color, still }: { size: number; color: string; still: boolean }) {
  const stroke = Math.max(2, size / 9);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  return (
    <Animated.View
      aria-hidden
      style={[
        { width: size, height: size },
        still
          ? { transform: [{ rotate: '-45deg' }] }
          : {
              animationName: SPIN,
              animationDuration: '800ms',
              animationIterationCount: 'infinite',
              animationTimingFunction: 'linear',
            },
      ]}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c * 0.72} ${c}`}
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}
