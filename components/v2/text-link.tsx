import { ChevronRight } from '@tamagui/lucide-icons-2';
import { isValidElement, type ComponentType, type ReactNode } from 'react';
import { Platform } from 'react-native';
import {
  Text,
  View,
  XStack,
  useTheme,
  type ColorTokens,
  type TextProps,
  type XStackProps,
} from 'tamagui';

export type TextLinkSize = 'sm' | 'md' | 'lg';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type TextLinkIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

const SIZES: Record<TextLinkSize, { fontSize: number; icon: number; gap: number }> = {
  sm: { fontSize: 13, icon: 14, gap: 6 },
  md: { fontSize: 15, icon: 16, gap: 8 },
  lg: { fontSize: 17, icon: 18, gap: 10 },
};

export type TextLinkProps = Omit<XStackProps, 'children'> & {
  children: ReactNode;
  size?: TextLinkSize;
  /** Text color. */
  color?: ColorTokens;
  /** Icon color. Defaults to a muted grey. */
  iconColor?: ColorTokens;
  /** Underline the text. Defaults to true. */
  underline?: boolean;
  /**
   * Icon after the text. Defaults to a chevron; pass another icon to swap it,
   * or `null` to hide it.
   */
  icon?: TextLinkIcon | null;
  /** Put the icon before or after the text. */
  iconPosition?: 'start' | 'end';
  disabled?: boolean;
  /** Props for the text (fontFamily, fontWeight...). */
  textProps?: TextProps;
};

/** Underlined inline link with a trailing chevron, e.g. "How it's counted ›". */
export function TextLink({
  children,
  size = 'md',
  color = 'color12',
  iconColor = 'color10',
  underline = true,
  icon = ChevronRight,
  iconPosition = 'end',
  disabled = false,
  textProps,
  onPress,
  ...rest
}: TextLinkProps) {
  const theme = useTheme();
  const sizing = SIZES[size];
  const rendered = renderIcon(
    icon,
    sizing.icon,
    resolveColor(theme, disabled ? 'color8' : iconColor),
  );
  // The icon is decoration; the text is the accessible name.
  const iconNode = rendered ? <View aria-hidden>{rendered}</View> : null;

  return (
    <XStack
      role="link"
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onPress={disabled ? undefined : onPress}
      onKeyDown={(e: any) => {
        if (disabled || e.key !== 'Enter') return;
        e.preventDefault();
        onPress?.(e);
      }}
      alignSelf="flex-start"
      ai="center"
      gap={sizing.gap}
      opacity={disabled ? 1 : 'hover:0.8 press:0.55'}
      // Opacity-only feedback, so there's no motion to reduce.
      transition="quick"
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      borderRadius={2}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={2}
      {...rest}
    >
      {iconPosition === 'start' ? iconNode : null}
      <Text
        fontSize={sizing.fontSize}
        fontWeight="500"
        color={disabled ? 'color8' : color}
        textDecorationLine={underline ? 'underline' : 'none'}
        // Matches the design's underline sitting a little below the baseline.
        style={
          underline && Platform.OS === 'web'
            ? ({ textUnderlineOffset: 4, textDecorationThickness: 1 } as object)
            : undefined
        }
        userSelect="none"
        {...textProps}
      >
        {children}
      </Text>
      {iconPosition === 'end' ? iconNode : null}
    </XStack>
  );
}

function renderIcon(icon: TextLinkIcon | null | undefined, size: number, color: string) {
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
