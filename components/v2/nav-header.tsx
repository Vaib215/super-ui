import { ChevronLeft } from '@tamagui/lucide-icons-2';
import { useContext, type ReactNode } from 'react';
import { Platform } from 'react-native';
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
};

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
  ...rest
}: NavHeaderProps) {
  // Read the context directly so this works without a SafeAreaProvider.
  const insets = useContext(SafeAreaInsetsContext);
  const lead =
    leading ?? (onBack ? <NavHeaderBack onPress={onBack} aria-label={backLabel} /> : null);

  return (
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
  );
}

// ── Parts ────────────────────────────────────────────────────────

export type NavHeaderBackProps = Omit<ViewProps, 'children'> & {
  /** Diameter in px. */
  size?: number;
  /** Icon to show instead of the chevron. */
  children?: ReactNode;
};

/**
 * Round white back button with a hairline border and a left chevron. Labelled
 * "Back" for screen readers; pass `aria-label` when it does something else.
 */
function NavHeaderBack({ size = 40, onPress, children, ...rest }: NavHeaderBackProps) {
  return (
    <View
      role="button"
      aria-label="Back"
      tabIndex={0}
      onPress={onPress}
      onKeyDown={(e: any) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onPress?.(e);
      }}
      width={size}
      height={size}
      borderRadius={size / 2}
      borderWidth={1}
      borderColor="color5"
      // `color1` rather than `background`: the theme's `background` is a light grey.
      backgroundColor="color1 hover:color2 press:color3"
      ai="center"
      jc="center"
      // Color-only feedback, so there's no motion to reduce.
      transition="quick"
      cursor="pointer"
      hitSlop={8}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={2}
      {...rest}
    >
      <View aria-hidden>
        {children ?? (
          <ChevronLeft size={Math.round(size * 0.5)} color="color12" strokeWidth={1.5} />
        )}
      </View>
    </View>
  );
}

export type NavHeaderTitleProps = TextProps;

function NavHeaderTitle({ children, ...rest }: NavHeaderTitleProps) {
  return (
    <Text
      role="heading"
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
function NavHeaderAction({ children, disabled = false, onPress, ...rest }: NavHeaderActionProps) {
  return (
    <Text
      role="button"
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
  ...rest
}: NavHeaderStepProps) {
  const visible = format ? format(current, total) : `${current} of ${total}`;
  const spoken = accessibleLabel ?? `Step ${current} of ${total}`;

  if (Platform.OS !== 'web') {
    return (
      <Text
        accessible
        aria-label={spoken}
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
      fontSize={16}
      color={color}
      position="relative"
      style={{ fontVariant: ['tabular-nums'] }}
      {...rest}
    >
      <Text aria-hidden>{visible}</Text>
      <Text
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
