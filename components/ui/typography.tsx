import { type ComponentType, type ReactNode } from 'react';
import { Separator, Text, View, XStack, type TextProps, type ViewProps } from 'tamagui';

export type TypographyIconProps = { size?: number; color?: string };
export type TypographyIcon = ComponentType<TypographyIconProps>;

export type TypographyProps = Omit<TextProps, 'children'> & {
  icon?: TypographyIcon;
  iconAfter?: TypographyIcon;
  iconColor?: string;
  /** How icons align with text. Defaults to "center". */
  iconAlign?: 'center' | 'baseline' | 'top' | 'bottom';
  children: ReactNode;
};

const SIZE_TO_PX: Record<string, number> = {
  '1': 11,
  '2': 12,
  '3': 13,
  '4': 14,
  '5': 16,
  '6': 18,
  '7': 20,
  '8': 23,
  '9': 30,
  '10': 46,
};

function tokenToPx(size: TextProps['fontSize']): number {
  if (typeof size === 'number') return size;
  if (typeof size === 'string') {
    const key = size.replace(/^\$/, '');
    if (key in SIZE_TO_PX) return SIZE_TO_PX[key];
  }
  return 14;
}

function alignToAi(align: 'center' | 'baseline' | 'top' | 'bottom') {
  switch (align) {
    case 'top':
      return 'flex-start';
    case 'bottom':
      return 'flex-end';
    case 'baseline':
      return 'baseline';
    default:
      return 'center';
  }
}

function renderWithIcons(
  Icon: TypographyIcon | undefined,
  IconAfter: TypographyIcon | undefined,
  iconSize: number,
  iconColor: string | undefined,
  ai: 'flex-start' | 'flex-end' | 'center' | 'baseline',
  text: ReactNode,
  textProps: TextProps
) {
  if (!Icon && !IconAfter) {
    return <Text {...textProps}>{text}</Text>;
  }
  const gap = Math.max(4, Math.round(iconSize * 0.35));
  return (
    <XStack ai={ai} gap={gap} alignSelf="flex-start" flexShrink={1}>
      {Icon ? <Icon size={iconSize} color={iconColor} /> : null}
      <Text {...textProps} flexShrink={1}>
        {text}
      </Text>
      {IconAfter ? <IconAfter size={iconSize} color={iconColor} /> : null}
    </XStack>
  );
}

export function H1({
  children,
  icon,
  iconAfter,
  iconColor,
  iconAlign = 'center',
  fontSize = '6',
  ...rest
}: TypographyProps) {
  const px = tokenToPx(fontSize);
  return renderWithIcons(icon, iconAfter, Math.round(px * 0.9), iconColor, alignToAi(iconAlign), children, {
    fontFamily: 'PT Serif',
    fontWeight: '400',
    fontSize,
    color: 'color12',
    lineHeight: `${px * 1.25}px`,
    ...rest,
  });
}

export function P({
  children,
  icon,
  iconAfter,
  iconColor,
  iconAlign = 'center',
  fontSize = '4',
  ...rest
}: TypographyProps) {
  const px = tokenToPx(fontSize);
  return renderWithIcons(icon, iconAfter, Math.round(px * 0.95), iconColor, alignToAi(iconAlign), children, {
    fontFamily: 'body',
    fontWeight: '500',
    fontSize,
    color: 'color12',
    lineHeight: `${px * 1.5}px`,
    ...rest,
  });
}

export function Small({
  children,
  icon,
  iconAfter,
  iconColor,
  iconAlign = 'center',
  fontSize = '2',
  ...rest
}: TypographyProps) {
  const px = tokenToPx(fontSize);
  return renderWithIcons(icon, iconAfter, Math.round(px * 1), iconColor, alignToAi(iconAlign), children, {
    fontFamily: 'body',
    fontWeight: '400',
    fontSize,
    color: 'color11',
    lineHeight: `${px * 1.5}px`,
    ...rest,
  });
}

export type RuleProps = Omit<ViewProps, 'children'>;

export function Hr({ ...rest }: RuleProps) {
  return (
    <Separator
      alignSelf="stretch"
      borderColor="color5"
      {...rest}
    />
  );
}

export function Vr({ ...rest }: RuleProps) {
  return (
    <Separator
      vertical
      alignSelf="stretch"
      borderColor="color5"
      {...rest}
    />
  );
}

export type BrProps = { size?: number | string };

export function Br({ size = '2' }: BrProps) {
  return <View height={size as number} width="100%" />;
}
