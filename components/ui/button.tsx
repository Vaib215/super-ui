import { Image, type ImageSource } from 'expo-image';
import { Link, type Href } from 'expo-router';
import {
  type ComponentRef,
  type ComponentType,
  type ReactElement,
  forwardRef,
  useState,
} from 'react';
import { Platform, type LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text, View, XStack, type TextProps, type ViewProps } from 'tamagui';

export type ButtonVariant = 'filled' | 'secondary' | 'link';
export type ButtonSize = 'small' | 'medium' | 'large';

export type ButtonIconProps = { size?: number; color?: string };
export type ButtonIconComponent = ComponentType<ButtonIconProps>;
export type ButtonIconImage = string | number | ImageSource;
export type ButtonIcon = ButtonIconComponent | ButtonIconImage;

const isIconComponent = (icon: ButtonIcon): icon is ButtonIconComponent =>
  typeof icon === 'function';

function ButtonIconView({
  icon,
  size,
  color,
}: {
  icon: ButtonIcon;
  size: number;
  color: string;
}) {
  if (isIconComponent(icon)) {
    const Icon = icon;
    return <Icon size={size} color={color} />;
  }
  return (
    <Image source={icon} style={{ width: size, height: size }} contentFit="contain" />
  );
}

export type ButtonProps = Omit<ViewProps, 'children'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  children: string;
  icon?: ButtonIcon;
  iconAfter?: ButtonIcon;
  underlineOffset?: number;
  href?: Href;
  inline?: boolean;
};

export type InlineButtonProps = Omit<TextProps, 'children'> & {
  size?: ButtonSize;
  disabled?: boolean;
  children: string;
  href?: Href;
};

const SIZE_TOKENS: Record<
  ButtonSize,
  { fontSize: number; height: number; paddingX: number; iconSize: number; gap: number }
> = {
  small: { fontSize: 14, height: 40, paddingX: 18, iconSize: 16, gap: 6 },
  medium: { fontSize: 16, height: 52, paddingX: 24, iconSize: 18, gap: 8 },
  large: { fontSize: 18, height: 60, paddingX: 32, iconSize: 20, gap: 10 },
};

const FILLED_TOKENS = {
  bg: '$color12',
  bgDisabled: '$color8',
  bgHover: '$color11',
  text: '$color1',
} as const;

const SECONDARY_TOKENS = {
  bg: '$color5',
  bgDisabled: '$color4',
  bgHover: '$color6',
  text: '$color12',
} as const;

const withHref = (node: ReactElement, href: Href | undefined, disabled: boolean) =>
  href && !disabled ? (
    <Link href={href} asChild>
      {node}
    </Link>
  ) : (
    node
  );

export const Button = forwardRef<ComponentRef<typeof View>, ButtonProps>(function Button(
  {
    variant = 'filled',
    size = 'medium',
    disabled = false,
    children,
    icon,
    iconAfter,
    onPress,
    underlineOffset,
    href,
    inline,
    ...rest
  },
  ref
) {
  if (inline) {
    return (
      <InlineButton
        size={size}
        disabled={disabled}
        onPress={onPress as TextProps['onPress']}
        href={href}
        {...(rest as TextProps)}
      >
        {children}
      </InlineButton>
    );
  }

  if (variant === 'link') {
    return (
      <LinkButton
        ref={ref}
        size={size}
        disabled={disabled}
        onPress={onPress}
        underlineOffset={underlineOffset}
        href={href}
        icon={icon}
        iconAfter={iconAfter}
        {...rest}
      >
        {children}
      </LinkButton>
    );
  }

  const sizing = SIZE_TOKENS[size];
  const tokens = variant === 'secondary' ? SECONDARY_TOKENS : FILLED_TOKENS;

  const view = (
    <View
      ref={ref}
      onPress={disabled ? undefined : onPress}
      accessibilityRole={href ? 'link' : 'button'}
      accessibilityState={{ disabled }}
      // @ts-expect-error – web a11y
      aria-disabled={disabled}
      ai="center"
      jc="center"
      h={sizing.height}
      px={sizing.paddingX}
      borderRadius={sizing.height / 2}
      backgroundColor={disabled ? tokens.bgDisabled : tokens.bg}
      pressStyle={disabled ? undefined : { backgroundColor: tokens.bgHover }}
      hoverStyle={disabled ? undefined : { backgroundColor: tokens.bgHover }}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      {...rest}
    >
      <XStack ai="center" jc="center" gap={sizing.gap}>
        {icon ? <ButtonIconView icon={icon} size={sizing.iconSize} color={tokens.text} /> : null}
        <Text fos={sizing.fontSize} col={tokens.text} fontWeight="600" userSelect="none">
          {children}
        </Text>
        {iconAfter ? (
          <ButtonIconView icon={iconAfter} size={sizing.iconSize} color={tokens.text} />
        ) : null}
      </XStack>
    </View>
  );

  return withHref(view, href, disabled);
});

const LinkButton = forwardRef<ComponentRef<typeof View>, ButtonProps>(function LinkButton(
  {
    size = 'medium',
    disabled = false,
    children,
    icon,
    iconAfter,
    onPress,
    underlineOffset = -2,
    href,
    ...rest
  },
  ref
) {
  const sizing = SIZE_TOKENS[size];
  const [textWidth, setTextWidth] = useState(0);
  const color = disabled ? '$color9' : '$color12';
  const rawColor = disabled ? '#999' : '#222';

  const view = (
    <View
      ref={ref}
      onPress={disabled ? undefined : onPress}
      accessibilityRole="link"
      accessibilityState={{ disabled }}
      // @ts-expect-error – web a11y
      aria-disabled={disabled}
      ai="flex-start"
      jc="center"
      cursor={disabled ? 'not-allowed' : 'pointer'}
      pressStyle={disabled ? undefined : { o: 0.6 }}
      userSelect="none"
      {...rest}
    >
      <XStack ai="center" gap={sizing.gap}>
        {icon ? <ButtonIconView icon={icon} size={sizing.iconSize} color={rawColor} /> : null}
        <Text
          fos={sizing.fontSize}
          col={color}
          fontWeight="500"
          userSelect="none"
          onLayout={(e: LayoutChangeEvent) => setTextWidth(e.nativeEvent.layout.width)}
        >
          {children}
        </Text>
        {iconAfter ? (
          <ButtonIconView icon={iconAfter} size={sizing.iconSize} color={rawColor} />
        ) : null}
      </XStack>
      {textWidth > 0 && (
        <Squiggle
          width={textWidth}
          color={rawColor}
          offset={underlineOffset}
          insetLeft={icon ? sizing.iconSize + sizing.gap : 0}
        />
      )}
    </View>
  );

  return withHref(view, href, disabled);
});

export const InlineButton = forwardRef<ComponentRef<typeof Text>, InlineButtonProps>(
  function InlineButton({ size = 'medium', disabled = false, children, onPress, href, ...rest }, ref) {
    const sizing = SIZE_TOKENS[size];
    const color = disabled ? '$color9' : '$color12';

    const text = (
      <Text
        ref={ref}
        onPress={disabled ? undefined : onPress}
        accessibilityRole={href ? 'link' : 'button'}
        accessibilityState={{ disabled }}
        // @ts-expect-error – web a11y
        aria-disabled={disabled}
        col={color}
        fos={sizing.fontSize}
        fontWeight="500"
        textDecorationLine="underline"
        // wavy underline renders only on web; native falls back to solid.
        style={Platform.OS === 'web' ? { textDecorationStyle: 'wavy' as 'solid' } : undefined}
        cursor={disabled ? 'not-allowed' : 'pointer'}
        pressStyle={disabled ? undefined : { o: 0.6 }}
        {...rest}
      >
        {children}
      </Text>
    );

    if (href && !disabled) {
      return (
        <Link href={href} asChild>
          {text}
        </Link>
      );
    }
    return text;
  }
);

function Squiggle({
  width,
  color,
  offset,
  insetLeft,
}: {
  width: number;
  color: string;
  offset: number;
  insetLeft: number;
}) {
  const wavelength = 5;
  const amplitude = 1.5;
  const midY = amplitude + 1;
  const cycles = Math.ceil(width / wavelength);
  let d = `M 0 ${midY}`;
  for (let i = 0; i < cycles; i++) {
    const x1 = i * wavelength + wavelength / 4;
    const x2 = i * wavelength + wavelength / 2;
    const x3 = i * wavelength + (3 * wavelength) / 4;
    const x4 = (i + 1) * wavelength;
    d += ` Q ${x1} 0 ${x2} ${midY} Q ${x3} ${midY * 2} ${x4} ${midY}`;
  }
  const height = midY * 2 + 1;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ marginTop: offset, marginLeft: insetLeft }}
    >
      <Path d={d} stroke={color} strokeWidth={1} fill="none" strokeLinecap="round" />
    </Svg>
  );
}
