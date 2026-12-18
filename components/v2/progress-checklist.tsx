import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import Animated, {
  css,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  type TextProps,
  type XStackProps,
  type YStackProps,
} from 'tamagui';

export type ProgressChecklistStatus = 'done' | 'active' | 'pending';
export type ProgressChecklistDensity = 'regular' | 'compact';

/** Sizes from the design: 20px icons, 14px labels, 36px (regular) or 34px (compact) row pitch. */
const DENSITY = {
  regular: {
    indicator: 20,
    fontSize: 14,
    lineHeight: 20,
    gap: 16,
    labelGap: 12,
    stroke: 1.5,
  },
  compact: {
    indicator: 18,
    fontSize: 14,
    lineHeight: 20,
    gap: 14,
    labelGap: 12,
    stroke: 1.5,
  },
} as const;

const POP = { damping: 12, stiffness: 320, mass: 0.6 };

const STATUS_TEXT: Record<ProgressChecklistStatus, string> = {
  done: 'done',
  active: 'in progress',
  pending: 'pending',
};

/** One shared rule for every spinner: a CSS animation, so it costs no JavaScript per frame. */
const SPIN = css.keyframes({
  from: { transform: [{ rotate: '0deg' }] },
  to: { transform: [{ rotate: '360deg' }] },
});

/** Hidden from sight but read by screen readers (web live region). */
const VISUALLY_HIDDEN = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  opacity: 0,
  pointerEvents: 'none',
} as const;

/** Resolves a theme token (`blue10` or `$blue10`) to a raw color for SVG. */
function useColor(value: string) {
  const theme = useTheme() as Record<string, { val?: string } | undefined>;
  const key = value.startsWith('$') ? value.slice(1) : value;
  return theme[key]?.val ?? value;
}

/** List-wide settings. Stable across steps, so ticking the list doesn't re-render every row. */
type ChecklistContextValue = {
  density: ProgressChecklistDensity;
  accentColor: string;
  trackColor: string;
  reducedMotion: boolean;
};

const ChecklistContext = createContext<ChecklistContextValue | null>(null);
/** Each row's status from the list's `current`. A primitive, so only rows whose status changes re-render. */
const StatusContext = createContext<ProgressChecklistStatus>('pending');

function labelOf(node: ReactNode): string | undefined {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return undefined;
}

// ── Root ─────────────────────────────────────────────────────────

export type ProgressChecklistProps = Omit<YStackProps, 'children'> & {
  /** One `ProgressChecklist.Item` per step. */
  children: ReactNode;
  /** Controlled index of the active step. Steps before it are done; `count` means all done. */
  current?: number;
  defaultCurrent?: number;
  onCurrentChange?: (current: number) => void;
  /** Advance one step every N milliseconds until every step is done. One timeout at a time, cleared on unmount. */
  interval?: number | false;
  /** Called once when the last step is marked done. */
  onComplete?: () => void;
  /** `regular` for short lists, `compact` for longer ones. */
  density?: ProgressChecklistDensity;
  /** Fill of done steps and the spinner arc. Theme token or color. */
  accentColor?: string;
  /** Ring color of pending steps and the spinner track. */
  trackColor?: string;
};

function ProgressChecklistRoot({
  children,
  current: currentProp,
  defaultCurrent = 0,
  onCurrentChange,
  interval = false,
  onComplete,
  density = 'regular',
  accentColor = 'blue10',
  trackColor = 'color6',
  ...rest
}: ProgressChecklistProps) {
  const items = Children.toArray(children).filter(isValidElement<{ children?: ReactNode }>);
  const count = items.length;
  const [inner, setInner] = useState(defaultCurrent);
  const current = Math.min(Math.max(currentProp ?? inner, 0), count);
  const reducedMotion = useReducedMotion();
  const spacing = DENSITY[density];

  const setCurrent = (next: number) => {
    if (currentProp === undefined) setInner(next);
    onCurrentChange?.(next);
  };
  const setRef = useRef(setCurrent);
  useEffect(() => {
    setRef.current = setCurrent;
  });

  useEffect(() => {
    if (!interval || count === 0 || current >= count) return;
    const timer = setTimeout(() => setRef.current(current + 1), interval);
    return () => clearTimeout(timer);
  }, [interval, current, count]);

  const completeRef = useRef(onComplete);
  useEffect(() => {
    completeRef.current = onComplete;
  });
  const wasComplete = useRef(count > 0 && current >= count);
  useEffect(() => {
    const complete = count > 0 && current >= count;
    if (complete && !wasComplete.current) completeRef.current?.();
    wasComplete.current = complete;
  }, [current, count]);

  // What the live region says: the step in progress, or that everything is done.
  const activeLabel = current < count ? labelOf(items[current]?.props.children) : undefined;
  const announcement =
    count === 0
      ? ''
      : current >= count
        ? 'All steps done'
        : `Step ${current + 1} of ${count}${activeLabel ? `: ${activeLabel}` : ''}, in progress`;

  // Native has no web-style live region on iOS, so announce step changes directly (not on mount).
  const lastAnnounced = useRef(announcement);
  useEffect(() => {
    if (Platform.OS === 'web' || announcement === lastAnnounced.current) return;
    lastAnnounced.current = announcement;
    if (announcement) AccessibilityInfo.announceForAccessibility(announcement);
  }, [announcement]);

  const value = useMemo(
    () => ({ density, accentColor, trackColor, reducedMotion }),
    [density, accentColor, trackColor, reducedMotion]
  );

  return (
    <ChecklistContext.Provider value={value}>
      <YStack role="list" gap={spacing.gap} {...rest}>
        {items.map((item, i) => (
          <StatusContext.Provider
            key={item.key ?? i}
            value={i < current ? 'done' : i === current ? 'active' : 'pending'}
          >
            {item}
          </StatusContext.Provider>
        ))}
      </YStack>
      {/* Sibling of the list (a list may only hold items). Absolutely positioned, so it takes no space. */}
      {Platform.OS === 'web' ? (
        <Text aria-live="polite" role="status" style={VISUALLY_HIDDEN}>
          {announcement}
        </Text>
      ) : null}
    </ChecklistContext.Provider>
  );
}

// ── Item ─────────────────────────────────────────────────────────

export type ProgressChecklistItemProps = Omit<XStackProps, 'children'> & {
  /** The step label. */
  children: ReactNode;
  /** Overrides the status worked out from the list's `current`. */
  status?: ProgressChecklistStatus;
  /** Props for the label text. */
  labelProps?: TextProps;
};

function ProgressChecklistItem({
  children,
  status: statusProp,
  labelProps,
  ...rest
}: ProgressChecklistItemProps) {
  const ctx = useContext(ChecklistContext);
  if (!ctx) throw new Error('ProgressChecklist.Item must be rendered inside <ProgressChecklist>.');
  const fromList = useContext(StatusContext);
  const status: ProgressChecklistStatus = statusProp ?? fromList;
  const spacing = DENSITY[ctx.density];
  const label = labelOf(children);
  const statusText = STATUS_TEXT[status];

  return (
    <XStack
      role="listitem"
      aria-label={label ? `${label}, ${statusText}` : undefined}
      ai="center"
      gap={spacing.labelGap}
      {...rest}
    >
      <StatusIndicator status={status} />
      {label !== undefined ? (
        <Text
          flexShrink={1}
          fontSize={spacing.fontSize}
          lineHeight={`${spacing.lineHeight}px`}
          fontWeight={status === 'active' ? '600' : '400'}
          color={status === 'pending' ? 'color9' : 'color12'}
          {...labelProps}
        >
          {children}
        </Text>
      ) : (
        <>
          {children}
          {/* Custom content can't carry the status in a label, so say it in hidden text. */}
          <Text style={VISUALLY_HIDDEN}>{`, ${statusText}`}</Text>
        </>
      )}
    </XStack>
  );
}

// ── Indicator ────────────────────────────────────────────────────

export type ProgressChecklistIndicatorProps = {
  status: ProgressChecklistStatus;
  /** Diameter in px. Defaults to the list density. */
  size?: number;
};

/** The circle on the left of each step. Exported for building custom rows. */
function StatusIndicator({ status, size: sizeProp }: ProgressChecklistIndicatorProps) {
  const ctx = useContext(ChecklistContext);
  const density = ctx?.density ?? 'regular';
  const reducedMotion = ctx?.reducedMotion ?? false;
  const size = sizeProp ?? DENSITY[density].indicator;
  const stroke = DENSITY[density].stroke;
  const accent = useColor(ctx?.accentColor ?? 'blue10');
  const track = useColor(ctx?.trackColor ?? 'color6');

  const done = useSharedValue(status === 'done' ? 1 : 0);
  const active = useSharedValue(status === 'active' ? 1 : 0);

  useEffect(() => {
    const isDone = status === 'done' ? 1 : 0;
    const isActive = status === 'active' ? 1 : 0;
    if (reducedMotion) {
      done.set(isDone);
      active.set(isActive);
    } else {
      done.set(isDone ? withSpring(1, POP) : withTiming(0, { duration: 150 }));
      active.set(withTiming(isActive, { duration: 180 }));
    }
  }, [status, reducedMotion, done, active]);

  const fillStyle = useAnimatedStyle(() => ({
    opacity: Math.min(done.get() * 2, 1),
    transform: [{ scale: 0.6 + 0.4 * done.get() }],
  }));
  const checkStyle = useAnimatedStyle(() => ({
    opacity: done.get(),
    transform: [{ scale: done.get() }],
  }));
  const spinnerStyle = useAnimatedStyle(() => ({ opacity: active.get() }));
  // Only the active row spins, as a CSS animation that unmounts with the row (nothing to cancel).
  const spinning = status === 'active' && !reducedMotion;
  const ringStyle = useAnimatedStyle(() => ({
    opacity: 1 - Math.max(active.get(), done.get()),
  }));

  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const c = size / 2;

  return (
    <View
      width={size}
      height={size}
      flexShrink={0}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[{ position: 'absolute', inset: 0 }, ringStyle]}>
        <Svg width={size} height={size}>
          <Circle cx={c} cy={c} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', inset: 0 }, spinnerStyle]}>
        <Animated.View
          style={
            spinning
              ? {
                  width: size,
                  height: size,
                  animationName: SPIN,
                  animationDuration: '900ms',
                  animationIterationCount: 'infinite',
                  animationTimingFunction: 'linear',
                }
              : { width: size, height: size }
          }
        >
          <Svg width={size} height={size}>
            <Circle cx={c} cy={c} r={r} stroke={track} strokeWidth={stroke} fill="none" />
            <Circle
              cx={c}
              cy={c}
              r={r}
              stroke={accent}
              strokeWidth={stroke + 0.5}
              strokeLinecap="round"
              strokeDasharray={`${circumference * 0.3} ${circumference}`}
              fill="none"
              transform={`rotate(-90 ${c} ${c})`}
            />
          </Svg>
        </Animated.View>
      </Animated.View>
      <Animated.View
        style={[
          {
            position: 'absolute',
            inset: 0,
            borderRadius: size / 2,
            backgroundColor: accent,
          },
          fillStyle,
        ]}
      />
      <Animated.View style={[{ position: 'absolute', inset: 0 }, checkStyle]}>
        <Svg width={size} height={size} viewBox="0 0 20 20">
          <Path
            d="M6.4 10.3 L8.7 12.6 L13.6 7.6"
            stroke="#fff"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

export const ProgressChecklist = Object.assign(ProgressChecklistRoot, {
  Item: ProgressChecklistItem,
  Indicator: StatusIndicator,
});
