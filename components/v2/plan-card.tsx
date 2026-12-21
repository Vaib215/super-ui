import { Check, ChevronRight } from '@tamagui/lucide-icons-2';
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import {
  Text,
  View,
  XStack,
  YStack,
  useThemeName,
  type ColorTokens,
  type TextProps,
  type YStackProps,
} from 'tamagui';

import { Button } from '@/components/v2/button';
import { StatStrip } from '@/components/v2/stat-strip';
import { TextLink } from '@/components/v2/text-link';

export type PlanCardTone = 'positive' | 'negative' | 'neutral';

export type PlanCardStat = {
  /** Small muted line on top, e.g. "Annual return". */
  label: ReactNode;
  /** Value underneath. Strings and numbers are tinted by `tone`. */
  value: ReactNode;
  /** Green for `positive`, red for `negative`. Defaults to `neutral`. */
  tone?: PlanCardTone;
  /** Overrides the tone color. */
  color?: ColorTokens;
};

const TONE_COLORS: Record<PlanCardTone, ColorTokens> = {
  positive: 'green10',
  negative: 'red10',
  neutral: 'color12',
};

const PAD = 16;
const plain = (n: ReactNode) => typeof n === 'string' || typeof n === 'number';
const nativeGroup = Platform.OS === 'web' ? null : { accessible: true };

// ── Group ────────────────────────────────────────────────────────

type GroupContextValue = {
  value: string | null;
  disabled: boolean;
  select: (value: string) => void;
  /** The one card whose Select control is reachable with Tab. */
  tabStop: string | null;
  setNode: (value: string, node: any) => void;
  move: (from: string, key: string) => boolean;
};

const GroupContext = createContext<GroupContextValue | null>(null);

export type PlanCardGroupProps = Omit<YStackProps, 'children'> & {
  /** Controlled selection. `null` clears it. Pair with `onValueChange`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Disable every card. */
  disabled?: boolean;
  /** `PlanCard`s with a `value`. Keep them as direct children for arrow-key navigation. */
  children: ReactNode;
};

/**
 * A single-choice list of plan cards (radio group). Each card's Select control is
 * a radio; Tab reaches the selected one and the arrow keys move between cards.
 */
function PlanCardGroup({
  value,
  defaultValue = null,
  onValueChange,
  disabled = false,
  children,
  ...rest
}: PlanCardGroupProps) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const current = controlled ? value : inner;
  const nodes = useRef(new Map<string, any>());

  const enabled = disabled
    ? []
    : Children.toArray(children).flatMap((child) => {
        if (!isValidElement(child)) return [];
        const p = child.props as Partial<PlanCardProps>;
        return typeof p.value === 'string' && !p.disabled ? [p.value] : [];
      });

  const select = (v: string) => {
    if (disabled || v === current) return;
    if (!controlled) setInner(v);
    onValueChange?.(v);
  };

  const move = (from: string, key: string) => {
    if (enabled.length === 0) return false;
    const i = enabled.indexOf(from);
    const last = enabled.length - 1;
    let to: number;
    if (key === 'ArrowDown' || key === 'ArrowRight') to = i >= last ? 0 : i + 1;
    else if (key === 'ArrowUp' || key === 'ArrowLeft') to = i <= 0 ? last : i - 1;
    else if (key === 'Home') to = 0;
    else if (key === 'End') to = last;
    else return false;
    nodes.current.get(enabled[to])?.focus?.();
    select(enabled[to]);
    return true;
  };

  const tabStop = current != null && enabled.includes(current) ? current : (enabled[0] ?? null);

  return (
    <GroupContext.Provider
      value={{
        value: current,
        disabled,
        select,
        tabStop,
        setNode: (v, node) => {
          if (node) nodes.current.set(v, node);
          else nodes.current.delete(v);
        },
        move,
      }}
    >
      {/* 20px leaves room for a badge sitting on the next card's border. */}
      <YStack role="radiogroup" aria-disabled={disabled || undefined} gap={20} width="100%" {...rest}>
        {children}
      </YStack>
    </GroupContext.Provider>
  );
}

// ── Card ─────────────────────────────────────────────────────────

export type PlanCardProps = Omit<YStackProps, 'children' | 'title'> & {
  /** Identifies the card inside `PlanCard.Group`. */
  value?: string;
  /** Large amount or plan name, e.g. "₹10L". */
  title: ReactNode;
  /** Smaller grey text on the title's baseline, e.g. "3 strategies". */
  caption?: ReactNode;
  /** Columns of the tinted stats row. */
  stats?: PlanCardStat[];
  /** Grey footer text on the left, e.g. "233 active investors". */
  meta?: ReactNode;
  /** Label of the Select button. */
  selectLabel?: ReactNode;
  /** Label of the Select button once the card is selected. */
  selectedLabel?: ReactNode;
  /** Called when the Select button (or the card, if `pressable`) is pressed. */
  onSelect?: () => void;
  /** Label of the footer link. */
  detailsLabel?: ReactNode;
  /** Shows the footer link. */
  onDetails?: () => void;
  /** Highlights the card: accent border, badge, tinted stats and an accent button. */
  recommended?: boolean;
  /** Badge text on the top border. Defaults to "Recommended" when `recommended`. */
  badge?: ReactNode;
  /** Selected state. Inside a group the group decides. */
  selected?: boolean;
  /** Pressing anywhere on the card selects it. Defaults to true. */
  pressable?: boolean;
  /** Border, badge and button color of the highlighted card. */
  accentColor?: ColorTokens;
  /** Tint behind the stats of the highlighted card. */
  accentTint?: ColorTokens;
  /** Border color of a selected card that isn't recommended. */
  selectedColor?: ColorTokens;
  disabled?: boolean;
  /**
   * Font for every text in the card (title, caption, badge, Select, stats, meta,
   * Details), e.g. "figtree" (a config font key). Defaults to the body font.
   */
  fontFamily?: string;
  /** Extra content between the stats and the footer. */
  children?: ReactNode;
};

/**
 * A plan or amount option: big title with a caption, a Select button, a row of
 * stats and a footer with meta text and a details link. `recommended` adds the
 * accent border and a badge on the top edge.
 */
function PlanCardRoot({
  value,
  title,
  caption,
  stats,
  meta,
  selectLabel = 'Select',
  selectedLabel = 'Selected',
  onSelect,
  detailsLabel = 'Details',
  onDetails,
  recommended = false,
  badge,
  selected: selectedProp,
  pressable = true,
  accentColor = 'blue10',
  accentTint = 'blue2',
  selectedColor = 'color12',
  disabled: disabledProp = false,
  fontFamily,
  children,
  onPress,
  ...rest
}: PlanCardProps) {
  const font = fontFamily as TextProps['fontFamily'];
  const group = useContext(GroupContext);
  const inGroup = !!group && value != null;
  const selected = inGroup ? group.value === value : !!selectedProp;
  const disabled = disabledProp || (inGroup && group.disabled);
  const reducedMotion = useReducedMotion();
  // Paper white in light mode; `color1` is an off-white and `background` a grey.
  const surface: ColorTokens = useThemeName().startsWith('dark') ? 'color1' : 'white1';

  const select = () => {
    if (disabled) return;
    if (inGroup) group.select(value);
    onSelect?.();
  };

  const badgeNode = badge ?? (recommended ? 'Recommended' : null);
  const highlighted = recommended || selected;
  const borderWidth = selected ? 2 : recommended ? 1.5 : 1;
  const borderColor: ColorTokens = recommended
    ? accentColor
    : selected
      ? selectedColor
      : 'color4';
  const label = plain(title) ? `${title}${plain(caption) ? `, ${caption}` : ''}` : undefined;

  const buttonA11y = inGroup
    ? {
        ref: (node: any) => group.setNode(value, node),
        role: 'radio' as const,
        'aria-checked': selected,
        'aria-label': label,
        tabIndex: disabled ? -1 : group.tabStop === value ? 0 : -1,
        onKeyDown: (e: any) => {
          if (disabled) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select();
          } else if (group.move(value, e.key)) {
            e.preventDefault();
          }
        },
      }
    : {
        // A stable name; aria-pressed carries the state.
        'aria-label': plain(selectLabel) && plain(title) ? `${selectLabel} ${title}` : undefined,
        'aria-pressed': selectedProp === undefined ? undefined : selected,
      };

  return (
    <YStack
      position="relative"
      gap={14}
      // Keep the content still as the border thickens.
      padding={PAD - borderWidth}
      paddingTop={(badgeNode ? PAD + 2 : PAD) - borderWidth}
      borderRadius={16}
      borderWidth={borderWidth}
      borderColor={
        (pressable && !disabled && !highlighted ? `${borderColor} hover:color6` : borderColor) as ColorTokens
      }
      backgroundColor={surface}
      opacity={disabled ? 0.5 : 1}
      cursor={pressable && !disabled ? 'pointer' : undefined}
      transition={reducedMotion ? undefined : 'quick'}
      // A mouse or touch convenience; keyboard and screen readers use the Select control.
      onPress={
        pressable && !disabled
          ? (e: any) => {
              select();
              onPress?.(e);
            }
          : onPress
      }
      {...rest}
    >
      {badgeNode != null && (
        <View
          position="absolute"
          top={-10}
          left={14 - borderWidth}
          height={20}
          paddingHorizontal={9}
          borderRadius={999}
          backgroundColor={recommended ? accentColor : selectedColor}
          jc="center"
        >
          {plain(badgeNode) ? (
            <Text
              fontFamily={font}
              fontSize={10}
              lineHeight="12px"
              fontWeight="700"
              letterSpacing={0.6}
              textTransform="uppercase"
              color="white1"
            >
              {badgeNode}
            </Text>
          ) : (
            badgeNode
          )}
        </View>
      )}

      <XStack ai="center" gap={12}>
        <XStack {...nativeGroup} flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} ai="baseline" gap={8} flexWrap="wrap">
          <Text fontFamily={font} fontSize={26} lineHeight="32px" fontWeight="600" color="color12" letterSpacing={-0.3}>
            {title}
          </Text>
          {caption != null &&
            (plain(caption) ? (
              <Text fontFamily={font} fontSize={14} lineHeight="18px" color="color11">
                {caption}
              </Text>
            ) : (
              caption
            ))}
        </XStack>
        <Button
          size="sm"
          fullWidth={false}
          disabled={disabled}
          height={38}
          paddingHorizontal={selected ? 18 : 26}
          borderRadius={8}
          icon={selected ? Check : undefined}
          textProps={{ fontFamily: font, fontWeight: '500' }}
          {...(recommended && !disabled
            ? { backgroundColor: `${accentColor} hover:${shade(accentColor)}` as ColorTokens }
            : null)}
          onPress={(e: any) => {
            // Don't also fire the card's press.
            e?.stopPropagation?.();
            select();
          }}
          {...buttonA11y}
        >
          {selected ? selectedLabel : selectLabel}
        </Button>
      </XStack>

      {stats && stats.length > 0 && (
        <StatStrip
          backgroundColor={recommended ? accentTint : 'color2'}
          paddingVertical={12}
          fontFamily={fontFamily}
        >
          {stats.map((s, i) => (
            <StatStrip.Item
              key={i}
              label={s.label}
              value={
                plain(s.value) ? (
                  <Text
                    fontFamily={font}
                    fontSize={15}
                    lineHeight="20px"
                    fontWeight="600"
                    color={s.color ?? TONE_COLORS[s.tone ?? 'neutral']}
                    ta="center"
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                  >
                    {s.value}
                  </Text>
                ) : (
                  s.value
                )
              }
            />
          ))}
        </StatStrip>
      )}

      {children}

      {(meta != null || onDetails) && (
        <XStack ai="center" jc="space-between" gap={12} minHeight={20}>
          <View flexShrink={1} minWidth={0}>
            {plain(meta) ? (
              <Text fontFamily={font} fontSize={13} lineHeight="18px" color="color10">
                {meta}
              </Text>
            ) : (
              meta
            )}
          </View>
          {onDetails && (
            <TextLink
              size="sm"
              underline={false}
              color={accentColor}
              iconColor={accentColor}
              icon={ChevronRight}
              disabled={disabled}
              aria-label={plain(detailsLabel) && label ? `${detailsLabel}: ${title}` : undefined}
              gap={2}
              textProps={{ fontFamily: font, fontWeight: '500' }}
              onPress={(e: any) => {
                e?.stopPropagation?.();
                onDetails();
              }}
            >
              {detailsLabel}
            </TextLink>
          )}
        </XStack>
      )}
    </YStack>
  );
}

/** One step darker for hover, e.g. blue10 → blue11. */
function shade(color: string) {
  const m = /^(\$?[a-z]+)(\d+)$/i.exec(color);
  if (!m) return color;
  return `${m[1]}${Math.min(12, Number(m[2]) + 1)}`;
}

export const PlanCard = Object.assign(PlanCardRoot, {
  Group: PlanCardGroup,
});
