import { Check } from '@tamagui/lucide-icons-2';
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
import { Platform, StyleSheet } from 'react-native';
import { haptic } from '@/components/v2/haptics';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  Text,
  View,
  XStack,
  YStack,
  useThemeName,
  type ColorTokens,
  type TextProps,
  type XStackProps,
  type YStackProps,
} from 'tamagui';

/**
 * Color scheme of selected rows. `default` is a dark border on white; `accent`
 * (blue) and `destructive` (red) also tint the row and thicken its border.
 */
export type OptionListTone = 'default' | 'accent' | 'destructive';

/** `ring`: a ring with a dot inside. `filled`: a solid disc with a white dot. */
export type OptionListRadioStyle = 'ring' | 'filled';

const TONES: Record<
  Exclude<OptionListTone, 'default'>,
  { color: ColorTokens; fill: ColorTokens; fillHover: ColorTokens; fillPress: ColorTokens }
> = {
  accent: { color: 'blue10', fill: 'blue3', fillHover: 'blue4', fillPress: 'blue5' },
  destructive: { color: 'red10', fill: 'red3', fillHover: 'red4', fillPress: 'red5' },
};

/** Border width of selected rows in a tinted tone. */
const TONE_BORDER = 1.5;

// Native: one focusable element per row, read as its title and description.
const nativeGroup = Platform.OS === 'web' ? null : { accessible: true };

const INDICATOR_SPRING = { damping: 16, stiffness: 320, mass: 0.8 };

type OptionListContextValue = {
  multiple: boolean;
  disabled: boolean;
  /** Set only when the caller passed one; otherwise the tone decides. */
  selectedColor: ColorTokens | undefined;
  tone: OptionListTone;
  indicatorColor: ColorTokens | undefined;
  radioStyle: OptionListRadioStyle;
  selectedBorderWidth: number | undefined;
  isSelected: (value: string) => boolean;
  toggle: (value: string) => void;
  /** Values the list knows about, in order. Items rendered through wrappers are not listed. */
  known: (value: string) => boolean;
  /** Single mode: the one item reachable with Tab. */
  tabStop: string | null;
  setNode: (value: string, node: any) => void;
  move: (from: string, key: string) => boolean;
};

const OptionListContext = createContext<OptionListContextValue | null>(null);

function useOptionListContext() {
  const ctx = useContext(OptionListContext);
  if (!ctx) throw new Error('OptionList.Item must be rendered inside <OptionList>.');
  return ctx;
}

const toArray = (v: string | string[] | null | undefined): string[] =>
  v == null ? [] : Array.isArray(v) ? v : [v];

// ── Root ─────────────────────────────────────────────────────────

type SingleProps = {
  /** Pick several options, shown with checkboxes. */
  multiple?: false;
  /** Controlled value. `null` clears the selection. Pair with `onValueChange`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
};

type MultipleProps = {
  multiple: true;
  /** Controlled values. Pair with `onValueChange`. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export type OptionListProps = Omit<YStackProps, 'children' | keyof SingleProps> &
  (SingleProps | MultipleProps) & {
    /** `OptionList.Item`s. Keep them as direct children for arrow-key navigation. */
    children: ReactNode;
    /** Disable every option. */
    disabled?: boolean;
    /** Border, radio and checkbox color of selected rows. Overrides the tone's color. */
    selectedColor?: ColorTokens;
    /**
     * `accent` (blue) or `destructive` (red) tints selected rows and gives them a
     * 1.5px border, e.g. for a consent box or a risky choice. Items can override it.
     */
    tone?: OptionListTone;
    /** Radio and checkbox color of selected rows, when it should differ from the border. */
    indicatorColor?: ColorTokens;
    /** `filled` draws the selected radio as a solid disc with a white center dot. Default `ring`. */
    radioStyle?: OptionListRadioStyle;
    /** Border width of selected rows. Default 1, or 1.5 in a tinted tone. */
    selectedBorderWidth?: number;
    /**
     * Selection haptic when the selection changes (native only). Defaults to true.
     * `setHapticsEnabled(false)` from `haptics.ts` silences it app-wide.
     */
    haptics?: boolean;
  };

function OptionListRoot(props: OptionListProps) {
  const {
    multiple: multipleProp,
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    selectedColor,
    tone = 'default',
    indicatorColor,
    radioStyle = 'ring',
    selectedBorderWidth,
    haptics = true,
    children,
    ...rest
  } = props;
  const multiple = multipleProp === true;
  const controlled = value !== undefined;
  const [inner, setInner] = useState<string[]>(() => toArray(defaultValue));
  const selected = controlled ? toArray(value) : inner;
  const nodes = useRef(new Map<string, any>());

  const items = Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return [];
    const p = child.props as Partial<OptionListItemProps>;
    return typeof p.value === 'string' ? [{ value: p.value, disabled: !!p.disabled }] : [];
  });
  const enabled = disabled ? [] : items.filter((i) => !i.disabled);

  const toggle = (v: string) => {
    if (multiple) {
      const next = selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v];
      if (haptics) haptic.selection();
      if (!controlled) setInner(next);
      (onValueChange as MultipleProps['onValueChange'])?.(next);
    } else {
      if (selected[0] === v) return;
      if (haptics) haptic.selection();
      if (!controlled) setInner([v]);
      (onValueChange as SingleProps['onValueChange'])?.(v);
    }
  };

  const move = (from: string, key: string) => {
    if (enabled.length === 0) return false;
    const i = enabled.findIndex((e) => e.value === from);
    const last = enabled.length - 1;
    let to: number;
    if (key === 'ArrowDown' || key === 'ArrowRight') to = i >= last ? 0 : i + 1;
    else if (key === 'ArrowUp' || key === 'ArrowLeft') to = i <= 0 ? last : i - 1;
    else if (key === 'Home') to = 0;
    else if (key === 'End') to = last;
    else return false;
    const target = enabled[to].value;
    nodes.current.get(target)?.focus?.();
    // Radio groups select as focus moves; checkbox groups only move focus.
    if (!multiple) toggle(target);
    return true;
  };

  const current = selected[0];
  const tabStop =
    current !== undefined && enabled.some((e) => e.value === current)
      ? current
      : (enabled[0]?.value ?? null);

  const ctx: OptionListContextValue = {
    multiple,
    disabled,
    selectedColor,
    tone,
    indicatorColor,
    radioStyle,
    selectedBorderWidth,
    isSelected: (v) => selected.includes(v),
    toggle,
    known: (v) => items.some((i) => i.value === v),
    tabStop,
    setNode: (v, node) => {
      if (node) nodes.current.set(v, node);
      else nodes.current.delete(v);
    },
    move,
  };

  return (
    <OptionListContext.Provider value={ctx}>
      <YStack
        role={multiple ? 'group' : 'radiogroup'}
        aria-disabled={disabled || undefined}
        gap={12}
        width="100%"
        {...rest}
      >
        {children}
      </YStack>
    </OptionListContext.Provider>
  );
}

// ── Item ─────────────────────────────────────────────────────────

export type OptionListItemProps = Omit<XStackProps, 'children' | 'title'> & {
  value: string;
  title: ReactNode;
  /** Muted second line under the title. */
  description?: ReactNode;
  /** Shown before the radio, e.g. a range or a badge. Strings render as muted text. */
  trailing?: ReactNode;
  disabled?: boolean;
  /** Hide the radio or checkbox. The border still shows the selection. */
  hideIndicator?: boolean;
  /** Put the radio or checkbox before the text (`start`) or at the end (default). */
  indicatorPosition?: 'start' | 'end';
  /** Overrides the list's `tone` for this row, e.g. one destructive choice among neutral ones. */
  tone?: OptionListTone;
  /** Props for the title text, e.g. a smaller size for long consent copy. */
  titleProps?: TextProps;
  /** Props for the description text, e.g. its color. */
  descriptionProps?: TextProps;
};

function OptionListItem({
  value,
  title,
  description,
  trailing,
  disabled: disabledProp,
  hideIndicator = false,
  indicatorPosition = 'end',
  tone: toneProp,
  titleProps,
  descriptionProps,
  ...rest
}: OptionListItemProps) {
  const {
    multiple,
    disabled: groupDisabled,
    selectedColor: selectedColorProp,
    tone: groupTone,
    indicatorColor: indicatorColorProp,
    radioStyle,
    selectedBorderWidth,
    isSelected,
    toggle,
    known,
    tabStop,
    setNode,
    move,
  } = useOptionListContext();
  const selected = isSelected(value);
  const tone = toneProp ?? groupTone;
  const toneTokens = tone === 'default' ? null : TONES[tone];
  const selectedColor: ColorTokens = selectedColorProp ?? toneTokens?.color ?? 'color12';
  const indicatorColor: ColorTokens = indicatorColorProp ?? selectedColor;
  // Tinted tones thicken the selected border; padding gives back the difference so nothing shifts.
  const borderWidth = selected ? (selectedBorderWidth ?? (toneTokens ? TONE_BORDER : 1)) : 1;
  const inset = borderWidth - 1;
  const disabled = groupDisabled || !!disabledProp;
  const tabbable = !disabled && (multiple || tabStop === value || !known(value));
  const reducedMotion = useReducedMotion();
  // `background` is an off-white in this theme; rows are paper white like the design.
  const surface: ColorTokens = useThemeName().startsWith('dark') ? 'color1' : 'white1';

  const select = () => {
    if (!disabled) toggle(value);
  };

  return (
    <XStack
      ref={(node: any) => setNode(value, node)}
      role={multiple ? 'checkbox' : 'radio'}
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      tabIndex={tabbable ? 0 : -1}
      {...nativeGroup}
      minHeight={60}
      ai="center"
      gap={12}
      paddingHorizontal={20 - inset}
      paddingVertical={10 - inset}
      borderRadius={4}
      borderWidth={borderWidth}
      borderColor={selected ? selectedColor : 'color5'}
      backgroundColor={
        selected && toneTokens
          ? disabled
            ? toneTokens.fill
            : (`${toneTokens.fill} hover:${toneTokens.fillHover} press:${toneTokens.fillPress}` as ColorTokens)
          : disabled
            ? surface
            : (`${surface} hover:color2 press:color3` as ColorTokens)
      }
      opacity={disabled ? 0.5 : 1}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={2}
      transition={reducedMotion ? undefined : 'smooth'}
      onPress={select}
      onKeyDown={(e: any) => {
        if (disabled) return;
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          select();
        } else if (move(value, e.key)) {
          e.preventDefault();
        }
      }}
      {...rest}
    >
      {!hideIndicator && indicatorPosition === 'start' && (
        <Indicator
          selected={selected}
          multiple={multiple}
          filled={radioStyle === 'filled'}
          color={indicatorColor}
          reducedMotion={reducedMotion}
        />
      )}
      {/* Shrinks and wraps first, so the trailing slot keeps its single line. */}
      <YStack flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} gap={2}>
        <Text fontSize={16} lineHeight="22px" fontWeight="400" color="color12" {...titleProps}>
          {title}
        </Text>
        {description != null && (
          <Text fontSize={12} lineHeight="16px" color="color10" {...descriptionProps}>
            {description}
          </Text>
        )}
      </YStack>
      {trailing != null && (
        <View flexShrink={0} ai="flex-end">
          {typeof trailing === 'string' || typeof trailing === 'number' ? (
            <Text fontSize={12} lineHeight="16px" color="color10" numberOfLines={1} whiteSpace="nowrap">
              {trailing}
            </Text>
          ) : (
            trailing
          )}
        </View>
      )}
      {!hideIndicator && indicatorPosition === 'end' && (
        <Indicator
          selected={selected}
          multiple={multiple}
          filled={radioStyle === 'filled'}
          color={indicatorColor}
          reducedMotion={reducedMotion}
        />
      )}
    </XStack>
  );
}

function Indicator({
  selected,
  multiple,
  filled,
  color,
  reducedMotion,
}: {
  selected: boolean;
  multiple: boolean;
  filled: boolean;
  color: ColorTokens;
  reducedMotion: boolean;
}) {
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    const to = selected ? 1 : 0;
    if (reducedMotion) progress.set(to);
    else progress.set(selected ? withSpring(to, INDICATOR_SPRING) : withTiming(to, { duration: 140 }));
  }, [selected, reducedMotion, progress]);

  const fill = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.get() * 2),
    transform: [{ scale: progress.get() }],
  }));

  if (multiple) {
    return (
      <View
        aria-hidden
        width={20}
        height={20}
        borderRadius={5}
        borderWidth={1.5}
        borderColor={selected ? color : 'color8'}
        overflow="hidden"
        flexShrink={0}
        transition={reducedMotion ? undefined : 'smooth'}
      >
        <Animated.View style={[StyleSheet.absoluteFill, fill]}>
          <View flex={1} backgroundColor={color} ai="center" jc="center">
            <Check size={14} color="color1" strokeWidth={3} />
          </View>
        </Animated.View>
      </View>
    );
  }

  if (filled) {
    // The disc grows over a light ring; the white dot sits on top.
    return (
      <View
        aria-hidden
        width={20}
        height={20}
        borderRadius={10}
        borderWidth={1.5}
        borderColor="color7"
        ai="center"
        jc="center"
        flexShrink={0}
      >
        <Animated.View style={[{ position: 'absolute', top: -1.5, left: -1.5, width: 20, height: 20 }, fill]}>
          <View flex={1} borderRadius={10} backgroundColor={color} ai="center" jc="center">
            <View width={8} height={8} borderRadius={4} backgroundColor="white1" />
          </View>
        </Animated.View>
      </View>
    );
  }

  return (
    <View
      aria-hidden
      width={20}
      height={20}
      borderRadius={10}
      borderWidth={1.5}
      borderColor={selected ? color : 'color8'}
      ai="center"
      jc="center"
      flexShrink={0}
      transition={reducedMotion ? undefined : 'smooth'}
    >
      <Animated.View style={[{ width: 10, height: 10 }, fill]}>
        <View flex={1} borderRadius={5} backgroundColor={color} />
      </Animated.View>
    </View>
  );
}

// ── Checkbox ─────────────────────────────────────────────────────

export type OptionListCheckboxProps = Omit<
  OptionListItemProps,
  'value' | 'title' | 'children' | 'tone'
> & {
  /** The label, e.g. "I agree to the terms and the points above". Wraps freely. */
  children: ReactNode;
  /** Controlled state. Pair with `onCheckedChange`. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Defaults to `accent`: blue tint, blue border and a blue filled box when checked. */
  tone?: OptionListTone;
  /** Overrides the tone's color. */
  selectedColor?: ColorTokens;
  /** Selection haptic when the box is checked or unchecked (native only). Defaults to true. */
  haptics?: boolean;
};

/**
 * A single bordered checkbox card, e.g. a consent or agreement line. The box sits
 * before the text; the card tints when checked. Standalone: no `<OptionList>` needed.
 */
function OptionListCheckbox({
  children,
  checked,
  defaultChecked = false,
  onCheckedChange,
  tone = 'accent',
  selectedColor,
  disabled,
  haptics = true,
  ...rest
}: OptionListCheckboxProps) {
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;
  return (
    <OptionListRoot
      multiple
      // A lone checkbox needs no group around it.
      role={undefined}
      tone={tone}
      selectedColor={selectedColor}
      haptics={haptics}
      value={on ? [CHECKBOX_VALUE] : []}
      onValueChange={(v) => {
        const next = v.length > 0;
        if (checked === undefined) setInner(next);
        onCheckedChange?.(next);
      }}
    >
      <OptionListItem
        value={CHECKBOX_VALUE}
        title={children}
        disabled={disabled}
        indicatorPosition="start"
        minHeight={0}
        paddingHorizontal={on && tone !== 'default' ? 16 - (TONE_BORDER - 1) : 16}
        paddingVertical={on && tone !== 'default' ? 14 - (TONE_BORDER - 1) : 14}
        borderRadius={8}
        titleProps={{ fontSize: 14, lineHeight: '20px' }}
        {...rest}
      />
    </OptionListRoot>
  );
}

const CHECKBOX_VALUE = 'checked';

export const OptionList = Object.assign(OptionListRoot, {
  Item: OptionListItem,
  Checkbox: OptionListCheckbox,
});
