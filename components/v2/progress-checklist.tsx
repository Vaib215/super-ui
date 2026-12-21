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
/**
 * `checklist`: small rings that tick off with a spinner on the active step.
 * `stepper`: static numbered markers joined by a vertical line, with a title and
 * description per step, e.g. a "how it works" list.
 */
export type ProgressChecklistVariant = 'checklist' | 'stepper';

/** Stepper sizes from the design: 28px markers, 16px semibold titles, 14px descriptions. */
const STEPPER = {
  marker: 28,
  border: 1.5,
  line: 2,
  /** Space between the marker and the line, top and bottom. */
  lineGap: 4,
  labelGap: 14,
  /** Space under each step's text before the next marker. */
  rowGap: 20,
  titleSize: 16,
  titleLine: 22,
  descSize: 14,
  descLine: 20,
} as const;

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
  variant: ProgressChecklistVariant;
  count: number;
  density: ProgressChecklistDensity;
  accentColor: string;
  trackColor: string;
  reducedMotion: boolean;
};

const ChecklistContext = createContext<ChecklistContextValue | null>(null);
/** Each row's status from the list's `current`. A primitive, so only rows whose status changes re-render. */
const StatusContext = createContext<ProgressChecklistStatus>('pending');
/** Each row's position, for stepper numbers and connector lines. */
const IndexContext = createContext(0);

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
  /** `checklist` (default) or `stepper`: numbered markers, a connector line and descriptions. */
  variant?: ProgressChecklistVariant;
  /** `regular` for short lists, `compact` for longer ones. Checklist only. */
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
  variant = 'checklist',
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
    () => ({ variant, count, density, accentColor, trackColor, reducedMotion }),
    [variant, count, density, accentColor, trackColor, reducedMotion]
  );

  return (
    <ChecklistContext.Provider value={value}>
      {/* Stepper rows pad themselves so the connector line runs unbroken between markers. */}
      <YStack role="list" gap={variant === 'stepper' ? 0 : spacing.gap} {...rest}>
        {items.map((item, i) => (
          <StatusContext.Provider
            key={item.key ?? i}
            value={i < current ? 'done' : i === current ? 'active' : 'pending'}
          >
            <IndexContext.Provider value={i}>{item}</IndexContext.Provider>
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
  /** The step label (the semibold title in the stepper). */
  children: ReactNode;
  /** Muted second line under the title. Stepper only. */
  description?: ReactNode;
  /** Overrides the status worked out from the list's `current`. */
  status?: ProgressChecklistStatus;
  /** Props for the label text. */
  labelProps?: TextProps;
  /** Props for the description text. */
  descriptionProps?: TextProps;
};

function ProgressChecklistItem({
  children,
  description,
  status: statusProp,
  labelProps,
  descriptionProps,
  ...rest
}: ProgressChecklistItemProps) {
  const ctx = useContext(ChecklistContext);
  if (!ctx) throw new Error('ProgressChecklist.Item must be rendered inside <ProgressChecklist>.');
  const fromList = useContext(StatusContext);
  const index = useContext(IndexContext);
  const status: ProgressChecklistStatus = statusProp ?? fromList;
  if (ctx.variant === 'stepper') {
    return (
      <StepperRow
        index={index}
        last={index >= ctx.count - 1}
        status={status}
        description={description}
        labelProps={labelProps}
        descriptionProps={descriptionProps}
        {...rest}
      >
        {children}
      </StepperRow>
    );
  }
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

// ── Stepper ──────────────────────────────────────────────────────

function StepperRow({
  index,
  last,
  status,
  children,
  description,
  labelProps,
  descriptionProps,
  ...rest
}: Omit<ProgressChecklistItemProps, 'status'> & {
  index: number;
  last: boolean;
  status: ProgressChecklistStatus;
}) {
  const ctx = useContext(ChecklistContext)!;
  const accent = useColor(ctx.accentColor);
  const track = useColor(ctx.trackColor);
  const label = labelOf(children);
  const desc = labelOf(description);
  const statusText = STATUS_TEXT[status];
  const name = label
    ? `Step ${index + 1}, ${label}, ${statusText}${desc ? `. ${desc}` : ''}`
    : undefined;

  return (
    <XStack role="listitem" aria-label={name} gap={STEPPER.labelGap} {...rest}>
      <YStack
        ai="center"
        width={STEPPER.marker}
        flexShrink={0}
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <StepperMarker number={index + 1} done={status === 'done'} accent={accent} track={track} />
        {last ? null : (
          <View
            flexGrow={1}
            width={STEPPER.line}
            minHeight={8}
            marginVertical={STEPPER.lineGap}
            borderRadius={STEPPER.line / 2}
            // Blue below a finished step, grey below the rest.
            backgroundColor={status === 'done' ? accent : track}
          />
        )}
      </YStack>
      <YStack
        flexGrow={1}
        flexShrink={1}
        flexBasis={0}
        minWidth={0}
        gap={4}
        // Centre the first title line on the marker.
        paddingTop={(STEPPER.marker - STEPPER.titleLine) / 2}
        paddingBottom={last ? 0 : STEPPER.rowGap}
      >
        {label !== undefined ? (
          <Text
            fontSize={STEPPER.titleSize}
            lineHeight={`${STEPPER.titleLine}px`}
            fontWeight="600"
            color="color12"
            {...labelProps}
          >
            {children}
          </Text>
        ) : (
          children
        )}
        {description == null ? null : desc !== undefined ? (
          <Text
            fontSize={STEPPER.descSize}
            lineHeight={`${STEPPER.descLine}px`}
            color="color10"
            {...descriptionProps}
          >
            {description}
          </Text>
        ) : (
          description
        )}
        {/* Custom content can't carry the status in a label, so say it in hidden text. */}
        {label === undefined ? <Text style={VISUALLY_HIDDEN}>{`, ${statusText}`}</Text> : null}
      </YStack>
    </XStack>
  );
}

/** Done: filled circle with a check. Active and pending: white circle with a grey ring and the step number. */
function StepperMarker({
  number,
  done,
  accent,
  track,
}: {
  number: number;
  done: boolean;
  accent: string;
  track: string;
}) {
  const d = STEPPER.marker;
  if (done) {
    return (
      <View width={d} height={d} borderRadius={d / 2} style={{ backgroundColor: accent }} ai="center" jc="center">
        <Svg width={d} height={d} viewBox="0 0 20 20">
          <Path
            d="M6.4 10.3 L8.7 12.6 L13.6 7.6"
            stroke="#fff"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </View>
    );
  }
  return (
    <View
      width={d}
      height={d}
      borderRadius={d / 2}
      borderWidth={STEPPER.border}
      style={{ borderColor: track }}
      backgroundColor="color1"
      ai="center"
      jc="center"
    >
      <Text fontSize={13} lineHeight="16px" fontWeight="600" color="color12">
        {number}
      </Text>
    </View>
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
