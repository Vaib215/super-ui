import { ChevronLeft } from '@tamagui/lucide-icons-2';
import { createContext, useContext, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import {
  Text,
  View,
  XStack,
  type ColorTokens,
  type TextProps,
  type ViewProps,
  type XStackProps,
} from 'tamagui';
import { GlassSurface, LiquidView, glassRadius, glassTint, useGlass, useLiquidPress } from '@/components/v2/glass';

export type NavHeaderProps = Omit<XStackProps, 'children'> & {
  /** Shows a round back button on the left and calls this when it's pressed. */
  onBack?: () => void;
  /** Accessible label for the back button. Defaults to "Back". */
  backLabel?: string;
  /** Replaces the back button. */
  leading?: ReactNode;
  /** Centered title. Strings use `<NavHeader.Title>`. */
  title?: ReactNode;
  /** Right side: `<NavHeader.Action>`, `<NavHeader.Step>` or anything else. */
  trailing?: ReactNode;
  /** Adds the device's top safe-area inset above the row. */
  safeArea?: boolean;
  /**
   * Font for the title, actions and step counter inside, e.g. "figtree" (a config font key). A part's
   * own `fontFamily` wins. Defaults to the body font.
   */
  fontFamily?: string;
  /**
   * Liquid Glass on the default back button (iOS 26+). Defaults to the `GlassProvider` setting
   * (on). Off on Android, web and with Reduce Transparency.
   */
  glass?: boolean;
};

// Default font for the parts, set by the header.
const NavHeaderFontContext = createContext<TextProps['fontFamily']>(undefined);

function useFont(own: TextProps['fontFamily']) {
  const inherited = useContext(NavHeaderFontContext);
  return own ?? inherited;
}

/**
 * In-content header row: back button, optional centered title, and a trailing
 * action or step counter. The side slots share the width so the title stays
 * centered whatever is on either side.
 */
function NavHeaderRoot({
  onBack,
  backLabel = 'Back',
  leading,
  title,
  trailing,
  safeArea = false,
  paddingTop,
  fontFamily,
  glass,
  ...rest
}: NavHeaderProps) {
  // Read the context directly so this works without a SafeAreaProvider.
  const insets = useContext(SafeAreaInsetsContext);
  const lead =
    leading ?? (onBack ? <NavHeaderBack onPress={onBack} aria-label={backLabel} glass={glass} /> : null);

  return (
    <NavHeaderFontContext.Provider value={fontFamily as TextProps['fontFamily']}>
      <XStack
        ai="center"
        minHeight={40}
        gap={12}
        width="100%"
        paddingTop={
          safeArea
            ? (insets?.top ?? 0) + (typeof paddingTop === 'number' ? paddingTop : 0)
            : paddingTop
        }
        {...rest}
      >
        <XStack flex={1} flexBasis={0} ai="center" jc="flex-start">
          {lead}
        </XStack>
        {title != null ? (
          typeof title === 'string' ? (
            <NavHeaderTitle>{title}</NavHeaderTitle>
          ) : (
            title
          )
        ) : null}
        <XStack flex={1} flexBasis={0} ai="center" jc="flex-end">
          {trailing}
        </XStack>
      </XStack>
    </NavHeaderFontContext.Provider>
  );
}

// ── Parts ────────────────────────────────────────────────────────

export type NavHeaderBackProps = Omit<ViewProps, 'children'> & {
  /** Diameter in px. */
  size?: number;
  /** Icon to show instead of the chevron. */
  children?: ReactNode;
  /**
   * Liquid Glass (iOS 26+) over the same white fill and border, with the liquid press: it swells
   * under the finger, leans after it while held and springs back. Defaults to the `GlassProvider`
   * setting (on). Off on Android, web and with Reduce Transparency.
   */
  glass?: boolean;
};

/**
 * Round white back button with a hairline border and a left chevron. Labelled
 * "Back" for screen readers; pass `aria-label` when it does something else. Liquid Glass on iOS 26+.
 */
function NavHeaderBack({ size = 40, onPress, children, glass, ...rest }: NavHeaderBackProps) {
  const glassOn = useGlass(glass);
  const liquid = useLiquidPress(glassOn);
  const radius = glassRadius(rest.borderRadius, size / 2, rest.height, size);
  const surface = {
    role: 'button',
    'aria-label': 'Back',
    tabIndex: 0,
    onPress,
    onKeyDown: (e: any) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      onPress?.(e);
    },
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: 1,
    borderColor: 'color5',
    ai: 'center',
    jc: 'center',
    cursor: 'pointer',
    hitSlop: 8,
    outlineStyle: 'focus-visible:solid',
    outlineWidth: 'focus-visible:2px',
    outlineColor: 'focus-visible:blue8',
    outlineOffset: 2,
  } as const;
  const body = (
    <>
      <GlassSurface
        enabled={glassOn}
        radius={radius}
        inset={1}
        tint={glassTint(rest.backgroundColor, 'color1')}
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
          <View flex={1} borderRadius={Math.max(0, radius - 1)} backgroundColor="color12" opacity={0.05} />
        </Animated.View>
      ) : null}
      <View aria-hidden>
        {children ?? <ChevronLeft size={Math.round(size * 0.5)} color="color12" strokeWidth={1.5} />}
      </View>
    </>
  );

  if (glassOn) {
    // The liquid press (swell, lean, spring back) replaces the pressed color.
    const { style, onLayout, ...props } = rest;
    return (
      <GestureDetector gesture={liquid.gesture}>
        <LiquidView
          {...surface}
          // `color1` rather than `background`: the theme's `background` is a light grey.
          backgroundColor="color1"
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
      // `color1` rather than `background`: the theme's `background` is a light grey.
      backgroundColor="color1 hover:color2 press:color3"
      // Color-only feedback, so there's no motion to reduce.
      transition="quick"
      {...rest}
    >
      {body}
    </View>
  );
}

export type NavHeaderTitleProps = TextProps;

function NavHeaderTitle({ children, fontFamily, ...rest }: NavHeaderTitleProps) {
  const font = useFont(fontFamily);
  return (
    <Text
      role="heading"
      fontFamily={font}
      fontSize={16}
      fontWeight="600"
      color="color12"
      textAlign="center"
      numberOfLines={1}
      flexShrink={1}
      {...rest}
    >
      {children}
    </Text>
  );
}

export type NavHeaderActionProps = Omit<TextProps, 'children'> & {
  children: ReactNode;
  disabled?: boolean;
};

/** Text button for the trailing slot, e.g. "skip". */
function NavHeaderAction({ children, disabled = false, onPress, fontFamily, ...rest }: NavHeaderActionProps) {
  const font = useFont(fontFamily);
  return (
    <Text
      role="button"
      fontFamily={font}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onPress={disabled ? undefined : onPress}
      onKeyDown={(e: any) => {
        if (disabled || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        onPress?.(e);
      }}
      fontSize={16}
      color={disabled ? 'color8' : 'color10'}
      opacity={disabled ? 1 : 'hover:0.75 press:0.5'}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      paddingVertical={8}
      hitSlop={8}
      borderRadius={4}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={2}
      {...rest}
    >
      {children}
    </Text>
  );
}

export type NavHeaderStepProps = Omit<TextProps, 'children'> & {
  /** 1-based current step. */
  current: number;
  total: number;
  /** Custom text. Defaults to "5 of 6". */
  format?: (current: number, total: number) => string;
  /** What screen readers hear. Defaults to "Step 5 of 6". */
  accessibleLabel?: string;
  color?: ColorTokens;
};

/** Step counter for the trailing slot, e.g. "5 of 6", read as "Step 5 of 6". */
function NavHeaderStep({
  current,
  total,
  format,
  accessibleLabel,
  color = 'color10',
  fontFamily,
  ...rest
}: NavHeaderStepProps) {
  const font = useFont(fontFamily);
  const visible = format ? format(current, total) : `${current} of ${total}`;
  const spoken = accessibleLabel ?? `Step ${current} of ${total}`;

  if (Platform.OS !== 'web') {
    return (
      <Text
        accessible
        aria-label={spoken}
        fontFamily={font}
        fontSize={16}
        color={color}
        style={{ fontVariant: ['tabular-nums'] }}
        {...rest}
      >
        {visible}
      </Text>
    );
  }

  // `aria-label` on a plain span is ignored by most screen readers, so show the
  // short text to sighted users and give screen readers a visually hidden copy.
  return (
    <Text
      fontFamily={font}
      fontSize={16}
      color={color}
      position="relative"
      style={{ fontVariant: ['tabular-nums'] }}
      {...rest}
    >
      <Text aria-hidden fontFamily={font}>
        {visible}
      </Text>
      <Text
        fontFamily={font}
        position="absolute"
        width={1}
        height={1}
        overflow="hidden"
        style={{ clip: 'rect(0 0 0 0)', clipPath: 'inset(50%)', whiteSpace: 'nowrap' } as object}
      >
        {spoken}
      </Text>
    </Text>
  );
}

export const NavHeader = Object.assign(NavHeaderRoot, {
  Back: NavHeaderBack,
  Title: NavHeaderTitle,
  Action: NavHeaderAction,
  Step: NavHeaderStep,
});
