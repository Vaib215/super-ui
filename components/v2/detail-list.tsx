import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  memo,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import {
  Text,
  View,
  XStack,
  YStack,
  type ColorTokens,
  type TextProps,
  type XStackProps,
  type YStackProps,
} from 'tamagui';

export type DetailListVariant = 'card' | 'outline' | 'plain';
export type DetailListLayout = 'inline' | 'stacked';
export type DetailListDensity = 'regular' | 'compact';
export type DetailListTone = 'success' | 'info' | 'warning';

const isWeb = Platform.OS === 'web';

// Measured from the design (393pt frame): regular rows are 52pt with a 14/20 pair (a 3-row
// summary card is 156pt; each hairline overlaps the row above), compact receipt rows 32pt at
// 13/18 in a 92pt 2-row card, stacked rows 62pt with a 12pt label over a 15pt value.
// Labels track at 0.01em.
const DENSITY = {
  regular: { padY: 16, label: 14, labelLh: '20px', labelLs: 0.14, value: 14, valueLh: '20px', caption: 12, captionLh: '16px', containerPadY: 0 },
  compact: { padY: 7, label: 13, labelLh: '18px', labelLs: 0.13, value: 13, valueLh: '18px', caption: 12, captionLh: '16px', containerPadY: 14 },
} as const;

const STACKED = { padY: 10, label: 12, labelLh: '16px', value: 15, valueLh: '22px', containerPadY: 10 };

const VARIANTS: Record<
  DetailListVariant,
  {
    bg: ColorTokens | undefined;
    border: ColorTokens | undefined;
    padX: number;
    rowPadX: number;
    radius: number;
    label: ColorTokens;
    labelSize?: number;
    valueSize?: number;
  }
> = {
  // The design's grey card.
  card: { bg: 'color2', border: undefined, padX: 16, rowPadX: 0, radius: 12, label: 'color11' },
  // White card with a hairline border; rows carry their own padding so a highlighted row
  // sits inset like a tile.
  outline: { bg: 'color1', border: 'color4', padX: 14, rowPadX: 12, radius: 16, label: 'color12', labelSize: 15, valueSize: 15 },
  plain: { bg: undefined, border: undefined, padX: 0, rowPadX: 0, radius: 0, label: 'color11' },
};

const TONES: Record<DetailListTone, { bg: ColorTokens; fg: ColorTokens }> = {
  success: { bg: 'green3', fg: 'green11' },
  info: { bg: 'blue3', fg: 'blue11' },
  warning: { bg: 'yellow3', fg: 'yellow11' },
};

/** Horizontal room a highlighted row takes for its own padding. */
const HIGHLIGHT_PAD_X = 12;

type DetailListContextValue = {
  variant: DetailListVariant;
  layout: DetailListLayout;
  density: DetailListDensity;
  labelColor: ColorTokens;
  valueColor: ColorTokens;
  font: TextProps['fontFamily'];
};

const DetailListContext = createContext<DetailListContextValue>({
  variant: 'card',
  layout: 'inline',
  density: 'regular',
  labelColor: 'color11',
  valueColor: 'color12',
  font: undefined,
});

// ── Root ─────────────────────────────────────────────────────────

export type DetailListProps = Omit<YStackProps, 'children'> & {
  /** `card` is a grey rounded card, `outline` a white card with a hairline border, `plain` no surface. */
  variant?: DetailListVariant;
  /** `inline` puts label and value on one line; `stacked` puts a small label above the value. */
  layout?: DetailListLayout;
  /** `compact` is the smaller receipt style: 13pt text and tighter rows. */
  density?: DetailListDensity;
  /** Hairlines between rows. Defaults to on for regular inline lists, off otherwise. */
  dividers?: boolean;
  dividerColor?: ColorTokens;
  /** Label color. Defaults to muted grey, or the primary text color in `outline`. */
  labelColor?: ColorTokens;
  valueColor?: ColorTokens;
  /**
   * Font for every label, caption, value and action, e.g. "figtree" (a config font key). An item's
   * `labelProps` / `valueProps` font wins. Defaults to the body font.
   */
  fontFamily?: string;
  /** `DetailList.Item`s. Keep them as direct children so dividers land between them. */
  children: ReactNode;
};

function DetailListRoot({
  variant = 'card',
  layout = 'inline',
  density = 'regular',
  dividers,
  dividerColor = 'color4',
  labelColor,
  valueColor = 'color12',
  fontFamily,
  children,
  ...rest
}: DetailListProps) {
  const v = VARIANTS[variant];
  const showDividers = dividers ?? (layout === 'inline' && density === 'regular');
  const ctx = useMemo<DetailListContextValue>(
    () => ({
      variant,
      layout,
      density,
      labelColor: labelColor ?? v.label,
      valueColor,
      font: fontFamily as TextProps['fontFamily'],
    }),
    [variant, layout, density, labelColor, v.label, valueColor, fontFamily]
  );
  const items = Children.toArray(children).filter(isValidElement);
  const containerPadY = layout === 'stacked' ? STACKED.containerPadY : DENSITY[density].containerPadY;
  const highlighted = (i: number) => !!(items[i]?.props as DetailListItemProps | undefined)?.highlight;

  return (
    <DetailListContext.Provider value={ctx}>
      <YStack
        role="list"
        width="100%"
        backgroundColor={v.bg}
        borderWidth={v.border ? 1 : 0}
        borderColor={v.border}
        borderRadius={v.radius}
        paddingHorizontal={v.padX}
        // Outline cards pad all round so a highlighted first row sits inset like the design.
        paddingVertical={variant === 'outline' ? v.padX : containerPadY}
        {...rest}
      >
        {items.map((item, i) => (
          <Fragment key={item.key ?? i}>
            {/* No hairline against a tinted row: the tint already separates it. */}
            {showDividers && i > 0 && !highlighted(i) && !highlighted(i - 1) && (
              // Overlaps the next row's top padding by its own 1px, as in the design.
              <View
                aria-hidden
                height={1}
                marginBottom={-1}
                marginHorizontal={v.rowPadX}
                backgroundColor={dividerColor}
              />
            )}
            {item}
          </Fragment>
        ))}
      </YStack>
    </DetailListContext.Provider>
  );
}

// ── Item ─────────────────────────────────────────────────────────

export type DetailListItemProps = Omit<XStackProps, 'children'> & {
  /** What the value is, e.g. "Amount". */
  label: ReactNode;
  /** The value. Strings render as text; pass a node (a Chip, an icon row) for anything else. */
  value?: ReactNode;
  /** Small second line under the label, e.g. "Zero brokerage on every trade". */
  caption?: ReactNode;
  /** Something at the far right, e.g. `<DetailList.Action onPress={edit}>Edit</DetailList.Action>`. */
  action?: ReactNode;
  /** Tints the row as a tile and colors its caption and value. Highlighted values render larger. */
  highlight?: DetailListTone;
  /** Override the list's layout for this row. */
  layout?: DetailListLayout;
  /** Props for the label text. */
  labelProps?: TextProps;
  /** Props for the value text (ignored when `value` is a node). */
  valueProps?: TextProps;
};

const isText = (n: ReactNode) => typeof n === 'string' || typeof n === 'number';

function DetailListItemImpl({
  label,
  value,
  caption,
  action,
  highlight,
  layout: layoutProp,
  labelProps,
  valueProps,
  ...rest
}: DetailListItemProps) {
  const { variant, layout: listLayout, density, labelColor, valueColor, font } = useContext(DetailListContext);
  const layout = layoutProp ?? listLayout;
  const v = VARIANTS[variant];
  const d = DENSITY[density];
  const tone = highlight ? TONES[highlight] : null;
  const stacked = layout === 'stacked';

  // Read as one element, "Amount: ₹1,00,000". A row with its own action stays ungrouped
  // so the action remains reachable on native.
  const nativeA11y =
    isWeb || action != null
      ? null
      : {
          accessible: true,
          accessibilityLabel:
            isText(label) && (value == null || isText(value)) && (caption == null || isText(caption))
              ? [label, caption, value].filter((x) => x != null).join(', ')
              : undefined,
        };

  const labelSize = stacked ? STACKED.label : tone ? 15 : (v.labelSize ?? d.label);
  const labelNode = (
    <Text
      fontFamily={font}
      fontSize={labelSize}
      lineHeight={stacked ? STACKED.labelLh : tone || labelSize >= 15 ? '21px' : d.labelLh}
      fontWeight={tone ? '600' : '400'}
      letterSpacing={stacked || tone || v.labelSize ? undefined : d.labelLs}
      color={stacked ? 'color10' : tone ? 'color12' : labelColor}
      {...labelProps}
    >
      {label}
    </Text>
  );

  const captionNode =
    caption == null ? null : isText(caption) ? (
      <Text
        fontFamily={font}
        fontSize={tone ? 13 : d.caption}
        lineHeight={tone ? '18px' : d.captionLh}
        color={tone ? tone.fg : 'color10'}
      >
        {caption}
      </Text>
    ) : (
      caption
    );

  const valueNode =
    value == null ? null : isText(value) ? (
      <Text
        fontFamily={font}
        fontSize={stacked ? STACKED.value : tone ? 22 : density === 'regular' && v.valueSize ? v.valueSize : d.value}
        lineHeight={stacked ? STACKED.valueLh : tone ? '28px' : d.valueLh}
        fontWeight={tone ? '600' : !stacked && variant !== 'outline' ? '500' : '400'}
        color={tone ? tone.fg : valueColor}
        textAlign={stacked ? 'left' : 'right'}
        {...valueProps}
      >
        {value}
      </Text>
    ) : (
      value
    );

  const padX = tone ? HIGHLIGHT_PAD_X : v.rowPadX;

  return (
    <XStack
      role="listitem"
      {...nativeA11y}
      ai="center"
      gap={12}
      paddingVertical={tone ? 14 : stacked ? STACKED.padY : d.padY}
      paddingHorizontal={padX}
      // Bleed into the card padding so text stays aligned with the other rows.
      marginHorizontal={tone ? v.rowPadX - HIGHLIGHT_PAD_X : 0}
      borderRadius={tone ? 10 : 0}
      backgroundColor={tone?.bg}
      {...rest}
    >
      {stacked ? (
        <YStack flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} gap={4}>
          {labelNode}
          {captionNode}
          {valueNode}
        </YStack>
      ) : (
        <>
          {/* Label side wraps first so the value keeps its line. */}
          <YStack flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} gap={2}>
            {labelNode}
            {captionNode}
          </YStack>
          {valueNode != null && (
            <View flexShrink={0} maxWidth="60%" ai="flex-end">
              {valueNode}
            </View>
          )}
        </>
      )}
      {action != null && <View flexShrink={0}>{action}</View>}
    </XStack>
  );
}

const DetailListItem = memo(DetailListItemImpl);

// ── Action ───────────────────────────────────────────────────────

export type DetailListActionProps = Omit<TextProps, 'children'> & {
  onPress?: () => void;
  /** Accessible name when the visible text is ambiguous, e.g. "Edit marital status". */
  'aria-label'?: string;
  children: ReactNode;
};

/** Small accent text button for a row, e.g. "Edit". */
function DetailListAction({ onPress, children, ...rest }: DetailListActionProps) {
  const { font } = useContext(DetailListContext);
  return (
    <Text
      role="button"
      fontFamily={font}
      tabIndex={0}
      onPress={onPress}
      onKeyDown={(e: any) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onPress?.();
      }}
      fontSize={13}
      lineHeight="18px"
      fontWeight="500"
      color="blue10"
      opacity="press:0.6"
      cursor="pointer"
      userSelect="none"
      paddingVertical={6}
      paddingHorizontal={4}
      marginHorizontal={-4}
      borderRadius={4}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      hitSlop={8}
      {...rest}
    >
      {children}
    </Text>
  );
}

export const DetailList = Object.assign(DetailListRoot, {
  Item: DetailListItem,
  Action: DetailListAction,
});
