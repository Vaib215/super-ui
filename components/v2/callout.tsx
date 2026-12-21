import {
  CircleAlert,
  CircleCheck,
  Info,
  ShieldCheck,
  TriangleAlert,
  X,
} from '@tamagui/lucide-icons-2';
import {
  isValidElement,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  type ColorTokens,
  type TextProps,
  type XStackProps,
} from 'tamagui';

import { Button, type ButtonProps } from '@/components/v2/button';

export type CalloutTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type CalloutLayout = 'card' | 'banner' | 'row';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type CalloutIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

/** Shorthand for the action button. Any other `Button` prop passes through. */
export type CalloutAction = Omit<ButtonProps, 'children'> & { label: string };

const TONES: Record<
  CalloutTone,
  {
    bg: ColorTokens;
    icon: ColorTokens;
    /** Text colour of a title-less callout (banner, note), tinted like the design's paused banner. */
    ink: ColorTokens;
    icons: CalloutIcon;
  }
> = {
  neutral: { bg: 'color3', icon: 'color11', ink: 'color11', icons: ShieldCheck },
  info: { bg: 'blue3', icon: 'blue10', ink: 'blue11', icons: Info },
  success: { bg: 'green3', icon: 'green10', ink: 'green11', icons: CircleCheck },
  warning: { bg: 'orange2', icon: 'orange10', ink: 'orange11', icons: TriangleAlert },
  danger: { bg: 'red3', icon: 'red10', ink: 'red11', icons: CircleAlert },
};

export type CalloutProps = Omit<XStackProps, 'children' | 'title'> & {
  /** Colour family. `neutral` is a light grey. */
  tone?: CalloutTone;
  /**
   * `card`: icon and text with a full-width action underneath.
   * `banner`: one line of tinted text with a small pill action at the end.
   * `row`: a label with a value at the end, e.g. "Max loss · ₹1,305".
   */
  layout?: CalloutLayout;
  /** Leading icon. Each tone has a default; `null` hides it. */
  icon?: CalloutIcon | null;
  /** Put the icon on a white circle. Defaults to on for cards with a title. */
  iconTile?: boolean;
  iconColor?: ColorTokens;
  /** Bold first line. */
  title?: ReactNode;
  /** Body text. `children` works too. */
  description?: ReactNode;
  children?: ReactNode;
  /** `row` layout: the value at the end. */
  value?: ReactNode;
  /** Colour of a string `value`. */
  valueColor?: ColorTokens;
  /**
   * A button: `{ label, onPress, icon, iconAfter }` (rendered with the v2 `Button`,
   * full width in a card, a black pill in a banner), or any element.
   */
  action?: CalloutAction | ReactNode;
  /** Shows a close button. Hides itself unless `open` is controlled. */
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Accessible name of the close button. */
  dismissLabel?: string;
  /** Controlled visibility, for use with `dismissible`. */
  open?: boolean;
  /**
   * Announce the callout to screen readers when it appears: `alert` for warnings and
   * errors, `status` otherwise. `true` picks by tone. Off by default: static notes
   * shouldn't interrupt.
   */
  live?: boolean | 'polite' | 'assertive';
  /** Text colour override for the body. */
  textColor?: ColorTokens;
  titleProps?: TextProps;
  descriptionProps?: TextProps;
};

/**
 * Tinted box for a tip, a notice or a single key fact. Cards stack an action
 * under the text; banners keep it at the end of the line; rows pair a label
 * with a value.
 */
export function Callout({
  tone = 'neutral',
  layout = 'card',
  icon,
  iconTile,
  iconColor,
  title,
  description,
  children,
  value,
  valueColor = 'red10',
  action,
  dismissible = false,
  onDismiss,
  dismissLabel = 'Dismiss',
  open,
  live = false,
  textColor,
  titleProps,
  descriptionProps,
  ...rest
}: CalloutProps) {
  const theme = useTheme();
  const t = TONES[tone];
  const [hidden, setHidden] = useState(false);
  const visible = open ?? !hidden;
  const body = description ?? children;

  const politeness =
    live === true ? (tone === 'warning' || tone === 'danger' ? 'assertive' : 'polite') : live || null;
  const role = politeness === 'assertive' ? 'alert' : politeness ? 'status' : undefined;

  // iOS has no live regions: announce once when it shows.
  const spoken = [title, body, value].filter(plain).join('. ');
  useEffect(() => {
    if (!politeness || !visible || Platform.OS !== 'ios' || !spoken) return;
    AccessibilityInfo.announceForAccessibility(spoken);
  }, [politeness, visible, spoken]);

  if (!visible) return null;

  const tile = iconTile ?? (layout === 'card' && title != null);
  const iconNode =
    icon === null
      ? null
      : renderIcon(icon ?? t.icons, tile ? 22 : 18, resolveColor(theme, iconColor ?? t.icon));
  const iconEl = iconNode ? (
    <View
      aria-hidden
      flexShrink={0}
      width={tile ? 40 : undefined}
      height={tile ? 40 : undefined}
      borderRadius={20}
      backgroundColor={tile ? 'color1' : undefined}
      ai="center"
      jc="center"
    >
      {iconNode}
    </View>
  ) : null;

  // Without a title the body carries the tone, as in the paused banner.
  const bodyColor: ColorTokens =
    textColor ?? (title == null && layout === 'banner' ? t.ink : 'color11');

  const titleEl =
    title == null ? null : plain(title) ? (
      <Text
        fontSize={16}
        lineHeight="22px"
        fontWeight="600"
        color="color12"
        {...titleProps}
      >
        {title}
      </Text>
    ) : (
      title
    );
  const bodyEl =
    body == null ? null : plain(body) ? (
      <Text
        fontSize={layout === 'card' && title != null ? 13 : 14}
        lineHeight={layout === 'card' && title != null ? '19px' : '20px'}
        color={bodyColor}
        {...descriptionProps}
      >
        {body}
      </Text>
    ) : (
      body
    );

  const dismiss = () => {
    if (open === undefined) setHidden(true);
    onDismiss?.();
  };
  const closeEl = dismissible ? (
    <View
      role="button"
      aria-label={dismissLabel}
      tabIndex={0}
      onPress={dismiss}
      onKeyDown={(e: any) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        dismiss();
      }}
      width={28}
      height={28}
      flexShrink={0}
      borderRadius={14}
      ai="center"
      jc="center"
      backgroundColor="transparent hover:color4 press:color5"
      opacity={0.8}
      transition="quick"
      cursor="pointer"
      hitSlop={8}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
    >
      <View aria-hidden>
        <X size={16} color={resolveColor(theme, 'color11')} />
      </View>
    </View>
  ) : null;

  const actionEl = renderAction(action, layout);

  const shell = {
    role,
    'aria-live': politeness ?? undefined,
    backgroundColor: t.bg,
    borderRadius: layout === 'banner' ? 12 : 16,
    width: '100%',
    ...rest,
  } as XStackProps;

  if (layout === 'row') {
    const label = body ?? title;
    return (
      <XStack
        ai="center"
        gap={12}
        paddingHorizontal={18}
        paddingVertical={16}
        // Native: read as one line, "label: value".
        {...(Platform.OS === 'web'
          ? null
          : {
              accessible: true,
              accessibilityLabel: plain(label) && plain(value) ? `${label}: ${value}` : undefined,
            })}
        {...shell}
      >
        {iconEl}
        <View flex={1} minWidth={0}>
          {plain(label) ? (
            <Text fontSize={14} lineHeight="20px" color={textColor ?? 'color11'} {...descriptionProps}>
              {label}
            </Text>
          ) : (
            label
          )}
        </View>
        {value == null ? null : plain(value) ? (
          <Text fontSize={15} lineHeight="20px" fontWeight="500" color={valueColor}>
            {value}
          </Text>
        ) : (
          value
        )}
        {closeEl}
      </XStack>
    );
  }

  if (layout === 'banner') {
    return (
      <XStack ai="center" gap={12} paddingLeft={16} paddingRight={12} paddingVertical={10} minHeight={56} {...shell}>
        {iconEl}
        <YStack flex={1} minWidth={0} gap={2}>
          {titleEl}
          {bodyEl}
        </YStack>
        {actionEl}
        {closeEl}
      </XStack>
    );
  }

  return (
    <YStack gap={16} padding={18} {...(shell as any)}>
      <XStack ai="center" gap={12}>
        {iconEl}
        <YStack flex={1} minWidth={0} gap={4}>
          {titleEl}
          {bodyEl}
        </YStack>
        {closeEl ? <View alignSelf="flex-start">{closeEl}</View> : null}
      </XStack>
      {actionEl}
    </YStack>
  );
}

function renderAction(action: CalloutProps['action'], layout: CalloutLayout) {
  if (action == null || action === false) return null;
  if (isValidElement(action) || typeof action !== 'object' || !('label' in (action as object))) {
    return action as ReactNode;
  }
  const { label, ...props } = action as CalloutAction;
  if (layout === 'card') {
    return (
      <Button size="md" height={44} {...props}>
        {label}
      </Button>
    );
  }
  // Compact black pill, like the design's "▷ Resume".
  return (
    <Button
      size="sm"
      fullWidth={false}
      height={36}
      paddingHorizontal={14}
      borderRadius={999}
      alignSelf="center"
      flexShrink={0}
      {...props}
    >
      {label}
    </Button>
  );
}

const plain = (n: unknown): n is string | number => typeof n === 'string' || typeof n === 'number';

function renderIcon(icon: CalloutIcon, size: number, color: string) {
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
