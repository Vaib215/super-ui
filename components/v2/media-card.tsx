import { Image, type ImageSource } from 'expo-image';
import { isValidElement, type ComponentType, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useReducedMotion } from 'react-native-reanimated';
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
import { GlassSurface, LiquidView, useGlass, useLiquidPress, type LiquidPress } from '@/components/v2/glass';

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
  /** Thumbnail size in px. Defaults to 104 × 64, as in the design. */
  thumbnailWidth?: number;
  thumbnailHeight?: number;
  /** Thumbnail corner radius in px. Default `12`. */
  thumbnailRadius?: number;
  /** Which side the thumbnail sits on. */
  thumbnailPosition?: 'left' | 'right';
  /**
   * Centred over the thumbnail. Defaults to a solid play button; pass another icon
   * to put it in the same circle, any element to replace it, or `null` to hide it.
   */
  overlayIcon?: MediaCardIcon | null;
  /** Fill of the overlay circle, e.g. a brand blue. Default `blue10`. */
  overlayColor?: ColorTokens;
  /** Opacity of the overlay circle's fill (the icon stays solid). Default `0.6`. */
  overlayOpacity?: number;
  /** Diameter of the overlay circle in px. Default `32`. */
  overlaySize?: number;
  /** Small dark badge in the thumbnail corner, e.g. "2:14". */
  duration?: string;
  /** Font for the title, e.g. a loaded Fraunces SemiBold face. Defaults to a system serif. */
  titleFontFamily?: string;
  /**
   * Font for the subtitle and the duration badge, e.g. "figtree" (a config font key). Defaults to
   * the body font.
   */
  fontFamily?: string;
  titleProps?: TextProps;
  subtitleProps?: TextProps;
  disabled?: boolean;
  /**
   * Liquid Glass (iOS 26+, clear style) under the default play circle, which keeps its tinted fill.
   * When the card is pressable, pressing it gives the circle the liquid press: it swells, leans
   * after the finger while held and springs back on release. Defaults to the `GlassProvider`
   * setting (on). Off on Android, web and with Reduce Transparency.
   */
  glass?: boolean;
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
  thumbnailWidth = 104,
  thumbnailHeight = 64,
  thumbnailRadius = 12,
  thumbnailPosition = 'right',
  overlayIcon,
  overlayColor = 'blue10',
  overlayOpacity = 0.6,
  overlaySize = 32,
  duration,
  titleFontFamily = SERIF,
  fontFamily,
  titleProps,
  subtitleProps,
  disabled = false,
  glass,
  onPress,
  'aria-label': ariaLabel,
  ...rest
}: MediaCardProps) {
  const theme = useTheme();
  const glassOn = useGlass(glass);
  const reducedMotion = useReducedMotion();
  const pressable = !!onPress && !disabled;
  // The card takes the press; its play circle (the default one) shows the liquid response.
  const liquid = useLiquidPress(glassOn && pressable && overlayIcon !== null && !isValidElement(overlayIcon));
  const font = fontFamily as TextProps['fontFamily'];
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
      borderRadius={thumbnailRadius}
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
      <Overlay
        icon={overlayIcon}
        fill={resolveColor(theme, overlayColor)}
        opacity={overlayOpacity}
        size={overlaySize}
        glass={glassOn}
        liquid={liquid}
      />
      {duration ? (
        <View
          position="absolute"
          right={4}
          bottom={4}
          paddingHorizontal={4}
          borderRadius={4}
          backgroundColor="rgba(0,0,0,0.65)"
        >
          <Text fontFamily={font} fontSize={10} lineHeight="14px" fontWeight="600" color="white">
            {duration}
          </Text>
        </View>
      ) : null}
    </View>
  );

  const card = (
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
      gap={14}
      paddingVertical={12}
      paddingLeft={thumbnailPosition === 'left' ? 12 : 18}
      paddingRight={thumbnailPosition === 'left' ? 18 : 12}
      borderRadius={20}
      backgroundColor={(pressable ? 'color2 hover:color3 press:color3' : 'color2') as ColorTokens}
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
      <YStack flex={1} minWidth={0} gap={2}>
        {plain(title) ? (
          <Text
            fontFamily={titleFontFamily as any}
            fontSize={19}
            lineHeight="26px"
            fontWeight="600"
            letterSpacing={-0.19}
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
            fontFamily={font}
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
  // Glass only: never on the web, where a gesture detector would change the card's touch-action.
  return glassOn ? <GestureDetector gesture={liquid.gesture}>{card}</GestureDetector> : card;
}

function Overlay({
  icon,
  fill,
  opacity,
  size,
  glass,
  liquid,
}: {
  icon: MediaCardIcon | null | undefined;
  fill: string;
  opacity: number;
  size: number;
  glass: boolean;
  liquid: LiquidPress;
}) {
  if (icon === null) return null;
  if (isValidElement(icon)) return icon;
  const body = (
    <>
      {/* Glass under the fill: the fill's opacity shows the glass through, as it showed the image. */}
      <GlassSurface enabled={glass} radius={size / 2} variant="clear" colorScheme="dark" />
      {/* The fill sits on its own layer so its opacity doesn't fade the icon. */}
      <View
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        borderRadius={size / 2}
        opacity={opacity}
        style={{ backgroundColor: fill }}
      />
      {glass ? (
        // The liquid press highlight: a faint white fill that comes up with the press.
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: size / 2 }, liquid.glowStyle]}
        >
          <View flex={1} borderRadius={size / 2} backgroundColor="white" opacity={0.14} />
        </Animated.View>
      ) : null}
      {icon == null ? (
        // Solid triangle on a 32 grid, as in the design: nudged right so it looks centred.
        <Svg width={size} height={size} viewBox="0 0 32 32" style={{ position: 'absolute', top: 0, left: 0 }}>
          <Path d="M13.2 11.66v8.68a.85.85 0 0 0 1.3.72l6.6-4.34a.85.85 0 0 0 0-1.44l-6.6-4.34a.85.85 0 0 0-1.3.72Z" fill="#fff" />
        </Svg>
      ) : (
        renderIcon(icon, Math.round(size * 0.4), '#fff')
      )}
    </>
  );
  return glass ? (
    <LiquidView width={size} height={size} ai="center" jc="center" style={liquid.style} onLayout={liquid.onLayout}>
      {body}
    </LiquidView>
  ) : (
    <View width={size} height={size} ai="center" jc="center">
      {body}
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
