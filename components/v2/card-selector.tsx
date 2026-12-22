import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import { haptic } from '@/components/v2/haptics';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type WithSpringConfig,
} from 'react-native-reanimated';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  type ColorTokens,
  type XStackProps,
  type YStackProps,
} from 'tamagui';

const SPRING: WithSpringConfig = { damping: 26, stiffness: 240, mass: 1 };
const BAR_SPRING: WithSpringConfig = { damping: 14, stiffness: 260, mass: 0.7 };
/** Native screen readers only treat a View as one element when it is `accessible`. */
const NATIVE_GROUP = Platform.OS === 'web' ? {} : { accessible: true };

const text = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : undefined;

type CardSelectorContextValue = {
  value: string | null;
  select: (value: string) => void;
  accentColor: ColorTokens;
  barMax: number;
  barHeight: number;
  reducedMotion: boolean;
};

const CardSelectorContext = createContext<CardSelectorContextValue | null>(null);

type ItemContextValue = {
  index: number;
  count: number;
  selected: boolean;
  /** Arrow-key target for this card. */
  focusTarget: boolean;
  setNode: (index: number, node: any) => void;
  onKey: (index: number, key: string) => boolean;
};

const ItemContext = createContext<ItemContextValue | null>(null);

/** Inside a `CardSelector.Item`: whether it is selected, for custom visuals. */
export function useCardSelectorItem() {
  const ctx = useContext(ItemContext);
  if (!ctx) throw new Error('useCardSelectorItem must be used inside CardSelector.Item.');
  return { index: ctx.index, selected: ctx.selected };
}

function resolveColor(theme: Record<string, any>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  return theme[key]?.get?.() ?? color;
}

// ── Root ─────────────────────────────────────────────────────────

export type CardSelectorProps = Omit<YStackProps, 'children'> & {
  /** `CardSelector.Item`s, as direct children. */
  children: ReactNode;
  /** Controlled value. `null` selects nothing. Pair with `onValueChange`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Top bar, highlight text and glow of the selected card. */
  accentColor?: ColorTokens;
  /** Background of the selected card. */
  selectedBackgroundColor?: ColorTokens;
  /** Background of the row and of unselected cards. */
  surfaceColor?: ColorTokens;
  /** Show the soft accent glow under the selected card. */
  glow?: boolean;
  /** Value drawn at full bar height. Defaults to the largest bar across every card, so cards compare. */
  barMax?: number;
  /** Height in px of a full positive bar. Negative bars use the same scale. */
  barHeight?: number;
  /** Selection haptic when the selected card changes (native only). Defaults to true. */
  haptics?: boolean;
};

function CardSelectorRoot({
  children,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  accentColor = 'blue9',
  selectedBackgroundColor = 'color3',
  surfaceColor = 'color1',
  glow = true,
  barMax: barMaxProp,
  barHeight = 36,
  haptics = true,
  ...rest
}: CardSelectorProps) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const reducedMotion = useReducedMotion();
  const theme = useTheme() as unknown as Record<string, any>;
  const nodes = useRef(new Map<number, any>());

  const items = Children.toArray(children).filter(isValidElement);
  const props = items.map((c) => c.props as Partial<CardSelectorItemProps>);
  const count = items.length;
  const index = props.findIndex((p) => p.value === value);
  const enabled = props.map((p) => !p.disabled);

  let barMax = barMaxProp ?? 0;
  if (!barMax) for (const p of props) for (const b of p.bars ?? []) barMax = Math.max(barMax, Math.abs(b));
  barMax ||= 1;

  const select = (v: string) => {
    if (v === value) return;
    if (haptics) haptic.selection();
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
  };

  const onKey = (from: number, key: string) => {
    const step =
      key === 'ArrowRight' || key === 'ArrowDown' ? 1 : key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 0;
    let to = -1;
    if (step) {
      for (let k = 1; k <= count; k++) {
        const i = (((from + step * k) % count) + count) % count;
        if (enabled[i]) {
          to = i;
          break;
        }
      }
    } else if (key === 'Home') to = enabled.indexOf(true);
    else if (key === 'End') to = enabled.lastIndexOf(true);
    else return false;
    if (to < 0) return false;
    nodes.current.get(to)?.focus?.();
    const v = props[to].value;
    if (v !== undefined) select(v);
    return true;
  };

  const tabStop = index >= 0 && enabled[index] ? index : enabled.indexOf(true);

  // Selection highlight that slides between cards.
  const width = useSharedValue(0);
  const progress = useSharedValue(Math.max(index, 0));
  const shown = useSharedValue(index >= 0 ? 1 : 0);
  useEffect(() => {
    if (index < 0) {
      shown.set(reducedMotion ? 0 : withTiming(0, { duration: 160 }));
      return;
    }
    const jump = reducedMotion || shown.get() === 0;
    progress.set(jump ? index : withSpring(index, SPRING));
    shown.set(reducedMotion ? 1 : withTiming(1, { duration: 200 }));
  }, [index, reducedMotion, progress, shown]);
  useEffect(
    () => () => {
      cancelAnimation(progress);
      cancelAnimation(shown);
    },
    [progress, shown]
  );

  const highlightStyle = useAnimatedStyle(() => {
    const w = count > 0 ? width.get() / count : 0;
    return {
      width: w,
      opacity: w > 0 ? shown.get() : 0,
      transform: [{ translateX: progress.get() * w }],
    };
  });
  const glowStyle = useAnimatedStyle(() => {
    const w = count > 0 ? width.get() / count : 0;
    return {
      width: w * 0.7,
      opacity: w > 0 ? shown.get() * 0.4 : 0,
      transform: [{ translateX: progress.get() * w + w * 0.15 }],
    };
  });

  const accent = resolveColor(theme, accentColor as string);

  return (
    <CardSelectorContext.Provider
      value={{ value, select, accentColor, barMax, barHeight, reducedMotion }}
    >
      <YStack width="100%" {...rest}>
        {glow && (
          <Animated.View
            aria-hidden
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                left: 0,
                bottom: 10,
                height: 16,
                borderRadius: 999,
                boxShadow: `0 16px 22px ${accent}`,
              },
              glowStyle,
            ]}
          />
        )}
        <XStack
          role="radiogroup"
          borderRadius={16}
          borderWidth={1}
          borderColor="color4"
          backgroundColor={surfaceColor}
          overflow="hidden"
          boxShadow="0 4px 20px rgba(0, 0, 0, 0.06)"
          onLayout={(e) => width.set(e.nativeEvent.layout.width - 2)}
        >
          <Animated.View
            aria-hidden
            pointerEvents="none"
            style={[{ position: 'absolute', top: 0, bottom: 0, left: 0 }, highlightStyle]}
          >
            <View flex={1} backgroundColor={selectedBackgroundColor}>
              <View height={4} backgroundColor={accentColor} />
            </View>
          </Animated.View>
          {items.map((item, i) => (
            <ItemContext.Provider
              key={item.key ?? i}
              value={{
                index: i,
                count,
                selected: i === index,
                focusTarget: i === tabStop,
                setNode: (n, node) => {
                  if (node) nodes.current.set(n, node);
                  else nodes.current.delete(n);
                },
                onKey,
              }}
            >
              {item}
            </ItemContext.Provider>
          ))}
        </XStack>
      </YStack>
    </CardSelectorContext.Provider>
  );
}

// ── Item ─────────────────────────────────────────────────────────

export type CardSelectorItemProps = Omit<YStackProps, 'children' | 'title'> & {
  value: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Replaces the subtitle, in the accent color, while selected, e.g. "your match". */
  highlight?: ReactNode;
  /** Mini histogram. Negative values drop below the baseline in red. */
  bars?: number[];
  disabled?: boolean;
  /** Custom visual in place of the bars. Read `useCardSelectorItem()` to style it. */
  children?: ReactNode;
};

function CardSelectorItem({
  value,
  title,
  subtitle,
  highlight,
  bars,
  disabled = false,
  children,
  ...rest
}: CardSelectorItemProps) {
  const root = useContext(CardSelectorContext);
  const item = useContext(ItemContext);
  if (!root || !item) throw new Error('CardSelector.Item must be a direct child of <CardSelector>.');
  const { select, accentColor, reducedMotion } = root;
  const { index, selected, focusTarget, setNode, onKey } = item;
  const showHighlight = selected && highlight != null;
  // Keep a transition mounted either way: Tamagui doesn't like it toggling on and off.
  const transition = reducedMotion ? 'instant' : 'smooth';
  // "<title>, <subtitle>", following what is on screen.
  const titleText = text(title);
  const detailText = text(showHighlight ? highlight : subtitle);
  const label = titleText ? (detailText ? `${titleText}, ${detailText}` : titleText) : undefined;

  return (
    <YStack
      ref={(node: any) => setNode(index, node)}
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      aria-label={label}
      {...NATIVE_GROUP}
      tabIndex={!disabled && focusTarget ? 0 : -1}
      flexGrow={1}
      flexShrink={1}
      flexBasis={0}
      minWidth={0}
      borderLeftWidth={index > 0 ? 1 : 0}
      borderColor="color4"
      // The row clips overflow, so the ring sits inside the card.
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={-3}
      paddingTop={30}
      opacity={disabled ? 0.45 : 1}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      onPress={disabled ? undefined : () => select(value)}
      onKeyDown={(e: any) => {
        if (disabled) return;
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          select(value);
        } else if (onKey(index, e.key)) {
          e.preventDefault();
        }
      }}
      {...rest}
    >
      <YStack aria-hidden={label ? true : undefined} paddingHorizontal={12} gap={4}>
        <Text
          fontSize={17}
          lineHeight="22px"
          fontWeight="400"
          color={selected ? 'color12' : 'color9'}
          transition={transition}
          // One line: a wrapped title would break mid-word in a narrow card.
          numberOfLines={1}
        >
          {title}
        </Text>
        {(subtitle != null || highlight != null) && (
          <View>
            <Text
              fontSize={12}
              lineHeight="16px"
              color="color9"
              opacity={showHighlight ? 0 : 1}
              aria-hidden={showHighlight}
              transition={transition}
            >
              {subtitle ?? ' '}
            </Text>
            {highlight != null && (
              <Text
                position="absolute"
                top={0}
                left={0}
                right={0}
                fontSize={12}
                lineHeight="16px"
                color={accentColor}
                opacity={showHighlight ? 1 : 0}
                aria-hidden={!showHighlight}
                transition={transition}
              >
                {highlight}
              </Text>
            )}
          </View>
        )}
      </YStack>
      <View flex={1} minHeight={20} />
      {children ?? (bars ? <Bars values={bars} selected={selected} /> : <View height={16} />)}
    </YStack>
  );
}

// ── Bars ─────────────────────────────────────────────────────────

function Bars({ values, selected }: { values: number[]; selected: boolean }) {
  const { barMax, barHeight, reducedMotion } = useContext(CardSelectorContext)!;
  const pop = useSharedValue(1);
  const wasSelected = useRef(selected);

  // Pop only when this card becomes selected, not on mount. Shared values are
  // written here, never during render.
  useEffect(() => {
    const became = selected && !wasSelected.current;
    wasSelected.current = selected;
    if (!became || reducedMotion) return;
    pop.set(withSequence(withTiming(0.55, { duration: 0 }), withSpring(1, BAR_SPRING)));
  }, [selected, reducedMotion, pop]);
  useEffect(() => () => cancelAnimation(pop), [pop]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: pop.get() }] }));

  const down = Math.round(barHeight * 0.66) + 6;
  const px = (v: number) => Math.max(2, (Math.abs(v) / barMax) * barHeight);
  const row = (side: 'up' | 'down') =>
    values.map((v, i) => {
      const show = side === 'up' ? v > 0 : v < 0;
      return (
        <View
          key={i}
          width={6}
          height={show ? Math.min(px(v), side === 'down' ? down - 6 : barHeight) : 0}
          borderRadius={1.5}
          backgroundColor={
            side === 'up' ? (selected ? 'color12' : 'color6') : selected ? 'red9' : 'red6'
          }
          transition={reducedMotion ? 'instant' : 'smooth'}
        />
      );
    });

  return (
    <YStack aria-hidden paddingTop={4}>
      <Animated.View style={[{ transformOrigin: 'bottom' }, popStyle]}>
        <XStack height={barHeight} ai="flex-end" gap={6} paddingHorizontal={16} overflow="hidden">
          {row('up')}
        </XStack>
      </Animated.View>
      <View height={1} backgroundColor="color4" />
      <Animated.View style={[{ transformOrigin: 'top' }, popStyle]}>
        <XStack height={down} ai="flex-start" gap={6} paddingHorizontal={16} overflow="hidden">
          {row('down')}
        </XStack>
      </Animated.View>
    </YStack>
  );
}

export const CardSelector = Object.assign(CardSelectorRoot, {
  Item: CardSelectorItem,
});
