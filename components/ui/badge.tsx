import {
  type ComponentRef,
  type ComponentType,
  type ReactNode,
  forwardRef,
} from 'react';
import { Text, View, XStack, type ViewProps } from 'tamagui';

export type BadgeVariant =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';
export type BadgeSize = 'small' | 'medium' | 'large';

export type BadgeIconProps = { size?: number; color?: string };
export type BadgeIcon = ComponentType<BadgeIconProps>;

export type BadgeProps = Omit<ViewProps, 'children'> & {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: BadgeIcon;
  iconAfter?: BadgeIcon;
  children: ReactNode;
};

const SIZE_TOKENS: Record<
  BadgeSize,
  { fontSize: number; paddingX: number; paddingY: number; iconSize: number; gap: number; radius: number }
> = {
  small: { fontSize: 11, paddingX: 6, paddingY: 2, iconSize: 11, gap: 4, radius: 4 },
  medium: { fontSize: 13, paddingX: 8, paddingY: 3, iconSize: 13, gap: 5, radius: 6 },
  large: { fontSize: 15, paddingX: 10, paddingY: 5, iconSize: 16, gap: 6, radius: 8 },
};

const VARIANT_TOKENS: Record<
  BadgeVariant,
  { bg: string; text: string; rawText: string }
> = {
  neutral: { bg: '$color5', text: '$color12', rawText: '#111' },
  info: { bg: '$blue4', text: '$blue11', rawText: '#0a6cba' },
  success: { bg: '$green4', text: '$green11', rawText: '#2b8a3e' },
  warning: { bg: '$yellow4', text: '$yellow11', rawText: '#9a6700' },
  danger: { bg: '$red4', text: '$red11', rawText: '#c92a2a' },
};

export const Badge = forwardRef<ComponentRef<typeof View>, BadgeProps>(function Badge(
  {
    variant = 'neutral',
    size = 'medium',
    icon: Icon,
    iconAfter: IconAfter,
    children,
    ...rest
  },
  ref
) {
  const sizing = SIZE_TOKENS[size];
  const tokens = VARIANT_TOKENS[variant];

  return (
    <View
      ref={ref}
      alignSelf="flex-start"
      backgroundColor={tokens.bg}
      paddingHorizontal={sizing.paddingX}
      paddingVertical={sizing.paddingY}
      borderRadius={sizing.radius}
      {...rest}
    >
      <XStack ai="center" gap={sizing.gap}>
        {Icon ? <Icon size={sizing.iconSize} color={tokens.rawText} /> : null}
        <Text
          fontSize={sizing.fontSize}
          color={tokens.text}
          fontWeight="600"
          lineHeight={sizing.fontSize * 1.2}
          userSelect="none"
        >
          {children}
        </Text>
        {IconAfter ? <IconAfter size={sizing.iconSize} color={tokens.rawText} /> : null}
      </XStack>
    </View>
  );
});
