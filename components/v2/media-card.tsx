import { Image, type ImageSource } from 'expo-image';
import { isValidElement, type ComponentType, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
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

const SERIF = Platform.select({
  web: 'ui-serif, Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type MediaCardIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

export type MediaCardProps = Omit<XStackProps, 'children' | 'title'> & {
  /** Serif heading, e.g. "watch the intro video". */
  title: ReactNode;
  /** Muted line under the title. */
  subtitle?: ReactNode;
  /** Thumbnail: an expo-image source, or any element (SVG, gradient, video still...). */
  thumbnail?: ImageSource | string | number | ReactNode;
  /** Thumbnail size in px. Defaults to 84 × 52, as in the design. */
  thumbnailWidth?: number;
  thumbnailHeight?: number;
  /** Which side the thumbnail sits on. */
  thumbnailPosition?: 'left' | 'right';
  /**
   * Centred over the thumbnail. Defaults to a solid play button; pass another icon
   * to put it in the same circle, any element to replace it, or `null` to hide it.
   */
  overlayIcon?: MediaCardIcon | null;
  /** Fill of the overlay circle. */
  overlayColor?: ColorTokens;
  /** Small dark badge in the thumbnail corner, e.g. "2:14". */
  duration?: string;
  /** Font for the title. Defaults to a system serif. */
  titleFontFamily?: string;
  titleProps?: TextProps;
  subtitleProps?: TextProps;
  disabled?: boolean;
  /**
   * Accessible name. Defaults to the title and subtitle (plus the duration) when they
   * are strings.
   */
  'aria-label'?: string;
};

/**
 * Pressable card with a title on one side and a thumbnail with a play button on
 * the other, for a video, a guide or any media to open.
 */
export function MediaCard({
  title,
  subtitle,
  thumbnail,
  thumbnailWidth = 84,
  thumbnailHeight = 52,
  thumbnailPosition = 'right',
  overlayIcon,
  overlayColor = 'blue10',
  duration,
  titleFontFamily = SERIF,
  titleProps,
  subtitleProps,
  disabled = false,
  onPress,
  'aria-label': ariaLabel,
  ...rest
}: MediaCardProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const pressable = !!onPress && !disabled;
  const label =
    ariaLabel ??
    ([title, subtitle, duration].every((p) => p == null || plain(p))
      ? [title, subtitle, duration].filter((p) => p != null).join(', ')
      : undefined);

  const thumb = (
    <View
      aria-hidden
      width={thumbnailWidth}
      height={thumbnailHeight}
      flexShrink={0}
      borderRadius={8}
      overflow="hidden"
      backgroundColor="color6"
      ai="center"
      jc="center"
    >
      {thumbnail == null || thumbnail === false ? null : isValidElement(thumbnail) ? (
        <View position="absolute" top={0} left={0} right={0} bottom={0}>
          {thumbnail}
        </View>
      ) : (
        <Image
          source={thumbnail as ImageSource}
          contentFit="cover"
          transition={150}
          accessible={false}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        />
      )}
      <Overlay icon={overlayIcon} fill={resolveColor(theme, overlayColor)} />
      {duration ? (
        <View
          position="absolute"
          right={4}
          bottom={4}
          paddingHorizontal={4}
          borderRadius={4}
          backgroundColor="rgba(0,0,0,0.65)"
        >
          <Text fontSize={10} lineHeight="14px" fontWeight="600" color="white">
            {duration}
          </Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <XStack
      role={onPress ? 'button' : undefined}
      aria-label={onPress ? label : undefined}
      aria-disabled={onPress ? disabled : undefined}
      tabIndex={onPress ? (pressable ? 0 : -1) : undefined}
      onPress={pressable ? onPress : undefined}
      onKeyDown={
        pressable
          ? (e: any) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              onPress?.(e);
            }
          : undefined
      }
      width="100%"
      ai="center"
      gap={16}
      paddingVertical={9}
      paddingLeft={thumbnailPosition === 'left' ? 9 : 16}
      paddingRight={thumbnailPosition === 'left' ? 16 : 9}
      borderRadius={16}
      backgroundColor={(pressable ? 'color3 hover:color4 press:color4' : 'color3') as ColorTokens}
      scale={pressable && !reducedMotion ? 'press:0.985' : undefined}
      opacity={disabled ? 0.5 : 1}
      transition={reducedMotion ? undefined : 'quick'}
      cursor={pressable ? 'pointer' : disabled && onPress ? 'not-allowed' : undefined}
      userSelect={onPress ? 'none' : undefined}
      outlineStyle={pressable ? 'focus-visible:solid' : undefined}
      outlineWidth={pressable ? 'focus-visible:2px' : undefined}
      outlineColor={pressable ? 'focus-visible:blue8' : undefined}
      outlineOffset={2}
      {...rest}
    >
      {thumbnailPosition === 'left' ? thumb : null}
      <YStack flex={1} minWidth={0} gap={3}>
        {plain(title) ? (
          <Text
            fontFamily={titleFontFamily as any}
            fontSize={18}
            lineHeight="24px"
            fontWeight="700"
            color="color12"
            numberOfLines={2}
            {...titleProps}
          >
            {title}
          </Text>
        ) : (
          title
        )}
        {subtitle == null ? null : plain(subtitle) ? (
          <Text
            fontSize={13}
            lineHeight="18px"
            color="color11"
            numberOfLines={2}
            {...subtitleProps}
          >
            {subtitle}
          </Text>
        ) : (
          subtitle
        )}
      </YStack>
      {thumbnailPosition === 'right' ? thumb : null}
    </XStack>
  );
}

function Overlay({ icon, fill }: { icon: MediaCardIcon | null | undefined; fill: string }) {
  if (icon === null) return null;
  if (isValidElement(icon)) return icon;
  const size = 24;
  return (
    <View width={size} height={size} borderRadius={size / 2} ai="center" jc="center" style={{ backgroundColor: fill }}>
      {icon == null ? (
        // Solid triangle, nudged right so it looks centred.
        <Svg width={10} height={10} viewBox="0 0 10 10" style={{ marginLeft: 2 }}>
          <Path d="M1.5 0.9v8.2a.6.6 0 0 0 .92.5l6.4-4.1a.6.6 0 0 0 0-1L2.42.4a.6.6 0 0 0-.92.5Z" fill="#fff" />
        </Svg>
      ) : (
        renderIcon(icon, 13, '#fff')
      )}
    </View>
  );
}

const plain = (n: unknown): n is string | number => typeof n === 'string' || typeof n === 'number';

function renderIcon(icon: MediaCardIcon, size: number, color: string) {
  if (icon == null || icon === false) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && '$$typeof' in (icon as object))) {
    const Icon = icon as ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
    return <Icon size={size} color={color} strokeWidth={2} />;
  }
  return icon as ReactNode;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}
