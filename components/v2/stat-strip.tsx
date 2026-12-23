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

import { RollingNumber } from '@/components/v2/rolling-number';

export type StatStripSize = 'small' | 'medium' | 'large';
export type StatStripAlign = 'center' | 'start';

// `medium` matches the design: about 52-54px tall, three credentials across a phone
// screen without clipping a label. `large` is the "Key figures" card: 12/16 labels,
// 17/24 values, 16/6 padding, radius 20 and 32px dividers (74px tall).
// `padH` is the strip's side padding, `itemPadH` each column's; `divider` is a fixed
// divider height (otherwise it spans the column minus 4px top and bottom).
type SizeSpec = {
  label: number;
  labelLh: number;
  value: number;
  valueLh: number;
  paddingV: number;
  padH: number;
  itemPadH: number;
  radius: number;
  gap: number;
  divider?: number;
};

const SIZES: Record<StatStripSize, SizeSpec> = {
  small: { label: 10, labelLh: 14, value: 12, valueLh: 16, paddingV: 8, padH: 5, itemPadH: 5, radius: 10, gap: 1 },
  medium: { label: 11, labelLh: 15, value: 13, valueLh: 17, paddingV: 10, padH: 6, itemPadH: 6, radius: 12, gap: 2 },
  large: { label: 12, labelLh: 16, value: 17, valueLh: 24, paddingV: 16, padH: 6, itemPadH: 4, radius: 20, gap: 2, divider: 32 },
};

const isWeb = Platform.OS === 'web';

type StatStripContextValue = {
  fit: 'shrink' | 'wrap';
  minScale: number;
  labelColor: ColorTokens;
  valueColor: ColorTokens;
  font: TextProps['fontFamily'];
  labelSize: number;
  labelLineHeight: number;
  valueSize: number;
  valueLineHeight: number;
  gap: number;
  itemPadH: number;
  align: StatStripAlign;
  rolling: boolean;
};

const StatStripContext = createContext<StatStripContextValue>({
  fit: 'shrink',
  minScale: 0.7,
  labelColor: 'color10',
  valueColor: 'color12',
  font: undefined,
  labelSize: SIZES.medium.label,
  labelLineHeight: SIZES.medium.labelLh,
  valueSize: SIZES.medium.value,
  valueLineHeight: SIZES.medium.valueLh,
  gap: SIZES.medium.gap,
  itemPadH: SIZES.medium.itemPadH,
  align: 'center',
  rolling: false,
});

/** Each item's column index, so a `start`-aligned strip can line its first column up with the edge. */
const StatStripIndexContext = createContext(0);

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
  /**
   * Fixed divider height, centred in the row. Defaults to the size's (32 for
   * `large`); otherwise dividers span the columns minus 4px top and bottom.
   */
  dividerHeight?: number;
  labelColor?: ColorTokens;
  valueColor?: ColorTokens;
  /** Label font size in px. Overrides the size's. */
  labelSize?: number;
  /** Label line height in px. Overrides the size's. */
  labelLineHeight?: number;
  /** Value font size in px (the size `fit="shrink"` starts from). Overrides the size's. */
  valueSize?: number;
  /** Value line height in px. Overrides the size's. */
  valueLineHeight?: number;
  /** Space between a label and its value. Overrides the size's. */
  itemGap?: number;
  /**
   * Horizontal padding inside each column. Overrides the size's. For uneven sides
   * pass `paddingLeft` / `paddingRight` to the items.
   */
  itemPaddingHorizontal?: number;
  /**
   * Where each column's label and value sit. `start` left-aligns them, and drops the first
   * column's left padding so it lines up with content above the strip.
   */
  align?: StatStripAlign;
  /**
   * Roll plain (string or number) values like an odometer when they change, e.g. on a period
   * switch: only changed digits move, staggered. A rolling value keeps its full size: it does not
   * shrink to fit (`fit`), so leave it room. Items can override it.
   */
  rolling?: boolean;
  /** Font for the labels and values, e.g. "figtree" (a config font key). Defaults to the body font. */
  fontFamily?: string;
};

function StatStripRoot({
  size = 'medium',
  fit = 'shrink',
  minScale = 0.7,
  dividers = true,
  dividerColor = 'color4',
  dividerHeight,
  labelColor = 'color10',
  valueColor = 'color12',
  labelSize,
  labelLineHeight,
  valueSize,
  valueLineHeight,
  itemGap,
  itemPaddingHorizontal,
  align = 'center',
  rolling = false,
  fontFamily,
  children,
  ...rest
}: StatStripProps) {
  const font = fontFamily as TextProps['fontFamily'];
  const s = SIZES[size];
  const items = Children.toArray(children).filter(isValidElement);
  const divider = dividerHeight ?? s.divider;

  return (
    <StatStripContext.Provider
      value={{
        fit,
        minScale,
        labelColor,
        valueColor,
        font,
        labelSize: labelSize ?? s.label,
        labelLineHeight: labelLineHeight ?? s.labelLh,
        valueSize: valueSize ?? s.value,
        valueLineHeight: valueLineHeight ?? s.valueLh,
        gap: itemGap ?? s.gap,
        itemPadH: itemPaddingHorizontal ?? s.itemPadH,
        align,
        rolling,
      }}
    >
      <XStack
        role="list"
        width="100%"
        backgroundColor="color2"
        borderRadius={s.radius}
        paddingVertical={s.paddingV}
        paddingHorizontal={s.padH}
        {...rest}
      >
        {items.map((item, i) => (
          <Fragment key={item.key ?? i}>
            {dividers && i > 0 && (
              <View
                aria-hidden
                width={1}
                flexShrink={0}
                {...(divider != null
                  ? { height: divider, alignSelf: 'center' as const }
                  : { alignSelf: 'stretch' as const, marginVertical: 4 })}
                backgroundColor={dividerColor}
              />
            )}
            <StatStripIndexContext.Provider value={i}>{item}</StatStripIndexContext.Provider>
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
  /** This column's value color (e.g. green for a gain). Defaults to the strip's `valueColor`. */
  valueColor?: ColorTokens;
  /** This column's label color. Defaults to the strip's `labelColor`. */
  labelColor?: ColorTokens;
  /** Roll this value when it changes. Defaults to the strip's `rolling`. */
  rolling?: boolean;
};

const plain = (n: ReactNode) => typeof n === 'string' || typeof n === 'number';

function StatStripItem({
  label,
  value,
  valueColor: valueColorProp,
  labelColor: labelColorProp,
  rolling: rollingProp,
  ...rest
}: StatStripItemProps) {
  const ctx = useContext(StatStripContext);
  const index = useContext(StatStripIndexContext);
  const { fit, minScale, font, align } = ctx;
  const start = align === 'start';
  const ta = start ? 'left' : 'center';
  const labelColor = labelColorProp ?? ctx.labelColor;
  const valueColor = valueColorProp ?? ctx.valueColor;
  const rolling = rollingProp ?? ctx.rolling;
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
      ai={start ? 'flex-start' : 'center'}
      jc="center"
      gap={ctx.gap}
      paddingHorizontal={ctx.itemPadH}
      {...(start && index === 0 ? { paddingLeft: 0 } : null)}
      {...rest}
    >
      {isValidElement(label) ? (
        label
      ) : (
        <Text
          fontFamily={font}
          fontSize={ctx.labelSize}
          lineHeight={`${ctx.labelLineHeight}px`}
          color={labelColor}
          ta={ta}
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
      ) : rolling && plain(value) ? (
        // Shown as written (a number isn't regrouped), where the item's alignment puts it.
        <RollingNumber
          value={String(value)}
          fontSize={ctx.valueSize}
          lineHeight={ctx.valueLineHeight}
          fontWeight="600"
          fontFamily={font as string | undefined}
          color={valueColor}
        />
      ) : fit === 'shrink' ? (
        <FitText
          fontSize={ctx.valueSize}
          lineHeight={ctx.valueLineHeight}
          minScale={minScale}
          color={valueColor}
          font={font}
          align={align}
        >
          {value}
        </FitText>
      ) : (
        <Text
          fontFamily={font}
          fontSize={ctx.valueSize}
          lineHeight={`${ctx.valueLineHeight}px`}
          fontWeight="600"
          color={valueColor}
          ta={ta}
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
  lineHeight,
  minScale,
  color,
  font,
  align,
  children,
}: {
  fontSize: number;
  lineHeight: number;
  minScale: number;
  color: ColorTokens;
  font: TextProps['fontFamily'];
  align: StatStripAlign;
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
      lineHeight={`${lineHeight}px`}
      fontWeight="600"
      color={color}
      ta={align === 'start' ? 'left' : 'center'}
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
      ai={align === 'start' ? 'flex-start' : 'center'}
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
