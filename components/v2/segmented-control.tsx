import {
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { Platform, ScrollView, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { Text, View, XStack, useTheme, useThemeName, type ColorTokens, type TextProps, type XStackProps } from 'tamagui';
import { GlassSurface, useGlass } from '@/components/v2/glass';
import { haptic } from '@/components/v2/haptics';

const isWeb = Platform.OS === 'web';
// Native: each segment is one accessible element named by its label.
const nativeGroup = isWeb ? null : { accessible: true };

const THUMB_SPRING = { damping: 22, stiffness: 260, mass: 0.9 };
/** Stiff spring for the thumb chasing a dragging finger: tracks closely, no jump when the drag starts. */
const FOLLOW_SPRING = { damping: 40, stiffness: 700, mass: 0.6 };
/** Liquid Glass thumb: how much it grows while dragged, and the spring it lifts and settles on. */
const LIFT_SCALE = 0.1;
const LIFT_SPRING = { damping: 18, stiffness: 320, mass: 0.7 };

export type SegmentedControlVariant = 'track' | 'pills';
export type SegmentedControlSize = 'sm' | 'md' | 'lg';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type SegmentedControlIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

export type SegmentedControlOption<T extends string = string> = {
  value: T;
  /** Visible label. */
  label: ReactNode;
  /** Leading icon. */
  icon?: SegmentedControlIcon;
  disabled?: boolean;
  /** Screen-reader name. Defaults to the label when it is a string. Required for icon-only options. */
  accessibilityLabel?: string;
  testID?: string;
};

const SIZES: Record<
  SegmentedControlSize,
  {
    track: number;
    pill: number;
    /** Pills: label size, line height and side padding. */
    pillFontSize: number;
    pillLineHeight: string;
    pillPx: number;
    pad: number;
    fontSize: number;
    lineHeight: string;
    icon: number;
    gap: number;
    px: number;
  }
> = {
  sm: {
    track: 34,
    pill: 26,
    pillFontSize: 12,
    pillLineHeight: '16px',
    pillPx: 12,
    pad: 3,
    fontSize: 13,
    lineHeight: '18px',
    icon: 14,
    gap: 6,
    px: 12,
  },
  md: {
    track: 42,
    // The design's pill tabs: 30pt tall, 7/14 padding, 13/16 labels.
    pill: 30,
    pillFontSize: 13,
    pillLineHeight: '16px',
    pillPx: 14,
    pad: 4,
    fontSize: 14,
    lineHeight: '20px',
    icon: 16,
    gap: 8,
    px: 14,
  },
  lg: {
    track: 50,
    pill: 36,
    pillFontSize: 15,
    pillLineHeight: '20px',
    pillPx: 16,
    pad: 4,
    fontSize: 16,
    lineHeight: '22px',
    icon: 18,
    gap: 8,
    px: 18,
  },
};

export type SegmentedControlProps<T extends string = string> = Omit<XStackProps, 'children'> & {
  options: readonly SegmentedControlOption<T>[];
  /** Controlled value. Pair with `onValueChange`. */
  value?: T;
  /** Uncontrolled starting value. Defaults to the first enabled option. */
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /**
   * `track`: segments inside a grey pill with a white thumb that slides to the selection.
   * `pills`: separate pills; the selected one is solid. Default `track`.
   */
  variant?: SegmentedControlVariant;
  size?: SegmentedControlSize;
  /**
   * Stretch to the container with equal-width segments, or hug the labels.
   * Defaults to `true` for `track`, `false` for `pills`.
   */
  fullWidth?: boolean;
  /** Pills only: scroll sideways when the pills overflow. Default `true`. */
  scrollable?: boolean;
  /** `tabs` (tablist / tab, for switching views) or `radio` (radiogroup / radio, for a setting). Default `tabs`. */
  semantics?: 'tabs' | 'radio';
  /** Selection tick on iOS and Android. Default `true`. */
  haptics?: boolean;
  /** Disable every option. */
  disabled?: boolean;
  /** Names the group for screen readers. */
  'aria-label'?: string;
  /** Track: groove color. Pills: unselected pill color. */
  trackColor?: ColorTokens;
  /** Track: thumb color. Pills: selected pill color. */
  thumbColor?: ColorTokens;
  activeTextColor?: ColorTokens;
  inactiveTextColor?: ColorTokens;
  /** Font for the option labels, e.g. "figtree" (a config font key). Defaults to the body font. */
  fontFamily?: string;
  /**
   * Track: a Liquid Glass thumb on iOS 26+, which lifts into a clear lens while dragged. Defaults
   * to the `GlassProvider` setting (on). Off on Android, web and with Reduce Transparency.
   */
  glass?: boolean;
};

type Layout = { x: number; w: number };

function SegmentedControlInner<T extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  variant = 'track',
  size = 'md',
  fullWidth,
  scrollable = true,
  semantics = 'tabs',
  haptics = true,
  disabled = false,
  trackColor,
  thumbColor,
  activeTextColor,
  inactiveTextColor,
  fontFamily,
  glass,
  'aria-label': ariaLabel,
  ...rest
}: SegmentedControlProps<T>) {
  const dark = useThemeName().startsWith('dark');
  const reducedMotion = useReducedMotion();
  const pills = variant === 'pills';
  const glassOn = useGlass(glass) && !pills;
  const stretch = fullWidth ?? !pills;
  const sizing = SIZES[size];

  const firstEnabled = options.find((o) => !o.disabled)?.value;
  const [inner, setInner] = useState<T | undefined>(defaultValue ?? firstEnabled);
  const controlled = value !== undefined;
  const selected = controlled ? value : inner;
  const selectedIndex = options.findIndex((o) => o.value === selected);

  const colors = useMemo<SegmentColors>(
    () =>
      pills
        ? {
            track: trackColor ?? 'color3',
            thumb: thumbColor ?? 'color12',
            active: activeTextColor ?? (dark ? 'color1' : 'white1'),
            inactive: inactiveTextColor ?? 'color12',
          }
        : {
            track: trackColor ?? 'color3',
            thumb: thumbColor ?? (dark ? 'color6' : 'white1'),
            active: activeTextColor ?? 'color12',
            inactive: inactiveTextColor ?? 'color11',
          },
    [pills, dark, trackColor, thumbColor, activeTextColor, inactiveTextColor],
  );

  // Newest props for the stable handlers below, so memoized segments don't re-render.
  const live = useRef({
    options,
    selected,
    controlled,
    onValueChange,
    haptics,
    disabled,
  });
  useEffect(() => {
    live.current = {
      options,
      selected,
      controlled,
      onValueChange,
      haptics,
      disabled,
    };
  });

  const nodes = useRef(new Map<string, any>());
  const scrollRef = useRef<ScrollViewInstance>(null);
  const layoutsRef = useRef<Layout[]>([]);

  const select = useCallback((v: T) => {
    const l = live.current;
    if (l.disabled || v === l.selected) return;
    const option = l.options.find((o) => o.value === v);
    if (!option || option.disabled) return;
    if (!l.controlled) setInner(v);
    l.onValueChange?.(v);
    if (l.haptics) haptic.selection();
  }, []);

  const move = useCallback(
    (from: T, key: string) => {
      const l = live.current;
      const enabled = l.disabled ? [] : l.options.filter((o) => !o.disabled);
      if (enabled.length === 0) return false;
      const i = enabled.findIndex((o) => o.value === from);
      const last = enabled.length - 1;
      let to: number;
      if (key === 'ArrowRight' || key === 'ArrowDown') to = i >= last ? 0 : i + 1;
      else if (key === 'ArrowLeft' || key === 'ArrowUp') to = i <= 0 ? last : i - 1;
      else if (key === 'Home') to = 0;
      else if (key === 'End') to = last;
      else return false;
      const target = enabled[to].value;
      nodes.current.get(target)?.focus?.();
      // Selection follows focus, like native segmented controls.
      select(target);
      return true;
    },
    [select],
  );

  const setNode = useCallback((v: string, node: any) => {
    if (node) nodes.current.set(v, node);
    else nodes.current.delete(v);
  }, []);

  // ── Sliding thumb (track) ──
  // Segment positions live in a shared value; the thumb interpolates between them on the UI thread.
  const count = options.length;
  const xs = useSharedValue<number[]>([]);
  const ws = useSharedValue<number[]>([]);
  const progress = useSharedValue(Math.max(0, selectedIndex));
  // 0 at rest, 1 while dragging: the glass thumb's lift and lens (unused without glass).
  const lift = useSharedValue(0);
  const mounted = useRef(false);

  useEffect(() => {
    if (selectedIndex < 0) return;
    if (!mounted.current || reducedMotion) progress.set(selectedIndex);
    else progress.set(withSpring(selectedIndex, THUMB_SPRING));
    mounted.current = true;
  }, [selectedIndex, reducedMotion, progress]);

  const onSegmentLayout = useCallback(
    (index: number, e: LayoutChangeEvent) => {
      const { x, width } = e.nativeEvent.layout;
      layoutsRef.current[index] = { x, w: width };
      // Build from the JS-side ref, not by reading xs/ws back: every segment lays out in the same
      // frame, and a shared value read on the JS thread still has the old array until the UI
      // thread applies the last write, so each segment would drop the others and the thumb never
      // got all its widths (stayed hidden).
      const layouts = Array.from({ length: count }, (_, i) => layoutsRef.current[i]);
      xs.set(layouts.map((l) => l?.x as number));
      ws.set(layouts.map((l) => l?.w as number));
    },
    [xs, ws, count],
  );

  const thumbStyle = useAnimatedStyle(() => {
    const x = xs.get();
    const w = ws.get();
    const n = x.length;
    // Wait until every segment has reported its layout.
    let ready = n === count && n > 0;
    for (let i = 0; ready && i < n; i++) if (w[i] === undefined) ready = false;
    if (!ready) return { opacity: 0, width: 0, transform: [{ translateX: 0 }] };
    // A plain loop: the compiler hoists an Array.from callback out of the worklet, and calling it
    // on the UI thread throws.
    const input: number[] = [];
    for (let i = 0; i < n; i++) input.push(i);
    const p = progress.get();
    const translateX = n === 1 ? x[0] : interpolate(p, input, x);
    return {
      opacity: 1,
      width: n === 1 ? w[0] : interpolate(p, input, w),
      // Glass: the thumb lifts while dragged, like iOS 26. It holds no SVG, so growing it is fine.
      transform:
        glassOn && !reducedMotion
          ? [{ translateX }, { scale: 1 + LIFT_SCALE * lift.get() }]
          : [{ translateX }],
    };
  });

  // ── Drag (track) ──
  // Like iOS: drag the thumb across the track; the label under it lights up with a haptic tick as it
  // crosses into each segment, and on release it settles on the nearest one and selects it. Taps still
  // go to the segments: the pan only starts after a few px of horizontal travel, and vertical moves
  // fail it so a parent ScrollView keeps scrolling.
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const dragging = useSharedValue(false);
  const lastDragIndex = useSharedValue(-1);
  // Raised for a moment after a drag ends. On the web the release also clicks the segment the drag
  // started on, which would select it again; presses while it's up are ignored.
  const justDragged = useSharedValue(0);
  const pressSelect = useCallback(
    (v: T) => {
      if (dragging.get() || justDragged.get() > 0) return;
      select(v);
    },
    [dragging, justDragged, select],
  );

  const onDragCross = useCallback(
    (i: number) => {
      setDragIndex(i);
      if (haptics) haptic.selection();
    },
    [haptics],
  );
  const onDragEnd = useCallback(
    (i: number) => {
      setDragIndex(null);
      const option = options[i];
      if (!option || option.disabled || option.value === selected) {
        // Released over the current or a disabled segment: settle back on the selection.
        progress.set(withSpring(Math.max(0, selectedIndex), THUMB_SPRING));
        return;
      }
      // The crossing already ticked, so no extra haptic here.
      if (!controlled) setInner(option.value);
      onValueChange?.(option.value);
    },
    [options, selected, selectedIndex, controlled, onValueChange, progress],
  );

  const pan = useMemo(() => {
    // Fractional segment index under x: 0 at the first segment's centre, 1 at the second's, ...
    const indexAt = (fx: number) => {
      'worklet';
      const x = xs.get();
      const w = ws.get();
      const n = x.length;
      if (n === 0) return -1;
      for (let i = 0; i < n; i++) if (w[i] === undefined) return -1;
      if (fx <= x[0] + w[0] / 2) return 0;
      for (let i = 0; i < n - 1; i++) {
        const a = x[i] + w[i] / 2;
        const b = x[i + 1] + w[i + 1] / 2;
        if (fx <= b) return i + (fx - a) / (b - a);
      }
      return n - 1;
    };
    return Gesture.Pan()
      .enabled(!disabled && !pills)
      .activeOffsetX([-6, 6])
      .failOffsetY([-12, 12])
      .onStart((e) => {
        const p = indexAt(e.x);
        if (p < 0) return;
        dragging.set(true);
        lastDragIndex.set(-1);
        progress.set(withSpring(p, FOLLOW_SPRING));
        lift.set(reducedMotion ? 1 : withSpring(1, LIFT_SPRING));
      })
      .onUpdate((e) => {
        if (!dragging.get()) return;
        const p = indexAt(e.x);
        if (p < 0) return;
        progress.set(withSpring(p, FOLLOW_SPRING));
        const nearest = Math.round(p);
        if (nearest !== lastDragIndex.get()) {
          // The first report only sets the highlight; ticks are for crossings.
          if (lastDragIndex.get() >= 0) scheduleOnRN(onDragCross, nearest);
          else scheduleOnRN(setDragIndex, nearest);
          lastDragIndex.set(nearest);
        }
      })
      .onEnd((e) => {
        if (!dragging.get()) return;
        justDragged.set(1);
        justDragged.set(withDelay(250, withTiming(0, { duration: 0 })));
        // Where the finger let go, not where the chasing spring has got to, so a quick flick
        // still lands on the segment it was released over.
        const p = indexAt(e.x);
        const nearest = Math.round(p >= 0 ? p : progress.get());
        progress.set(withSpring(nearest, THUMB_SPRING));
        scheduleOnRN(onDragEnd, nearest);
      })
      .onFinalize(() => {
        dragging.set(false);
        lift.set(reducedMotion ? 0 : withSpring(0, LIFT_SPRING));
      });
  }, [disabled, pills, reducedMotion, xs, ws, progress, dragging, lastDragIndex, justDragged, lift, onDragCross, onDragEnd]);

  // Pills: keep the selected pill in view.
  useEffect(() => {
    if (!pills || !scrollable || stretch || selectedIndex < 0) return;
    const l = layoutsRef.current[selectedIndex];
    if (l)
      scrollRef.current?.scrollTo({
        x: Math.max(0, l.x - 24),
        animated: !reducedMotion,
      });
  }, [pills, scrollable, stretch, selectedIndex, reducedMotion]);

  const enabledValues = disabled ? [] : options.filter((o) => !o.disabled).map((o) => o.value);
  const tabStop = selected !== undefined && enabledValues.includes(selected) ? selected : enabledValues[0];

  const segments = options.map((option, index) => (
    <Segment
      key={option.value}
      index={index}
      option={option}
      selected={option.value === selected}
      highlighted={dragIndex != null ? index === dragIndex : option.value === selected}
      disabled={disabled || !!option.disabled}
      tabbable={option.value === tabStop}
      semantics={semantics}
      pills={pills}
      stretch={stretch}
      sizing={sizing}
      colors={colors}
      font={fontFamily as TextProps['fontFamily']}
      reducedMotion={reducedMotion}
      select={pressSelect}
      move={move}
      setNode={setNode}
      onSegmentLayout={onSegmentLayout}
    />
  ));

  const groupProps = {
    role: semantics === 'tabs' ? 'tablist' : 'radiogroup',
    'aria-label': ariaLabel,
    'aria-disabled': disabled || undefined,
    'aria-orientation': semantics === 'tabs' ? 'horizontal' : undefined,
  } as const;

  if (pills) {
    if (scrollable && !stretch) {
      return (
        <XStack width="100%" {...groupProps} {...rest}>
          <ScrollView
            ref={scrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, alignItems: 'center' }}
          >
            {segments}
          </ScrollView>
        </XStack>
      );
    }
    return (
      <XStack
        gap={8}
        ai="center"
        width={stretch ? '100%' : undefined}
        flexWrap={stretch ? undefined : 'wrap'}
        {...groupProps}
        {...rest}
      >
        {segments}
      </XStack>
    );
  }

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <XStack
        {...groupProps}
        position="relative"
        alignSelf={stretch ? 'stretch' : 'flex-start'}
        width={stretch ? '100%' : undefined}
        height={sizing.track}
        padding={sizing.pad}
        borderRadius={999}
        backgroundColor={colors.track as ColorTokens}
        opacity={disabled ? 0.5 : 1}
        {...rest}
      >
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              top: sizing.pad,
              bottom: sizing.pad,
              left: 0,
              borderRadius: 999,
            },
            thumbStyle,
          ]}
        >
          {glassOn ? (
            <GlassThumb
              color={colors.thumb}
              dark={dark}
              radius={(sizing.track - 2 * sizing.pad) / 2}
              lens={dragIndex != null}
              lift={lift}
            />
          ) : (
            <Thumb color={colors.thumb as ColorTokens} dark={dark} />
          )}
        </Animated.View>
        {segments}
      </XStack>
    </GestureDetector>
  );
}

function Thumb({ color, dark }: { color: ColorTokens; dark: boolean }) {
  return (
    <View
      flex={1}
      borderRadius={999}
      backgroundColor={color}
      boxShadow={
        dark ? '0 1px 2px rgba(0,0,0,0.4)' : '0 1px 3px rgba(0,0,0,0.08), 0 1px 1px rgba(0,0,0,0.04)'
      }
    />
  );
}

/**
 * The thumb in Liquid Glass: the same fill, radius and shadow as `Thumb`, with glass tinted by the
 * fill on top. While dragged (`lens`) the fill fades out and the glass turns clear, so the thumb
 * reads as a lens over the track, then it settles back.
 */
function GlassThumb({
  color,
  dark,
  radius,
  lens,
  lift,
}: {
  color: string;
  dark: boolean;
  radius: number;
  lens: boolean;
  lift: SharedValue<number>;
}) {
  const theme = useTheme();
  const fill = resolveColor(theme, color);
  const fillStyle = useAnimatedStyle(() => ({ opacity: 1 - lift.get() }));
  return (
    <View
      flex={1}
      borderRadius={999}
      boxShadow={
        dark ? '0 1px 2px rgba(0,0,0,0.4)' : '0 1px 3px rgba(0,0,0,0.08), 0 1px 1px rgba(0,0,0,0.04)'
      }
    >
      <Animated.View
        style={[
          { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, backgroundColor: fill },
          fillStyle,
        ]}
      />
      <GlassSurface
        enabled
        radius={radius}
        tint={lens ? undefined : color}
        variant={lens ? 'clear' : 'regular'}
        animate
      />
    </View>
  );
}

type SegmentColors = {
  track: string;
  thumb: string;
  active: string;
  inactive: string;
};

type SegmentProps = {
  index: number;
  option: SegmentedControlOption<any>;
  selected: boolean;
  /** Drawn as the active segment: the selection, or the segment under a dragging thumb. */
  highlighted: boolean;
  disabled: boolean;
  tabbable: boolean;
  semantics: 'tabs' | 'radio';
  pills: boolean;
  stretch: boolean;
  sizing: (typeof SIZES)[SegmentedControlSize];
  colors: SegmentColors;
  font: TextProps['fontFamily'];
  reducedMotion: boolean;
  select: (v: any) => void;
  move: (from: any, key: string) => boolean;
  setNode: (v: string, node: any) => void;
  onSegmentLayout: (index: number, e: LayoutChangeEvent) => void;
};

const Segment = memo(function Segment({
  index,
  option,
  selected,
  highlighted,
  disabled,
  tabbable,
  semantics,
  pills,
  stretch,
  sizing,
  colors,
  font,
  reducedMotion,
  select,
  move,
  setNode,
  onSegmentLayout,
}: SegmentProps) {
  const theme = useTheme();
  const textColor = (highlighted ? colors.active : colors.inactive) as ColorTokens;
  const label = option.accessibilityLabel ?? (typeof option.label === 'string' ? option.label : undefined);
  const iconNode = option.icon
    ? renderIcon(option.icon, sizing.icon, resolveColor(theme, highlighted ? colors.active : colors.inactive))
    : null;
  const pillBg = (selected ? colors.thumb : colors.track) as string;

  return (
    <XStack
      ref={(node: any) => setNode(option.value, node)}
      role={semantics === 'tabs' ? 'tab' : 'radio'}
      aria-selected={semantics === 'tabs' ? selected : undefined}
      aria-checked={semantics === 'radio' ? selected : undefined}
      aria-disabled={disabled || undefined}
      aria-label={label}
      tabIndex={tabbable && !disabled ? 0 : -1}
      {...nativeGroup}
      testID={option.testID}
      onLayout={(e: LayoutChangeEvent) => onSegmentLayout(index, e)}
      onPress={disabled ? undefined : () => select(option.value)}
      onKeyDown={(e: any) => {
        if (disabled) return;
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          select(option.value);
        } else if (move(option.value, e.key)) {
          e.preventDefault();
        }
      }}
      {...(stretch ? { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 } : { flexShrink: 0 })}
      height={pills ? sizing.pill : '100%'}
      ai="center"
      jc="center"
      gap={6}
      paddingHorizontal={pills ? sizing.pillPx : sizing.px}
      borderRadius={999}
      backgroundColor={
        pills
          ? ((disabled || selected ? pillBg : `${pillBg} hover:color4 press:color5`) as ColorTokens)
          : undefined
      }
      opacity={disabled ? 0.4 : pills ? undefined : ('press:0.7' as any)}
      transition={reducedMotion ? undefined : 'quick'}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={pills ? 2 : 0}
    >
      {iconNode ? <View aria-hidden>{iconNode}</View> : null}
      {option.label != null && (
        <Text
          fontFamily={font}
          fontSize={pills ? sizing.pillFontSize : sizing.fontSize}
          lineHeight={pills ? sizing.pillLineHeight : sizing.lineHeight}
          fontWeight={pills || highlighted ? '500' : '400'}
          color={textColor}
          numberOfLines={1}
          whiteSpace="nowrap"
        >
          {option.label}
        </Text>
      )}
    </XStack>
  );
});

function renderIcon(icon: SegmentedControlIcon, size: number, color: string) {
  if (icon == null || icon === false) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && '$$typeof' in (icon as object))) {
    const Icon = icon as ComponentType<{
      size?: number;
      color?: string;
      strokeWidth?: number;
    }>;
    return <Icon size={size} color={color} strokeWidth={1.75} />;
  }
  return icon as ReactNode;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

/**
 * A row of mutually exclusive options. `track` slides a white thumb across a grey pill;
 * `pills` lays out separate pills and scrolls sideways when they overflow.
 */
export const SegmentedControl = SegmentedControlInner as <T extends string = string>(
  props: SegmentedControlProps<T>,
) => ReturnType<typeof SegmentedControlInner>;
