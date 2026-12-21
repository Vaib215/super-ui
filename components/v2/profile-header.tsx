import { Check, Settings2 } from '@tamagui/lucide-icons-2';
import { Image, type ImageSource } from 'expo-image';
import { isValidElement, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  type ColorTokens,
  type TextProps,
  type ViewProps,
  type XStackProps,
} from 'tamagui';

export type ProfileHeaderSize = 'sm' | 'md' | 'lg';
export type ProfileHeaderLayout = 'row' | 'centered';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type ProfileHeaderIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

/** An `expo-image` source (URI, `require()`, or `{ uri }`) or any element (SVG, gradient...). */
export type ProfileAvatarSource = ImageSource | string | number | ReactNode;

// `md` matches the design: 56px avatar, 20px name, 14px subtitle in a row; 72px avatar centred.
const SIZES: Record<
  ProfileHeaderSize,
  {
    avatar: number;
    centered: number;
    name: number;
    centeredName: number;
    subtitle: number;
    subIcon: number;
    action: number;
    actionIcon: number;
    gap: number;
  }
> = {
  sm: { avatar: 44, centered: 56, name: 17, centeredName: 16, subtitle: 13, subIcon: 14, action: 38, actionIcon: 18, gap: 12 },
  md: { avatar: 56, centered: 72, name: 20, centeredName: 18, subtitle: 14, subIcon: 16, action: 44, actionIcon: 20, gap: 14 },
  lg: { avatar: 72, centered: 96, name: 24, centeredName: 22, subtitle: 15, subIcon: 17, action: 48, actionIcon: 22, gap: 16 },
};

// Initials fallback colours, picked from the name so the same person always gets the same one.
const PALETTE: { bg: ColorTokens; fg: ColorTokens }[] = [
  { bg: 'blue4', fg: 'blue11' },
  { bg: 'green4', fg: 'green11' },
  { bg: 'orange4', fg: 'orange11' },
  { bg: 'purple4', fg: 'purple11' },
  { bg: 'pink4', fg: 'pink11' },
  { bg: 'teal4', fg: 'teal11' },
  { bg: 'yellow4', fg: 'yellow11' },
  { bg: 'red4', fg: 'red11' },
];

/** First letter of the first and last word, e.g. "Asha Mehta" → "AM". */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = Array.from(words[0])[0] ?? '';
  const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? '') : '';
  return (first + last).toUpperCase();
}

function colorFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(h) % PALETTE.length];
}

// ── Avatar ───────────────────────────────────────────────────────

export type ProfileAvatarProps = Omit<ViewProps, 'children'> & {
  /** Used for the initials fallback, its colour and the accessible name. */
  name: string;
  /** Photo (expo-image source) or any element. Falls back to initials when missing or broken. */
  source?: ProfileAvatarSource;
  /** Diameter in px. */
  size?: number;
  /** Overrides the computed initials. */
  initials?: string;
  /** Overrides the fallback fill. */
  fallbackColor?: ColorTokens;
  /** Overrides the initials colour. */
  fallbackTextColor?: ColorTokens;
  /** Solid badge with a check at the bottom-right. `true` uses the accent blue, or pass a colour. */
  verified?: boolean | ColorTokens;
  /** Read with the avatar when `verified`. */
  verifiedLabel?: string;
  /** Ring colour around the badge, usually the surface behind the avatar. */
  badgeRingColor?: ColorTokens;
};

/** Round avatar with an initials fallback and an optional verified badge. */
function ProfileAvatar({
  name,
  source,
  size = 56,
  initials,
  fallbackColor,
  fallbackTextColor,
  verified = false,
  verifiedLabel = 'verified',
  badgeRingColor = 'color1',
  onPress,
  ...rest
}: ProfileAvatarProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState<unknown>(null);
  const tint = useMemo(() => colorFor(name), [name]);
  const node = isValidElement(source) ? source : null;
  const image = !node && source != null && source !== false && failed !== source ? source : null;
  const badge = Math.max(14, Math.round(size * 0.32));
  const ring = Math.max(1.5, Math.round(size / 28));
  const badgeColor = verified === true ? 'blue10' : (verified as ColorTokens);

  return (
    <View
      role="img"
      aria-label={verified ? `${name}, ${verifiedLabel}` : name}
      width={size}
      height={size}
      flexShrink={0}
      onPress={onPress}
      {...rest}
    >
      <View
        width={size}
        height={size}
        borderRadius={size / 2}
        overflow="hidden"
        backgroundColor={fallbackColor ?? tint.bg}
        ai="center"
        jc="center"
      >
        {node ?? (
          <Text
            aria-hidden
            fontSize={Math.round(size * 0.38)}
            lineHeight={`${Math.round(size * 0.5)}px`}
            fontWeight="600"
            color={fallbackTextColor ?? tint.fg}
            userSelect="none"
          >
            {initials ?? getInitials(name)}
          </Text>
        )}
        {image != null ? (
          <Image
            source={image as ImageSource}
            contentFit="cover"
            transition={150}
            accessible={false}
            onError={() => setFailed(source)}
            style={{ position: 'absolute', top: 0, left: 0, width: size, height: size }}
          />
        ) : null}
      </View>
      {verified ? (
        <View
          aria-hidden
          position="absolute"
          right={-ring}
          bottom={-ring}
          width={badge + ring * 2}
          height={badge + ring * 2}
          borderRadius={badge}
          backgroundColor={badgeRingColor}
          ai="center"
          jc="center"
        >
          <View
            width={badge}
            height={badge}
            borderRadius={badge / 2}
            backgroundColor={badgeColor}
            ai="center"
            jc="center"
          >
            <Check
              size={Math.round(badge * 0.6)}
              color={resolveColor(theme, 'white')}
              strokeWidth={2.5}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

// ── Action ───────────────────────────────────────────────────────

export type ProfileHeaderActionProps = Omit<ViewProps, 'children'> & {
  /** Accessible name. Required: the button only shows an icon. */
  'aria-label': string;
  icon?: ProfileHeaderIcon;
  /** Diameter in px. */
  size?: number;
  iconColor?: ColorTokens;
  disabled?: boolean;
};

/** Round, hairline-bordered icon button, e.g. the settings button at the end of the row. */
function ProfileHeaderAction({
  icon = Settings2,
  size = 44,
  iconColor = 'color12',
  disabled = false,
  onPress,
  ...rest
}: ProfileHeaderActionProps) {
  const theme = useTheme();
  const glyph = renderIcon(icon, Math.round(size * 0.45), resolveColor(theme, iconColor));
  return (
    <View
      role="button"
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onPress={disabled ? undefined : onPress}
      onKeyDown={(e: any) => {
        if (disabled || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        onPress?.(e);
      }}
      width={size}
      height={size}
      flexShrink={0}
      borderRadius={size / 2}
      borderWidth={1}
      borderColor="color5"
      backgroundColor={disabled ? 'color1' : 'color1 hover:color2 press:color3'}
      ai="center"
      jc="center"
      opacity={disabled ? 0.5 : 1}
      // Colour-only feedback, so there's no motion to reduce.
      transition="quick"
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={2}
      hitSlop={4}
      {...rest}
    >
      <View aria-hidden>{glyph}</View>
    </View>
  );
}

// ── Root ─────────────────────────────────────────────────────────

export type ProfileHeaderProps = Omit<XStackProps, 'children'> & {
  /** Person's name. Rendered as a heading. */
  name: string;
  /** Muted line under the name, e.g. "Email verified". A string or any node. */
  subtitle?: ReactNode;
  /** Small icon before a string subtitle. */
  subtitleIcon?: ProfileHeaderIcon;
  /** Avatar photo (expo-image source) or any element. Falls back to coloured initials. */
  avatar?: ProfileAvatarSource;
  /** Overrides the computed initials. */
  initials?: string;
  /** Verified badge on the avatar. `true` uses the accent blue, or pass a colour. */
  verified?: boolean | ColorTokens;
  /** Read with the avatar when `verified`. */
  verifiedLabel?: string;
  /** `row`: avatar, text and an action across. `centered`: avatar over the name, for profile pages. */
  layout?: ProfileHeaderLayout;
  size?: ProfileHeaderSize;
  /** Makes the avatar a button, e.g. to change the photo. */
  onAvatarPress?: () => void;
  /**
   * Label for `onAvatarPress`. In `centered` it also shows as a link under the name
   * ("Edit photo"); pass `null` to hide the link and keep the avatar pressable.
   */
  avatarActionLabel?: string | null;
  /** Trailing icon button (row layout). Needs `actionLabel`. */
  onActionPress?: () => void;
  /** Icon for the trailing button. */
  actionIcon?: ProfileHeaderIcon;
  /** Accessible name of the trailing button. */
  actionLabel?: string;
  /** Anything else to put at the end of the row. Replaces the icon button. */
  trailing?: ReactNode;
  /** Props for the name text. */
  nameProps?: TextProps;
  /** Props for a string subtitle. */
  subtitleProps?: TextProps;
};

/**
 * Avatar, name and a short status line. `row` puts an action at the end
 * (settings, filters); `centered` stacks everything for a profile page with an
 * "Edit photo" link.
 */
function ProfileHeaderRoot({
  name,
  subtitle,
  subtitleIcon,
  avatar,
  initials,
  verified = false,
  verifiedLabel = 'verified',
  layout = 'row',
  size = 'md',
  onAvatarPress,
  avatarActionLabel,
  onActionPress,
  actionIcon,
  actionLabel = 'Settings',
  trailing,
  nameProps,
  subtitleProps,
  ...rest
}: ProfileHeaderProps) {
  const theme = useTheme();
  const s = SIZES[size];
  const centered = layout === 'centered';
  const avatarLabel = avatarActionLabel ?? 'Edit photo';
  // Centred with a visible link: the link is the control, the avatar is a mouse/touch shortcut.
  const showLink = centered && !!onAvatarPress && avatarActionLabel !== null;
  const avatarIsButton = !!onAvatarPress && !showLink;

  const subIcon = subtitleIcon
    ? renderIcon(subtitleIcon, s.subIcon, resolveColor(theme, 'color10'))
    : null;
  const sub =
    subtitle == null ? null : typeof subtitle === 'string' || typeof subtitle === 'number' ? (
      <XStack ai="center" gap={6} jc={centered ? 'center' : undefined}>
        {subIcon ? <View aria-hidden>{subIcon}</View> : null}
        <Text
          fontSize={s.subtitle}
          lineHeight={`${Math.round(s.subtitle * 1.4)}px`}
          color="color10"
          numberOfLines={1}
          {...subtitleProps}
        >
          {subtitle}
        </Text>
      </XStack>
    ) : (
      subtitle
    );

  const avatarSize = centered ? s.centered : s.avatar;
  const avatarEl = (
    <ProfileAvatar
      name={name}
      source={avatar}
      size={avatarSize}
      initials={initials}
      verified={verified}
      verifiedLabel={verifiedLabel}
      onPress={onAvatarPress}
      {...(avatarIsButton
        ? {
            role: 'button' as const,
            'aria-label': avatarLabel,
            tabIndex: 0,
            onKeyDown: (e: any) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              onAvatarPress?.();
            },
            cursor: 'pointer',
            borderRadius: avatarSize / 2,
            opacity: 'press:0.8' as any,
            outlineStyle: 'focus-visible:solid' as any,
            outlineWidth: 'focus-visible:2px' as any,
            outlineColor: 'focus-visible:blue8' as any,
            outlineOffset: 2,
          }
        : onAvatarPress
          ? // The link below is the accessible control.
            { 'aria-hidden': true, cursor: 'pointer' as const }
          : null)}
    />
  );

  const nameEl = (
    <Text
      role="heading"
      fontSize={centered ? s.centeredName : s.name}
      lineHeight={`${Math.round((centered ? s.centeredName : s.name) * 1.3)}px`}
      fontWeight="600"
      color="color12"
      numberOfLines={1}
      ta={centered ? 'center' : undefined}
      {...nameProps}
    >
      {name}
    </Text>
  );

  if (centered) {
    return (
      <YStack ai="center" gap={12} {...(rest as any)}>
        {avatarEl}
        <YStack ai="center" gap={2} maxWidth="100%">
          {nameEl}
          {sub}
          {showLink ? (
            <View
              role="link"
              tabIndex={0}
              onPress={onAvatarPress}
              onKeyDown={(e: any) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                onAvatarPress?.();
              }}
              marginTop={2}
              borderRadius={2}
              cursor="pointer"
              opacity="hover:0.8 press:0.55"
              transition="quick"
              outlineStyle="focus-visible:solid"
              outlineWidth="focus-visible:2px"
              outlineColor="focus-visible:blue8"
              outlineOffset={2}
            >
              <Text fontSize={s.subtitle} fontWeight="500" color="blue10" userSelect="none">
                {avatarLabel}
              </Text>
            </View>
          ) : null}
        </YStack>
      </YStack>
    );
  }

  return (
    <XStack ai="center" gap={s.gap} width="100%" {...rest}>
      {avatarEl}
      <YStack flex={1} minWidth={0} gap={2}>
        {nameEl}
        {sub}
      </YStack>
      {trailing ??
        (onActionPress ? (
          <ProfileHeaderAction
            aria-label={actionLabel}
            icon={actionIcon}
            size={s.action}
            onPress={onActionPress}
          />
        ) : null)}
    </XStack>
  );
}

function renderIcon(icon: ProfileHeaderIcon, size: number, color: string) {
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

export const ProfileHeader = Object.assign(ProfileHeaderRoot, {
  Avatar: ProfileAvatar,
  Action: ProfileHeaderAction,
});
