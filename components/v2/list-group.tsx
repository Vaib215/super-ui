import { Check, ChevronRight } from '@tamagui/lucide-icons-2';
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
  type ViewProps,
  type XStackProps,
  type YStackProps,
} from 'tamagui';

import { Button } from '@/components/v2/button';

export type ListGroupVariant = 'inset' | 'outline' | 'plain';
export type ListGroupDivider = 'solid' | 'dashed' | 'none';
export type ListGroupTone = 'default' | 'positive' | 'negative' | 'accent' | 'muted';
export type ListGroupTitleStyle = 'label' | 'caps' | 'display';
export type ListGroupLeadingStyle = 'plain' | 'circle' | 'outline';
export type ListGroupEmphasis = 'regular' | 'strong';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type ListGroupIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

const isWeb = Platform.OS === 'web';

const SERIF = Platform.select({
  web: 'ui-serif, Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

const TONE_COLOR: Record<ListGroupTone, ColorTokens> = {
  default: 'color12',
  positive: 'green10',
  negative: 'red10',
  accent: 'blue10',
  muted: 'color10',
};

// Inset and outline cards pad their rows; plain rows run edge to edge like a settings screen.
const VARIANTS: Record<
  ListGroupVariant,
  { bg: ColorTokens | undefined; border: ColorTokens | undefined; radius: number; padX: number; padY: number }
> = {
  inset: { bg: 'color3', border: undefined, radius: 16, padX: 20, padY: 6 },
  outline: { bg: 'color1', border: 'color4', radius: 16, padX: 20, padY: 0 },
  plain: { bg: undefined, border: undefined, radius: 0, padX: 0, padY: 0 },
};

type ListGroupContextValue = {
  variant: ListGroupVariant;
  emphasis: ListGroupEmphasis;
  font: TextProps['fontFamily'];
};

const ListGroupContext = createContext<ListGroupContextValue>({
  variant: 'plain',
  emphasis: 'regular',
  font: undefined,
});

// ── Root ─────────────────────────────────────────────────────────

export type ListGroupProps = Omit<YStackProps, 'children' | 'title'> & {
  /** `inset` is a grey rounded card, `outline` a white card with a hairline border, `plain` bare rows. */
  variant?: ListGroupVariant;
  /** Header text above the group. */
  title?: ReactNode;
  /** `label` small grey text, `caps` small uppercase, `display` a large serif heading. */
  titleStyle?: ListGroupTitleStyle;
  /** Font for `titleStyle="display"`. Defaults to a system serif. */
  titleFontFamily?: string;
  /**
   * Font for every other text: item titles, subtitles, values and action labels, the header
   * (unless `titleStyle="display"`), the footer, notes and markers, e.g. "figtree" (a config
   * font key). An item's `titleProps` / `subtitleProps` font wins. Defaults to the body font.
   */
  fontFamily?: string;
  /** Header text at the right, e.g. a total ("+₹3,300") or a link ("1 earned"). */
  headerTrailing?: ReactNode;
  /** Color of a string `headerTrailing`. Defaults to accent when it is pressable. */
  headerTrailingTone?: ListGroupTone;
  /** Makes `headerTrailing` a link. */
  onHeaderTrailingPress?: () => void;
  /** Line between rows. */
  divider?: ListGroupDivider;
  dividerColor?: ColorTokens;
  /** `strong` gives rows a 16pt semibold title, as in a ledger. */
  emphasis?: ListGroupEmphasis;
  /** Muted caption at the end of the group, inside the card. */
  footer?: ReactNode;
  /** Accessible name for the list. Defaults to nothing; the header is read before it. */
  'aria-label'?: string;
  /** `ListGroup.Item`s. Keep them as direct children so dividers land between them. */
  children: ReactNode;
};

function ListGroupRoot({
  variant = 'plain',
  title,
  titleStyle = 'label',
  titleFontFamily = SERIF,
  headerTrailing,
  headerTrailingTone,
  onHeaderTrailingPress,
  divider,
  dividerColor,
  emphasis = 'regular',
  footer,
  fontFamily,
  'aria-label': ariaLabel,
  children,
  ...rest
}: ListGroupProps) {
  const font = fontFamily as TextProps['fontFamily'];
  const v = VARIANTS[variant];
  const dividerStyle = divider ?? (variant === 'outline' ? 'solid' : 'none');
  const ctx = useMemo(() => ({ variant, emphasis, font }), [variant, emphasis, font]);
  const items = Children.toArray(children).filter(isValidElement);
  const lineColor = dividerColor ?? (dividerStyle === 'dashed' ? 'color7' : 'color4');

  const header =
    title != null || headerTrailing != null ? (
      <XStack ai="flex-end" jc="space-between" gap={12} marginBottom={titleStyle === 'display' ? 8 : 6}>
        {title != null && (
          <Text
            role="heading"
            flexShrink={1}
            {...TITLE_STYLES[titleStyle]}
            fontFamily={titleStyle === 'display' ? titleFontFamily : font}
          >
            {title}
          </Text>
        )}
        {headerTrailing != null &&
          (typeof headerTrailing === 'string' || typeof headerTrailing === 'number' ? (
            <HeaderTrailing
              tone={headerTrailingTone ?? (onHeaderTrailingPress ? 'accent' : 'muted')}
              onPress={onHeaderTrailingPress}
              display={titleStyle === 'display'}
              font={font}
            >
              {headerTrailing}
            </HeaderTrailing>
          ) : (
            headerTrailing
          ))}
      </XStack>
    ) : null;

  return (
    <ListGroupContext.Provider value={ctx}>
      <YStack width="100%" {...rest}>
        {header}
        <YStack
          role="list"
          aria-label={ariaLabel}
          backgroundColor={v.bg}
          borderWidth={v.border ? 1 : 0}
          borderColor={v.border}
          borderRadius={v.radius}
          paddingVertical={v.padY}
          // Rounded hover fills and focus rings stay inside the card.
          overflow={v.radius ? 'hidden' : undefined}
        >
          {items.map((item, i) => (
            <Fragment key={item.key ?? i}>
              {dividerStyle !== 'none' && i > 0 && (
                <Divider dashed={dividerStyle === 'dashed'} color={lineColor} inset={v.padX} />
              )}
              {item}
            </Fragment>
          ))}
          {footer != null &&
            (typeof footer === 'string' ? (
              <Text
                fontFamily={font}
                fontSize={13}
                lineHeight="18px"
                color="color10"
                paddingHorizontal={v.padX}
                paddingTop={10}
                paddingBottom={v.padY ? 14 : 10}
              >
                {footer}
              </Text>
            ) : (
              footer
            ))}
        </YStack>
      </YStack>
    </ListGroupContext.Provider>
  );
}

const TITLE_STYLES: Record<ListGroupTitleStyle, TextProps> = {
  label: { fontSize: 12, lineHeight: '16px', color: 'color10' },
  caps: { fontSize: 13, lineHeight: '18px', color: 'color11', letterSpacing: 0.8, textTransform: 'uppercase' },
  display: { fontSize: 20, lineHeight: '26px', fontWeight: '600', color: 'color12' },
};

function HeaderTrailing({
  tone,
  onPress,
  display,
  font,
  children,
}: {
  tone: ListGroupTone;
  onPress?: () => void;
  display: boolean;
  font: TextProps['fontFamily'];
  children: ReactNode;
}) {
  const pressable = !!onPress;
  return (
    <Text
      role={pressable ? 'link' : undefined}
      tabIndex={pressable ? 0 : undefined}
      onPress={onPress}
      onKeyDown={
        pressable
          ? (e: any) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              onPress?.();
            }
          : undefined
      }
      flexShrink={0}
      fontFamily={font}
      fontSize={13}
      lineHeight="18px"
      fontWeight={tone === 'positive' || tone === 'negative' ? '500' : '400'}
      color={TONE_COLOR[tone]}
      marginBottom={display ? 3 : 0}
      cursor={pressable ? 'pointer' : undefined}
      opacity={pressable ? 'press:0.6' : undefined}
      borderRadius={4}
      outlineStyle={pressable ? 'focus-visible:solid' : undefined}
      outlineWidth={pressable ? 'focus-visible:2px' : undefined}
      outlineColor={pressable ? 'focus-visible:blue8' : undefined}
      outlineOffset={2}
    >
      {children}
    </Text>
  );
}

function Divider({ dashed, color, inset }: { dashed: boolean; color: ColorTokens; inset: number }) {
  if (!dashed) return <View aria-hidden height={1} marginHorizontal={inset} backgroundColor={color} />;
  // iOS only dashes a full border, so draw a dashed box and clip all but its top edge.
  return (
    <View aria-hidden height={1} marginHorizontal={inset} overflow="hidden">
      <View height={4} borderWidth={1} borderStyle="dashed" borderColor={color} />
    </View>
  );
}

// ── Item ─────────────────────────────────────────────────────────

/** How far a plain row's hover and pressed fill extends past its content, and its corner radius. */
const PLAIN_BLEED = 12;
/** A caller that sets any of these places the row's sides itself, so the fill isn't extended. */
const SIDE_PROPS = [
  'padding', 'paddingHorizontal', 'paddingLeft', 'paddingRight', 'paddingStart', 'paddingEnd', 'p', 'px', 'pl', 'pr',
  'margin', 'marginHorizontal', 'marginLeft', 'marginRight', 'marginStart', 'marginEnd', 'm', 'mx', 'ml', 'mr',
];

export type ListGroupItemProps = Omit<XStackProps, 'children' | 'title' | 'role'> & {
  /** Leading icon (lucide component), avatar, or a `ListGroup.Marker`. */
  leading?: ListGroupIcon;
  /** `plain` bare icon, `circle` icon in a grey circle, `outline` icon in a white bordered circle. */
  leadingStyle?: ListGroupLeadingStyle;
  /** Text, or an element rendered as given (e.g. an XStack with a Text and a Chip). */
  title: ReactNode;
  /** Muted line under the title. Strings and `ListGroup.Note` runs render as one line of text. */
  subtitle?: ReactNode;
  /** Text at the right, e.g. "Connected", "₹1,165", "+₹1,620". Any node works too. */
  value?: ReactNode;
  /** Color of a string `value`. */
  valueTone?: ListGroupTone;
  /** A trailing node, e.g. a Chip. Rendered after `value`. */
  trailing?: ReactNode;
  /** Label for a small trailing button, e.g. "Add money". Pair with `onAction`. */
  actionLabel?: string;
  onAction?: () => void;
  /** Show a chevron. Defaults to on for pressable rows without a trailing button. */
  chevron?: boolean;
  /** Makes the whole row pressable. Avoid combining with a trailing button. */
  onPress?: () => void;
  /** `button` (default) or `link` for rows that navigate. */
  role?: 'button' | 'link';
  disabled?: boolean;
  /** Props for a text title, e.g. its color or size. */
  titleProps?: TextProps;
  /** Props for a text subtitle, e.g. its color or size. */
  subtitleProps?: TextProps;
};

function ListGroupItemImpl({
  leading,
  leadingStyle = 'plain',
  title,
  subtitle,
  value,
  valueTone = 'default',
  trailing,
  actionLabel,
  onAction,
  chevron,
  onPress,
  role = 'button',
  disabled = false,
  titleProps,
  subtitleProps,
  ...rest
}: ListGroupItemProps) {
  const { variant, emphasis, font } = useContext(ListGroupContext);
  const theme = useTheme();
  const v = VARIANTS[variant];
  const strong = emphasis === 'strong';
  const interactive = !!onPress;
  const pressable = interactive && !disabled;
  const hasAction = actionLabel != null;
  const showChevron = chevron ?? (interactive && !hasAction);
  const hasSubtitle = subtitle != null;
  // Plain rows have no side padding, so their fill reaches out past the icon and chevron.
  const bleed =
    variant === 'plain' && pressable && SIDE_PROPS.every((p) => (rest as Record<string, unknown>)[p] == null)
      ? PLAIN_BLEED
      : 0;

  let lead: ReactNode = null;
  if (leading != null) {
    const icon = renderIcon(leading, leadingStyle === 'plain' ? 20 : 18, resolveColor(theme, 'color12'));
    lead =
      leadingStyle === 'plain' ? (
        <View aria-hidden={!isValidElement(leading) || undefined} flexShrink={0} minWidth={20} ai="center">
          {icon}
        </View>
      ) : (
        <View
          aria-hidden
          width={40}
          height={40}
          borderRadius={20}
          flexShrink={0}
          ai="center"
          jc="center"
          backgroundColor={leadingStyle === 'circle' ? 'color3' : 'color1'}
          borderWidth={leadingStyle === 'outline' ? 1 : 0}
          borderColor="color4"
        >
          {icon}
        </View>
      );
  }

  const valueNode =
    value == null ? null : typeof value === 'string' || typeof value === 'number' ? (
      <Text
        flexShrink={0}
        fontFamily={font}
        fontSize={strong ? 16 : valueTone === 'muted' ? 13 : 15}
        lineHeight={strong ? '22px' : '20px'}
        fontWeight={valueTone === 'muted' ? '400' : strong || valueTone === 'accent' ? '500' : '400'}
        color={TONE_COLOR[valueTone]}
        numberOfLines={1}
      >
        {value}
      </Text>
    ) : (
      value
    );

  const titleStr = typeof title === 'string' ? title : undefined;

  const row = (
    <XStack
      role={interactive ? role : 'listitem'}
      aria-disabled={interactive ? disabled : undefined}
      tabIndex={interactive ? (pressable ? 0 : -1) : undefined}
      // Native: one element per row, read as its title, subtitle and value.
      {...(isWeb || hasAction ? null : { accessible: true })}
      onPress={pressable ? onPress : undefined}
      onKeyDown={
        pressable
          ? (e: any) => {
              if (e.key !== 'Enter' && !(role === 'button' && e.key === ' ')) return;
              e.preventDefault();
              onPress?.();
            }
          : undefined
      }
      ai="center"
      gap={leadingStyle === 'plain' ? 16 : 14}
      minHeight={48}
      paddingHorizontal={v.padX + bleed}
      marginHorizontal={bleed ? -bleed : undefined}
      borderRadius={bleed || undefined}
      paddingVertical={hasAction ? 18 : strong ? 18 : hasSubtitle ? 12 : 14}
      backgroundColor={
        pressable
          ? ((variant === 'inset' ? 'transparent hover:color4 press:color4' : 'transparent hover:color2 press:color3') as ColorTokens)
          : undefined
      }
      opacity={disabled ? 0.5 : 1}
      cursor={pressable ? 'pointer' : interactive ? 'not-allowed' : undefined}
      userSelect={interactive ? 'none' : undefined}
      outlineStyle={pressable ? 'focus-visible:solid' : undefined}
      outlineWidth={pressable ? 'focus-visible:2px' : undefined}
      outlineColor={pressable ? 'focus-visible:blue8' : undefined}
      // Drawn inside the row so the card's rounded clip doesn't cut it.
      outlineOffset={-2}
      {...rest}
    >
      {lead}
      <YStack flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} gap={strong ? 4 : 2}>
        {isTextLike(title) ? (
          <Text
            fontFamily={font}
            fontSize={strong ? 16 : 15}
            lineHeight={strong ? '22px' : '21px'}
            fontWeight={strong ? '600' : '400'}
            color="color12"
            {...titleProps}
          >
            {title}
          </Text>
        ) : (
          // Not inside a Text: iOS would clip a chip to the line.
          title
        )}
        {hasSubtitle &&
          (isTextLike(subtitle) ? (
            <Text fontFamily={font} fontSize={13} lineHeight="18px" color="color10" {...subtitleProps}>
              {subtitle}
            </Text>
          ) : (
            subtitle
          ))}
      </YStack>
      {valueNode}
      {trailing}
      {hasAction && (
        <Button
          size="sm"
          fullWidth={false}
          height={34}
          paddingHorizontal={14}
          textProps={{ fontFamily: font, fontSize: 13, fontWeight: '500' }}
          aria-label={titleStr ? `${actionLabel}: ${titleStr}` : undefined}
          onPress={onAction}
          disabled={disabled}
          flexShrink={0}
        >
          {actionLabel}
        </Button>
      )}
      {showChevron && (
        <View aria-hidden flexShrink={0} marginRight={-4}>
          <ChevronRight size={16} color={resolveColor(theme, 'color8')} strokeWidth={1.75} />
        </View>
      )}
    </XStack>
  );

  // A pressable row is a button inside a list item, so the list stays a valid list.
  return interactive ? <View role="listitem">{row}</View> : row;
}

/** Memoised: a row re-renders only when its own props change. */
const ListGroupItem = memo(ListGroupItemImpl);

// ── Parts ────────────────────────────────────────────────────────

export type ListGroupNoteProps = TextProps;

/** An accent run inside a subtitle, e.g. "No subscription fee taken this month". */
function ListGroupNote({ children, ...rest }: ListGroupNoteProps) {
  const { font } = useContext(ListGroupContext);
  return (
    <Text fontFamily={font} color="blue10" {...rest}>
      {children}
    </Text>
  );
}

export type ListGroupMarkerProps = Omit<ViewProps, 'children'> & {
  /** `solid` a filled accent circle (current step), `soft` a pale accent circle (done), `neutral` grey. */
  variant?: 'solid' | 'soft' | 'neutral';
  /** Show a check mark instead of `children`. */
  check?: boolean;
  /** Accent color. */
  color?: ColorTokens;
  /** Diameter in px. */
  size?: number;
  /** Short text, usually a number. */
  children?: ReactNode;
};

/** Small status circle for a row's leading slot: a step number or a check. */
function ListGroupMarker({
  variant = 'solid',
  check = false,
  color = 'blue10',
  size = 24,
  children,
  ...rest
}: ListGroupMarkerProps) {
  const theme = useTheme();
  const { font } = useContext(ListGroupContext);
  const bg = variant === 'solid' ? color : variant === 'soft' ? 'blue3' : 'color3';
  const fg = variant === 'solid' ? 'white1' : variant === 'soft' ? color : 'color11';
  return (
    <View
      aria-hidden
      width={size}
      height={size}
      borderRadius={size / 2}
      backgroundColor={bg as ColorTokens}
      ai="center"
      jc="center"
      flexShrink={0}
      {...rest}
    >
      {check ? (
        <Check size={Math.round(size * 0.5)} color={resolveColor(theme, fg)} strokeWidth={2} />
      ) : (
        <Text fontFamily={font} fontSize={Math.round(size * 0.46)} fontWeight="600" color={fg as ColorTokens}>
          {children}
        </Text>
      )}
    </View>
  );
}

function isTextLike(node: ReactNode): boolean {
  if (typeof node === 'string' || typeof node === 'number') return true;
  if (Array.isArray(node)) return node.every((n) => n == null || typeof n === 'boolean' || isTextLike(n));
  if (!isValidElement(node)) return false;
  if (node.type === Fragment) return isTextLike((node.props as { children?: ReactNode }).children);
  return node.type === ListGroupNote || node.type === Text;
}

function renderIcon(icon: ListGroupIcon, size: number, color: string) {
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

export const ListGroup = Object.assign(ListGroupRoot, {
  Item: ListGroupItem,
  Note: ListGroupNote,
  Marker: ListGroupMarker,
});
