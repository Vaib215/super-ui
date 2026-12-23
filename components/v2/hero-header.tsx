import { Image, type ImageProps } from 'expo-image';
import { isValidElement, useContext, useId, type ReactElement, type ReactNode } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  Text,
  View,
  YStack,
  useTheme,
  useThemeName,
  type ColorTokens,
  type TextProps,
  type YStackProps,
} from 'tamagui';

import { NavHeader } from '@/components/v2/nav-header';

const SERIF = Platform.select({
  web: 'ui-serif, Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

type Art = ImageProps['source'] | ReactElement;

// Layout from the design (a 393 × 312 arch, a 90px fade, the eyebrow 174px from the top of the art).
const BACKDROP_HEIGHT = 312;
const FADE = 90 / BACKDROP_HEIGHT;
const CONTENT_TOP = 174 / BACKDROP_HEIGHT;
const ROW_PAD = 4;
const ROW_HEIGHT = 38;

export type HeroHeaderProps = Omit<YStackProps, 'children' | 'title'> & {
  /** Large serif heading. Read as the page's heading. */
  title: ReactNode;
  /** Small uppercase line above the title. */
  eyebrow?: ReactNode;
  /** Muted paragraph under the title. */
  subtitle?: ReactNode;
  /** Eyebrow color, e.g. `blue10`. Default `color10`. */
  eyebrowColor?: ColorTokens;
  /** Center (default) or left-align the text. */
  align?: 'center' | 'start';
  /**
   * Full-width artwork behind the top of the header (expo-image source or any
   * element). The text overlaps its lower part, which fades into the page.
   */
  backdrop?: Art;
  /** Backdrop height in px. Default `312`. */
  backdropHeight?: number;
  /**
   * Fraction of the backdrop (0–1) that fades out at the bottom, linearly. `false` turns it off.
   * Default `90 / 312` (the bottom 90px of the default backdrop).
   */
  fade?: number | false;
  /** Color the backdrop fades into. Defaults to the page surface (white). */
  fadeColor?: ColorTokens;
  /** Centered artwork above the text, e.g. an illustration (expo-image source or element). */
  illustration?: Art;
  /** Size of an image `illustration`. Default 220 × 150. */
  illustrationSize?: { width: number; height: number };
  /** Describes the backdrop or illustration for screen readers. Decorative when omitted. */
  alt?: string;
  /**
   * Space between the top row (or top edge) and the text. With a backdrop it defaults to whatever
   * puts the text 174/312 of the way down the art (174px for the default 312px backdrop, under the
   * safe-area inset and the back-button row), whatever the device inset; otherwise 24.
   */
  contentOffset?: number;
  /** Shows a round back button top-left. */
  onBack?: () => void;
  /** Accessible label for the back button. Default "Back". */
  backLabel?: string;
  /**
   * Liquid Glass on the back button (iOS 26+), with the liquid press. Defaults to the
   * `GlassProvider` setting (on). Off on Android, web and with Reduce Transparency.
   */
  glass?: boolean;
  /** Right side of the top row, e.g. `<NavHeader.Action>`. */
  trailing?: ReactNode;
  /** Add the top safe-area inset above the back button row. */
  safeArea?: boolean;
  /** Font for the title. Defaults to a system serif. */
  titleFontFamily?: string;
  /**
   * Font for the eyebrow, subtitle and top-row parts, e.g. "figtree" (a config font key). The title
   * keeps `titleFontFamily`. Defaults to the body font.
   */
  fontFamily?: string;
  /** Title size in px. Line height is 1.16× and tracking −0.02em. Default `38`. */
  titleSize?: number;
  /** Extra props for the title text. */
  titleProps?: TextProps;
  /** Extra content under the subtitle, e.g. chips or a button. */
  children?: ReactNode;
};

/**
 * Page hero: an eyebrow, a large serif title and a muted subtitle, either over
 * full-width artwork that fades into the page or under a centered
 * illustration. An optional back button and trailing action sit on top.
 */
export function HeroHeader({
  title,
  eyebrow,
  subtitle,
  eyebrowColor = 'color10',
  align = 'center',
  backdrop,
  backdropHeight = BACKDROP_HEIGHT,
  fade = FADE,
  fadeColor,
  illustration,
  illustrationSize = { width: 220, height: 150 },
  alt,
  contentOffset,
  onBack,
  backLabel,
  glass,
  trailing,
  safeArea = false,
  titleFontFamily,
  fontFamily,
  titleSize = 38,
  titleProps,
  children,
  ...rest
}: HeroHeaderProps) {
  const theme = useTheme();
  const dark = useThemeName().startsWith('dark');
  const surfaceToken: ColorTokens = fadeColor ?? (dark ? 'color1' : 'white1');
  const surface = resolveColor(theme, surfaceToken);
  const gradientId = `hero-fade-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const center = align === 'center';
  const hasTopRow = onBack != null || trailing != null;
  // Read the context directly so this works without a SafeAreaProvider.
  const insets = useContext(SafeAreaInsetsContext);
  const rowHeight =
    hasTopRow || safeArea
      ? (safeArea ? (insets?.top ?? 0) : 0) + ROW_PAD + (hasTopRow ? ROW_HEIGHT : 0)
      : 0;
  const offset =
    contentOffset ??
    (backdrop != null ? Math.max(24, Math.round(backdropHeight * CONTENT_TOP) - rowHeight) : 24);
  const fadeHeight = fade === false ? 0 : Math.round(backdropHeight * Math.min(1, Math.max(0, fade)));
  const textAlign = center ? 'center' : 'left';
  const font = fontFamily as TextProps['fontFamily'];

  return (
    <YStack width="100%" position="relative" backgroundColor={surfaceToken} {...rest}>
      {backdrop != null ? (
        <View
          position="absolute"
          top={0}
          left={0}
          right={0}
          height={backdropHeight}
          overflow="hidden"
          aria-hidden={alt ? undefined : true}
          role={alt ? 'img' : undefined}
          aria-label={alt}
        >
          {renderArt(backdrop, StyleSheet.absoluteFill, 'cover')}
          {fadeHeight > 0 ? (
            <View position="absolute" left={0} right={0} bottom={0} height={fadeHeight} pointerEvents="none">
              <Svg width="100%" height="100%" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={surface} stopOpacity={0} />
                    <Stop offset="1" stopColor={surface} stopOpacity={1} />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradientId})`} />
              </Svg>
            </View>
          ) : null}
        </View>
      ) : null}

      {hasTopRow || safeArea ? (
        <NavHeader
          safeArea={safeArea}
          paddingTop={ROW_PAD}
          paddingHorizontal={16}
          leading={
            onBack ? (
              <NavHeader.Back size={ROW_HEIGHT} onPress={onBack} aria-label={backLabel ?? 'Back'} glass={glass} />
            ) : undefined
          }
          trailing={trailing}
          minHeight={hasTopRow ? ROW_HEIGHT : 0}
          fontFamily={fontFamily}
        />
      ) : null}

      <YStack
        paddingTop={offset}
        paddingHorizontal={24}
        paddingBottom={24}
        ai={center ? 'center' : 'flex-start'}
      >
        {illustration != null ? (
          <View
            marginBottom={28}
            alignSelf={center ? 'center' : 'flex-start'}
            aria-hidden={alt ? undefined : true}
            role={alt ? 'img' : undefined}
            aria-label={alt}
            {...(isValidElement(illustration) ? null : illustrationSize)}
          >
            {renderArt(illustration, StyleSheet.absoluteFill, 'contain')}
          </View>
        ) : null}
        {eyebrow != null ? (
          <Text
            fontFamily={font}
            fontSize={12}
            lineHeight="16px"
            fontWeight="600"
            letterSpacing={1.2}
            textTransform="uppercase"
            color={eyebrowColor}
            textAlign={textAlign}
            marginBottom={10}
          >
            {eyebrow}
          </Text>
        ) : null}
        <Text
          role="heading"
          aria-level={1}
          fontFamily={(titleFontFamily ?? SERIF) as TextProps['fontFamily']}
          fontSize={titleSize}
          lineHeight={`${Math.round(titleSize * 1.16)}px` as TextProps['lineHeight']}
          fontWeight="600"
          letterSpacing={-Math.round(titleSize * 2) / 100}
          color="color12"
          textAlign={textAlign}
          {...titleProps}
        >
          {title}
        </Text>
        {subtitle != null ? (
          <Text
            fontFamily={font}
            fontSize={14}
            lineHeight="20px"
            color="color11"
            textAlign={textAlign}
            marginTop={10}
            maxWidth={345}
          >
            {subtitle}
          </Text>
        ) : null}
        {children != null ? (
          <YStack marginTop={20} width="100%" ai={center ? 'center' : 'flex-start'}>
            {children}
          </YStack>
        ) : null}
      </YStack>
    </YStack>
  );
}

function renderArt(art: Art, style: object, fit: ImageProps['contentFit']) {
  if (isValidElement(art)) return art;
  return <Image source={art as ImageProps['source']} contentFit={fit} style={style} />;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}
