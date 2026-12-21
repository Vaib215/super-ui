import { Children, createContext, Fragment, isValidElement, useContext, useState, type ReactNode } from 'react';
import { Platform, type LayoutChangeEvent } from 'react-native';
import {
  Text,
  View,
  XStack,
  YStack,
  type ColorTokens,
  type FontSizeTokens,
  type TextProps,
  type XStackProps,
  type YStackProps,
} from 'tamagui';

export type StatStripSize = 'small' | 'medium' | 'large';

// `medium` matches the design: about 52-54px tall, three credentials across a phone
// screen without clipping a label.
const SIZES = {
  small: { label: 10, value: 12, paddingV: 8, paddingH: 10, radius: 10, gap: 1 },
  medium: { label: 11, value: 13, paddingV: 10, paddingH: 12, radius: 12, gap: 2 },
  large: { label: 13, value: 16, paddingV: 14, paddingH: 14, radius: 16, gap: 3 },
} as const;

const isWeb = Platform.OS === 'web';

type StatStripContextValue = {
  size: StatStripSize;
  fit: 'shrink' | 'wrap';
  minScale: number;
  labelColor: ColorTokens;
  valueColor: ColorTokens;
  font: TextProps['fontFamily'];
};

const StatStripContext = createContext<StatStripContextValue>({
  size: 'medium',
  fit: 'shrink',
  minScale: 0.7,
  labelColor: 'color10',
  valueColor: 'color12',
  font: undefined,
});

// ── Root ─────────────────────────────────────────────────────────

export type StatStripProps = XStackProps & {
  size?: StatStripSize;
  /**
   * What values do when a column runs out of room. `shrink` scales the font down
   * (to `minScale`) to stay on one line; `wrap` lets them break onto more lines.
   * Labels are never clipped: they wrap if a column is narrower than the label.
   */
  fit?: 'shrink' | 'wrap';
  /** Smallest font scale `fit="shrink"` may use. */
  minScale?: number;
  /** Show thin dividers between columns. */
  dividers?: boolean;
  dividerColor?: ColorTokens;
  labelColor?: ColorTokens;
  valueColor?: ColorTokens;
  /** Font for the labels and values, e.g. "figtree" (a config font key). Defaults to the body font. */
  fontFamily?: string;
};

function StatStripRoot({
  size = 'medium',
  fit = 'shrink',
  minScale = 0.7,
  dividers = true,
  dividerColor = 'color4',
  labelColor = 'color10',
  valueColor = 'color12',
  fontFamily,
  children,
  ...rest
}: StatStripProps) {
  const font = fontFamily as TextProps['fontFamily'];
  const s = SIZES[size];
  const items = Children.toArray(children).filter(isValidElement);

  return (
    <StatStripContext.Provider value={{ size, fit, minScale, labelColor, valueColor, font }}>
      <XStack
        role="list"
        width="100%"
        backgroundColor="color2"
        borderRadius={s.radius}
        paddingVertical={s.paddingV}
        paddingHorizontal={s.paddingH / 2}
        {...rest}
      >
        {items.map((item, i) => (
          <Fragment key={item.key ?? i}>
            {dividers && i > 0 && (
              <View
                aria-hidden
                width={1}
                flexShrink={0}
                alignSelf="stretch"
                marginVertical={4}
                backgroundColor={dividerColor}
              />
            )}
            {item}
          </Fragment>
        ))}
      </XStack>
    </StatStripContext.Provider>
  );
}

// ── Item ─────────────────────────────────────────────────────────

export type StatStripItemProps = Omit<YStackProps, 'children'> & {
  /** Small muted line on top. */
  label: ReactNode;
  /** Bold value underneath. */
  value: ReactNode;
};

const plain = (n: ReactNode) => typeof n === 'string' || typeof n === 'number';

function StatStripItem({ label, value, ...rest }: StatStripItemProps) {
  const { size, fit, minScale, labelColor, valueColor, font } = useContext(StatStripContext);
  const s = SIZES[size];
  // Read as one element, "Member ID: 7539". Native groups the item; the web gets a
  // visually hidden colon so the label and value run together.
  const nativeA11y = isWeb
    ? null
    : {
        accessible: true,
        accessibilityLabel: plain(label) && plain(value) ? `${label}: ${value}` : undefined,
      };

  return (
    <YStack
      role="listitem"
      {...nativeA11y}
      flexGrow={1}
      flexShrink={1}
      flexBasis="auto"
      minWidth={0}
      ai="center"
      jc="center"
      gap={s.gap}
      paddingHorizontal={s.paddingH / 2}
      {...rest}
    >
      {isValidElement(label) ? (
        label
      ) : (
        <Text
          fontFamily={font}
          fontSize={s.label}
          lineHeight={`${Math.round(s.label * 1.35)}px`}
          color={labelColor}
          ta="center"
        >
          {label}
          {isWeb ? (
            <Text position="absolute" width={1} height={1} overflow="hidden" opacity={0}>
              {': '}
            </Text>
          ) : null}
        </Text>
      )}
      {isValidElement(value) ? (
        value
      ) : fit === 'shrink' ? (
        <FitText fontSize={s.value} minScale={minScale} color={valueColor} font={font}>
          {value}
        </FitText>
      ) : (
        <Text
          fontFamily={font}
          fontSize={s.value}
          lineHeight={`${Math.round(s.value * 1.3)}px`}
          fontWeight="600"
          color={valueColor}
          ta="center"
          wordWrap="break-word"
        >
          {value}
        </Text>
      )}
    </YStack>
  );
}

/** One line of text that scales down to fit its column instead of clipping. */
function FitText({
  fontSize,
  minScale,
  color,
  font,
  children,
}: {
  fontSize: number;
  minScale: number;
  color: ColorTokens;
  font: TextProps['fontFamily'];
  children: ReactNode;
}) {
  const [available, setAvailable] = useState(0);
  const [natural, setNatural] = useState(0);
  const web = isWeb;
  const scale =
    // 4% headroom: text scaled to the exact width still rounds over it and ellipsizes.
    web && available > 0 && natural > available * 0.96
      ? Math.max(minScale, (available * 0.96) / natural)
      : 1;
  const size = (fontSize * scale) as FontSizeTokens | number;

  const text = (
    <Text
      fontFamily={font}
      fontSize={size}
      lineHeight={`${Math.round(fontSize * 1.3)}px`}
      fontWeight="600"
      color={color}
      ta="center"
      numberOfLines={1}
      // Native shrinks on its own; the web measures below.
      adjustsFontSizeToFit
      minimumFontScale={minScale}
    >
      {children}
    </Text>
  );

  if (!web) return text;

  return (
    <View
      // Size to the unscaled text, so the column's width never depends on the scale.
      width={natural ? Math.ceil(natural) : undefined}
      maxWidth="100%"
      ai="center"
      overflow="hidden"
      onLayout={(e) => setAvailable(e.nativeEvent.layout.width)}
    >
      {text}
      {/* Unconstrained copy, to learn the width the value wants. */}
      <View position="absolute" top={0} left={0} opacity={0} pointerEvents="none" aria-hidden>
        <Text
          fontFamily={font}
          fontSize={fontSize}
          fontWeight="600"
          whiteSpace="nowrap"
          // An absolute box is capped at its parent's width; max-content measures the full value.
          width={'max-content' as any}
          onLayout={(e: LayoutChangeEvent) => setNatural(e.nativeEvent.layout.width)}
        >
          {children}
        </Text>
      </View>
    </View>
  );
}

export const StatStrip = Object.assign(StatStripRoot, {
  Item: StatStripItem,
});
