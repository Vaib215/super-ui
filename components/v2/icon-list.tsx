import { Check } from '@tamagui/lucide-icons-2';
import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  memo,
  useContext,
  useMemo,
  type ComponentType,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  type ColorTokens,
  type TextProps,
  type XStackProps,
  type YStackProps,
} from 'tamagui';

export type IconListMarker = 'icon' | 'number' | 'check' | 'bullet';
export type IconListIconStyle = 'plain' | 'circled';
export type IconListDensity = 'regular' | 'compact';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type IconListIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

const isWeb = Platform.OS === 'web';

// From the design: 15pt body on a 22pt line, 18pt icons with the text 40pt in,
// numbers in a 23pt column, 40pt grey circles beside a title and description.
const DENSITY = {
  regular: { text: 15, lh: 22, desc: 13, descLh: '18px', gap: 18, circledGap: 16, dividedPadY: 14 },
  compact: { text: 13, lh: 19, desc: 12, descLh: '16px', gap: 12, circledGap: 12, dividedPadY: 10 },
} as const;

const DEFAULT_MARKER_COLOR: Record<IconListMarker, ColorTokens> = {
  icon: 'color12',
  number: 'blue10',
  check: 'green10',
  bullet: 'color10',
};

type IconListContextValue = {
  marker: IconListMarker;
  iconStyle: IconListIconStyle;
  density: IconListDensity;
  markerColor: ColorTokens;
  start: number;
  dividers: boolean;
};

const IconListContext = createContext<IconListContextValue>({
  marker: 'icon',
  iconStyle: 'plain',
  density: 'regular',
  markerColor: 'color12',
  start: 1,
  dividers: false,
});

/** Position of the item in its list, set by the root. */
const IndexContext = createContext(0);

// ── Root ─────────────────────────────────────────────────────────

export type IconListProps = Omit<YStackProps, 'children'> & {
  /** What sits before each item: its own icon, a number, a check mark or a dot. */
  marker?: IconListMarker;
  /** `circled` puts icons in a 40pt grey circle, centred on the text. */
  iconStyle?: IconListIconStyle;
  /** Color of icons, numbers, checks and dots. */
  markerColor?: ColorTokens;
  /** Small uppercase label above the list, e.g. "You agree that". */
  heading?: ReactNode;
  /** Hairlines between items, inset to the text. */
  dividers?: boolean;
  dividerColor?: ColorTokens;
  /** `compact` uses 13pt text and tighter spacing. */
  density?: IconListDensity;
  /** Space between items. Defaults by density. Ignored with dividers: rows pad around the hairline instead. */
  itemGap?: number;
  /** First number for `marker="number"`. */
  start?: number;
  /** `IconList.Item`s. Keep them as direct children so numbering and dividers line up. */
  children: ReactNode;
};

function IconListRoot({
  marker = 'icon',
  iconStyle = 'plain',
  markerColor,
  heading,
  dividers = false,
  dividerColor = 'color4',
  density = 'regular',
  itemGap,
  start = 1,
  children,
  ...rest
}: IconListProps) {
  const d = DENSITY[density];
  const ctx = useMemo<IconListContextValue>(
    () => ({ marker, iconStyle, density, markerColor: markerColor ?? DEFAULT_MARKER_COLOR[marker], start, dividers }),
    [marker, iconStyle, density, markerColor, start, dividers]
  );
  const items = Children.toArray(children).filter(isValidElement);
  const circled = marker === 'icon' && iconStyle === 'circled';
  const inset = circled ? 54 : marker === 'number' ? 23 : 40;

  return (
    <IconListContext.Provider value={ctx}>
      <YStack width="100%" gap={14} {...rest}>
        {heading != null &&
          (isText(heading) ? (
            <Text
              role="heading"
              fontSize={12}
              lineHeight="16px"
              letterSpacing={0.6}
              textTransform="uppercase"
              color="color10"
            >
              {heading}
            </Text>
          ) : (
            heading
          ))}
        <YStack role="list" gap={dividers ? 0 : (itemGap ?? (circled ? d.circledGap : d.gap))}>
          {items.map((item, i) => (
            <Fragment key={item.key ?? i}>
              {dividers && i > 0 && (
                <View aria-hidden height={1} marginLeft={inset} backgroundColor={dividerColor} />
              )}
              <IndexContext.Provider value={i}>{item}</IndexContext.Provider>
            </Fragment>
          ))}
        </YStack>
      </YStack>
    </IconListContext.Provider>
  );
}

// ── Item ─────────────────────────────────────────────────────────

export type IconListItemProps = Omit<XStackProps, 'children' | 'title'> & {
  /** Icon for `marker="icon"`: a lucide component or any element. */
  icon?: IconListIcon;
  /** Bold first line. Pair with `description`, or pass plain text as children instead. */
  title?: ReactNode;
  /** Muted line under the title. */
  description?: ReactNode;
  /** Body text when there is no title. Wraps freely. */
  children?: ReactNode;
  /** Override this item's marker color. */
  markerColor?: ColorTokens;
  /** Props for the body or title text. */
  textProps?: TextProps;
};

const isText = (n: ReactNode) => typeof n === 'string' || typeof n === 'number';

function IconListItemImpl({
  icon,
  title,
  description,
  children,
  markerColor: markerColorProp,
  textProps,
  ...rest
}: IconListItemProps) {
  const ctx = useContext(IconListContext);
  const index = useContext(IndexContext);
  const theme = useTheme();
  const d = DENSITY[ctx.density];
  const color = markerColorProp ?? ctx.markerColor;
  const circled = ctx.marker === 'icon' && ctx.iconStyle === 'circled';
  const hasTitle = title != null;

  let marker: ReactNode = null;
  if (ctx.marker === 'number') {
    // Read aloud as part of the item, so ordered lists keep their order.
    marker = (
      <Text width={23} flexShrink={0} fontSize={13} lineHeight={`${d.lh}px`} fontWeight="500" color={color}>
        {ctx.start + index}
      </Text>
    );
  } else if (ctx.marker === 'bullet') {
    marker = (
      <View aria-hidden width={20} height={d.lh} flexShrink={0} jc="center">
        <View width={5} height={5} borderRadius={3} marginLeft={6} backgroundColor={color} />
      </View>
    );
  } else {
    const size = ctx.density === 'compact' ? 16 : 18;
    const glyph =
      ctx.marker === 'check' ? (
        <Check size={size} color={resolveColor(theme, color)} strokeWidth={2} />
      ) : (
        renderIcon(icon, size, resolveColor(theme, color))
      );
    marker = circled ? (
      <View
        aria-hidden
        width={40}
        height={40}
        borderRadius={20}
        backgroundColor="color3"
        ai="center"
        jc="center"
        flexShrink={0}
      >
        {glyph}
      </View>
    ) : (
      // Centred on the first line of text.
      <View aria-hidden width={40} height={d.lh} flexShrink={0} jc="center">
        {glyph}
      </View>
    );
  }

  const body = hasTitle ? (
    <YStack flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} gap={2}>
      <Text fontSize={d.text} lineHeight={`${d.lh - 1}px`} fontWeight="500" color="color12" {...textProps}>
        {title}
      </Text>
      {description != null &&
        (isText(description) ? (
          <Text fontSize={d.desc} lineHeight={d.descLh} color="color10">
            {description}
          </Text>
        ) : (
          description
        ))}
    </YStack>
  ) : (
    <View flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0}>
      {isText(children) || Array.isArray(children) ? (
        <Text fontSize={d.text} lineHeight={`${d.lh}px`} color="color12" {...textProps}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );

  return (
    <XStack
      role="listitem"
      // Native reads the marker number and text as one element.
      {...(isWeb ? null : { accessible: true })}
      ai={circled ? 'center' : 'flex-start'}
      gap={circled ? 14 : 0}
      paddingVertical={ctx.dividers ? d.dividedPadY : 0}
      {...rest}
    >
      {marker}
      {body}
    </XStack>
  );
}

const IconListItem = memo(IconListItemImpl);

function renderIcon(icon: IconListIcon | undefined, size: number, color: string) {
  if (icon == null || icon === false) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && '$$typeof' in (icon as object))) {
    const Icon = icon as ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
    return <Icon size={size} color={color} strokeWidth={1.5} />;
  }
  return icon as ReactNode;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

export const IconList = Object.assign(IconListRoot, {
  Item: IconListItem,
});
