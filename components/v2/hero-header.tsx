import { Image, type ImageProps } from 'expo-image';
import { isValidElement, useId, type ReactElement, type ReactNode } from 'react';
import { Platform, StyleSheet } from 'react-native';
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
  /** Backdrop height in px. Default `300`. */
  backdropHeight?: number;
  /** Fraction of the backdrop (0–1) that fades out at the bottom. `false` turns it off. Default `0.5`. */
  fade?: number | false;
  /** Color the backdrop fades into. Defaults to the page surface (white). */
  fadeColor?: ColorTokens;
  /** Centered artwork above the text, e.g. an illustration (expo-image source or element). */
  illustration?: Art;
  /** Size of an image `illustration`. Default 220 × 150. */
  illustrationSize?: { width: number; height: number };
  /** Describes the backdrop or illustration for screen readers. Decorative when omitted. */
  alt?: string;
  /** Space between the top row (or top edge) and the text. Defaults to 96 with a backdrop, else 24. */
  contentOffset?: number;
  /** Shows a round back button top-left. */
  onBack?: () => void;
  /** Accessible label for the back button. Default "Back". */
  backLabel?: string;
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
  /** Title size in px. Default `36`. */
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
  backdropHeight = 300,
  fade = 0.5,
  fadeColor,
  illustration,
  illustrationSize = { width: 220, height: 150 },
  alt,
  contentOffset,
  onBack,
  backLabel,
  trailing,
  safeArea = false,
  titleFontFamily,
  fontFamily,
  titleSize = 36,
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
  const offset = contentOffset ?? (backdrop != null ? 96 : 24);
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
                    <Stop offset="0.65" stopColor={surface} stopOpacity={0.8} />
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
          paddingTop={8}
          paddingHorizontal={16}
          onBack={onBack}
          backLabel={backLabel}
          trailing={trailing}
          minHeight={hasTopRow ? 40 : 0}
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
            fontWeight="500"
            letterSpacing={1.2}
            textTransform="uppercase"
            color={eyebrowColor}
            textAlign={textAlign}
            marginBottom={12}
          >
            {eyebrow}
          </Text>
        ) : null}
        <Text
          role="heading"
          aria-level={1}
          fontFamily={(titleFontFamily ?? SERIF) as TextProps['fontFamily']}
          fontSize={titleSize}
          lineHeight={`${Math.round(titleSize * 1.2)}px` as TextProps['lineHeight']}
          fontWeight="700"
          letterSpacing={-0.5}
          color="color12"
          textAlign={textAlign}
          {...titleProps}
        >
          {title}
        </Text>
        {subtitle != null ? (
          <Text
            fontFamily={font}
            fontSize={15}
            lineHeight="22px"
            color="color10"
            textAlign={textAlign}
            marginTop={12}
            maxWidth={330}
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
