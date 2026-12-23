import { X } from '@tamagui/lucide-icons-2';
import { Image, type ImageProps } from 'expo-image';
import {
  isValidElement,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  AccessibilityInfo,
  AppState,
  Platform,
  Pressable,
  View as RNView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';
import { Text, View, XStack, YStack, type TextProps, type YStackProps } from 'tamagui';

import { Button, type ButtonProps } from '@/components/v2/button';
import { GlassSurface, LiquidView, useGlass, useLiquidPress } from '@/components/v2/glass';
import { haptic } from '@/components/v2/haptics';

const isWeb = Platform.OS === 'web';

const SERIF = Platform.select({
  web: 'ui-serif, Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

// Layout from the design (a 393 × 852 frame with a 54px status bar). Top offsets are from the
// safe-area inset; bottom ones from the bottom edge, closing up on phones shorter than the frame.
const FRAME_HEIGHT = 852;
const MIN_SQUEEZE = 0.75;
const MARGIN = 24;
const BARS_TOP = 4;
const CLOSE_TOP = 14;
const CLOSE_SIZE = 36;
const LABEL_TOP = 20;
/** The tap area starts here: under the close button and its hit area. */
const TAP_TOP = 58;
const TAP_BOTTOM = 212;
const TEXT_BOTTOM = 152;
const ACTION_BOTTOM = 104;
const ACTION_HEIGHT = 52;
const ACTION_GAP = 36;
const LINK_GAP = 16;
const TOP_SHADE = 200;
const BOTTOM_SHADE = 420;

const FADE_MS = 300;
const CHROME_MS = 180;
/** A press held this long hides the chrome and no longer counts as a tap. */
const HOLD_MS = 200;
/** A finger that travels further than this was a drag, not a tap. */
const TAP_SLOP = 12;

type Art = ImageProps['source'] | ReactElement;

export type StorySlide = {
  /** Unique within the story. */
  id: string;
  /** Full-bleed picture (an expo-image source, or any element). Decorative: the text carries the story. */
  image: Art;
  title: string;
  body?: string;
  /** Shows a white button under the text. */
  actionLabel?: string;
  /** Pressing the button. Defaults to `onClose`. */
  onAction?: () => void;
  /** Shows an underlined link under the button. */
  linkLabel?: string;
  onLink?: () => void;
  /** Time on screen, in ms. Defaults to the viewer's `duration`. */
  durationMs?: number;
};

export type StoryViewerProps = Omit<YStackProps, 'children'> & {
  slides: StorySlide[];
  /** One line under the progress bars, e.g. "Learn · what's a stop-loss?". Also names the story for screen readers. */
  label?: string;
  /** Time each slide stays, in ms. The last slide fills its bar, then waits. Default `5000`. */
  duration?: number;
  /** Holds the timer, e.g. while another screen or sheet covers the story. Tapping still works. */
  paused?: boolean;
  /** Slide to start on. Default `0`. */
  initialIndex?: number;
  /** Called when another slide shows, by tap, timer, key or screen-reader action. */
  onIndexChange?: (index: number) => void;
  /** The close button, a tap forward on the last slide, Escape, or a button without `onAction`. */
  onClose: () => void;
  /** Called once, when the last slide shows (straight away if the story starts on it). */
  onComplete?: () => void;
  /** Font for the titles. Defaults to a system serif. */
  titleFontFamily?: string;
  /** Font for everything else, e.g. "figtree" (a config font key). Defaults to the body font. */
  fontFamily?: string;
  /** Extra props for every title. */
  titleProps?: TextProps;
  /** Extra props for every body. */
  bodyProps?: TextProps;
  /** Extra props for every slide's button. */
  buttonProps?: Omit<ButtonProps, 'children' | 'onPress'>;
  closeLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  /** Position read before each slide. Default "2 of 3". */
  positionLabel?: (position: number, count: number) => string;
  /** Selection haptic when a tap changes the slide (native only; the timer stays silent). Default true. */
  haptics?: boolean;
  /**
   * Liquid Glass (iOS 26+): clear glass with the liquid press on the close button, and Button's own
   * on the slide's button. Defaults to the `GlassProvider` setting (on). Off on Android, web and
   * with Reduce Transparency.
   */
  glass?: boolean;
};

/**
 * Full-screen story: one story of 1..n slides, each a picture with a title, body and optional button
 * and link. Slides move on by themselves; tap right for the next, left for the previous, hold to
 * pause. It fills its parent and doesn't present itself: put it on a modal route or a full-screen
 * view. It never claims vertical pans, so a native swipe to dismiss keeps working.
 */
export function StoryViewer({
  slides,
  label,
  duration = 5000,
  paused = false,
  initialIndex = 0,
  onIndexChange,
  onClose,
  onComplete,
  titleFontFamily,
  fontFamily,
  titleProps,
  bodyProps,
  buttonProps,
  closeLabel = 'Close',
  previousLabel = 'Previous',
  nextLabel = 'Next',
  positionLabel = defaultPosition,
  haptics = true,
  glass,
  onLayout,
  ...rest
}: StoryViewerProps) {
  const count = slides.length;
  const last = Math.max(0, count - 1);
  const reducedMotion = useReducedMotion();
  const screenReader = useScreenReader();
  const appActive = useAppActive();
  // Read the context directly so this works without a SafeAreaProvider.
  const top = useContext(SafeAreaInsetsContext)?.top ?? 0;
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  const height = measured || (!isWeb && window.height) || FRAME_HEIGHT;
  const squeeze = Math.min(1, Math.max(MIN_SQUEEZE, height / FRAME_HEIGHT));

  // `turn` goes up on every move, a restart of the same slide included, and restarts the timer.
  const [view, setView] = useState(() => ({
    index: Math.min(last, Math.max(0, Math.floor(initialIndex))),
    turn: 0,
  }));
  const index = Math.min(view.index, last);
  const { turn } = view;
  // What the handlers go by, so two quick taps, or a tap as the timer ends, can't act on old state.
  const cursor = useRef(view);
  const [pressing, setPressing] = useState(false);
  const [held, setHeld] = useState(false);
  const [stopped, setStopped] = useState(false);
  // Slides mount once they are next, so their picture is loaded by the time it fades in, and then
  // stay: the ones below cover the black while the ones above fade.
  const [reach, setReach] = useState(index + 1);
  if (index + 1 > reach) setReach(index + 1);
  const [textHeight, setTextHeight] = useState(0);

  const slide = slides[index];
  const ms = Math.max(1, slide?.durationMs ?? duration);
  // Screen readers need their own time: no timer at all. Unknown (null) for a moment on native.
  const timed = screenReader !== true;
  const running =
    count > 0 && screenReader !== null && !paused && !pressing && !stopped && appActive;

  const say = (i: number) => {
    const s = slides[i];
    return [positionLabel(i + 1, count), s.title, s.body]
      .flatMap((part) => (part ? [/[.!?…]$/.test(part) ? part : `${part}.`] : []))
      .join(' ');
  };
  const show = (to: number) => {
    const from = cursor.current.index;
    cursor.current = { index: to, turn: cursor.current.turn + 1 };
    setView(cursor.current);
    if (to === from) return;
    onIndexChange?.(to);
    if (screenReader && !isWeb) AccessibilityInfo.announceForAccessibility(say(to));
  };
  const step = (by: 1 | -1, tap = false) => {
    const to = Math.min(cursor.current.index, last) + by;
    if (to > last) {
      onClose();
      return;
    }
    if (tap && haptics && to >= 0) haptic.selection();
    // Back on the first slide starts it again.
    show(Math.max(0, to));
  };

  // ── Timer (UI thread) ──
  const position = useSharedValue(index);
  const bar = useSharedValue(index);
  const fill = useSharedValue(0);
  const lap = useSharedValue('');

  const elapsed = useEffectEvent((ended: number) => {
    if (ended === cursor.current.turn && cursor.current.index < last) show(cursor.current.index + 1);
  });
  useEffect(() => {
    const onElapsed = (ended: number) => elapsed(ended);
    const key = `${turn}:${timed}`;
    scheduleOnUI(() => {
      'worklet';
      // Bar and fill change together here, so the new bar never flashes the old one's fill.
      let from = fill.get();
      if (lap.get() !== key) {
        lap.set(key);
        bar.set(index);
        from = timed ? 0 : 1;
        fill.set(from);
      }
      if (!running) cancelAnimation(fill);
      else if (from < 1) {
        fill.set(
          withTiming(
            1,
            // It's a clock, not a movement: Reduce Motion would end it at once.
            { duration: (1 - from) * ms, easing: Easing.linear, reduceMotion: ReduceMotion.Never },
            (finished) => {
              'worklet';
              if (finished) scheduleOnRN(onElapsed, turn);
            },
          ),
        );
      }
    });
  }, [index, turn, timed, running, ms, bar, fill, lap]);
  useEffect(() => () => cancelAnimation(fill), [fill]);

  useEffect(() => {
    position.set(
      reducedMotion ? index : withTiming(index, { duration: FADE_MS, easing: Easing.inOut(Easing.ease) }),
    );
  }, [index, reducedMotion, position]);

  const completed = useRef(false);
  const complete = useEffectEvent(() => onComplete?.());
  const atEnd = count > 0 && index === last;
  useEffect(() => {
    if (!atEnd || completed.current) return;
    completed.current = true;
    complete();
  }, [atEnd]);

  // ── Chrome ──
  const chrome = useSharedValue(1);
  useEffect(() => {
    chrome.set(withTiming(held ? 0 : 1, { duration: CHROME_MS }));
  }, [held, chrome]);
  const chromeStyle = useAnimatedStyle(() => ({ opacity: chrome.get() }));

  if (!slide) return null;

  const font = fontFamily as TextProps['fontFamily'];
  const reached = slides.slice(0, reach + 1);
  const hold = { onPressing: setPressing, onHeld: setHeld };
  const zones = (
    <>
      <TapZone label={previousLabel} style={styles.back} onTap={() => step(-1, true)} {...hold} />
      <TapZone label={nextLabel} style={styles.forward} onTap={() => step(1, true)} {...hold} />
    </>
  );
  const stage = [styles.stage, { top: top + TAP_TOP, bottom: TAP_BOTTOM * squeeze }];

  return (
    <YStack
      flex={1}
      width="100%"
      position="relative"
      overflow="hidden"
      backgroundColor="#000"
      {...(isWeb
        ? {
            role: 'group',
            'aria-roledescription': 'story',
            'aria-label': label,
            tabIndex: 0,
            outlineStyle: 'focus-visible:solid',
            outlineWidth: 'focus-visible:2px',
            outlineColor: 'focus-visible:blue8',
            outlineOffset: -2,
            onKeyDown: (e: any) => {
              if (e.key === 'ArrowRight') step(1);
              else if (e.key === 'ArrowLeft') step(-1);
              else if (e.key === 'Escape') onClose();
              else if (e.key === ' ' && e.target === e.currentTarget) setStopped((s) => !s);
              else return;
              e.preventDefault();
            },
          }
        : { onAccessibilityEscape: onClose })}
      {...(rest as YStackProps)}
      onLayout={(e) => {
        setMeasured(e.nativeEvent.layout.height);
        onLayout?.(e);
      }}
    >
      <View position="absolute" inset={0} pointerEvents="none" aria-hidden>
        {reached.map((s, i) => (
          <Picture key={s.id} at={i} position={position} image={s.image} current={i === index} />
        ))}
      </View>
      <Shade edge="top" height={TOP_SHADE} opacity={0.55} />
      {/* Grows with the text, so large text sizes stay readable. */}
      <Shade edge="bottom" height={Math.max(BOTTOM_SHADE * squeeze, textHeight + 260 * squeeze)} opacity={0.85} />

      {isWeb ? (
        <RNView style={stage}>{zones}</RNView>
      ) : (
        <RNView
          accessible
          accessibilityLabel={say(index)}
          accessibilityActions={[
            { name: 'activate' },
            { name: 'next', label: nextLabel },
            { name: 'previous', label: previousLabel },
            { name: 'close', label: closeLabel },
          ]}
          onAccessibilityAction={(e) => {
            const { actionName } = e.nativeEvent;
            if (actionName === 'close') onClose();
            else step(actionName === 'previous' ? -1 : 1);
          }}
          style={stage}
        >
          {zones}
        </RNView>
      )}

      {/* On the web the text itself is read; on native the area above speaks for it. */}
      <View
        position="absolute"
        inset={0}
        pointerEvents="box-none"
        aria-live={isWeb ? (running && timed ? 'off' : 'polite') : undefined}
      >
        {reached.map((s, i) => {
          const current = i === index;
          const hasAction = s.actionLabel != null;
          return (
            <Words key={s.id} at={i} position={position} current={current}>
              <YStack
                position="absolute"
                left={MARGIN}
                right={MARGIN}
                bottom={
                  hasAction ? ACTION_BOTTOM * squeeze + ACTION_HEIGHT + ACTION_GAP * squeeze : TEXT_BOTTOM * squeeze
                }
                gap={12}
                pointerEvents="none"
                aria-hidden={isWeb ? undefined : true}
                onLayout={(e) => {
                  const h = Math.ceil(e.nativeEvent.layout.height);
                  setTextHeight((tallest) => Math.max(tallest, h));
                }}
              >
                {isWeb ? <Text style={styles.srOnly}>{positionLabel(i + 1, count)}</Text> : null}
                <Text
                  role="heading"
                  aria-level={2}
                  fontFamily={(titleFontFamily ?? SERIF) as TextProps['fontFamily']}
                  fontSize={30}
                  lineHeight="34px"
                  fontWeight="600"
                  letterSpacing={-0.6}
                  color="#FFFFFF"
                  {...maxScale(1.3)}
                  {...titleProps}
                >
                  {s.title}
                </Text>
                {s.body ? (
                  <Text
                    fontFamily={font}
                    fontSize={16}
                    lineHeight="24px"
                    fontWeight="400"
                    color="rgba(255,255,255,0.82)"
                    {...maxScale(1.5)}
                    {...bodyProps}
                  >
                    {s.body}
                  </Text>
                ) : null}
              </YStack>

              {hasAction ? (
                <View position="absolute" left={MARGIN} right={MARGIN} bottom={ACTION_BOTTOM * squeeze}>
                  <Button
                    height={ACTION_HEIGHT}
                    borderRadius={2}
                    backgroundColor={'#FFFFFF hover:#F0F0F0' as any}
                    color={'#0F0F0F' as any}
                    haptics={haptics}
                    glass={glass}
                    {...buttonProps}
                    {...(current ? null : { tabIndex: -1 })}
                    onPress={s.onAction ?? onClose}
                    textProps={{
                      fontFamily: font,
                      fontSize: 16,
                      lineHeight: '20px',
                      fontWeight: '500',
                      ...maxScale(1.5),
                      ...buttonProps?.textProps,
                    }}
                  >
                    {s.actionLabel}
                  </Button>
                </View>
              ) : null}

              {s.linkLabel != null ? (
                <View
                  position="absolute"
                  left={MARGIN}
                  right={MARGIN}
                  bottom={0}
                  height={ACTION_BOTTOM * squeeze - LINK_GAP}
                  ai="center"
                  pointerEvents="box-none"
                >
                  <Text
                    role="link"
                    tabIndex={current ? 0 : -1}
                    onPress={s.onLink}
                    onKeyDown={(e: any) => {
                      if (e.key !== 'Enter') return;
                      e.preventDefault();
                      s.onLink?.();
                    }}
                    hitSlop={{ top: 14, bottom: 14, left: 16, right: 16 }}
                    fontFamily={font}
                    fontSize={14}
                    lineHeight="18px"
                    fontWeight="500"
                    textAlign="center"
                    textDecorationLine="underline"
                    color="rgba(255,255,255,0.9)"
                    opacity="press:0.6"
                    cursor="pointer"
                    userSelect="none"
                    outlineStyle="focus-visible:solid"
                    outlineWidth="focus-visible:2px"
                    outlineColor="focus-visible:blue8"
                    outlineOffset={4}
                    {...maxScale(1.5)}
                  >
                    {s.linkLabel}
                  </Text>
                </View>
              ) : null}
            </Words>
          );
        })}
      </View>

      <Animated.View pointerEvents="none" aria-hidden style={[styles.header, { top: top + BARS_TOP }, chromeStyle]}>
        <XStack gap={4}>
          {slides.map((s, i) => (
            <Bar key={s.id} at={i} bar={bar} fill={fill} still={reducedMotion} />
          ))}
        </XStack>
        {label ? (
          <Text
            position="absolute"
            top={LABEL_TOP - BARS_TOP}
            left={0}
            right={CLOSE_SIZE + 12}
            numberOfLines={1}
            fontFamily={font}
            fontSize={13}
            lineHeight="16px"
            fontWeight="500"
            color="rgba(255,255,255,0.85)"
            {...maxScale(1.4)}
          >
            {label}
          </Text>
        ) : null}
      </Animated.View>
      <CloseButton
        top={top + CLOSE_TOP}
        label={closeLabel}
        glass={glass}
        hidden={held}
        chromeStyle={chromeStyle}
        onPress={onClose}
      />
    </YStack>
  );
}

const defaultPosition = (position: number, count: number) => `${position} of ${count}`;

type PressEvent = { nativeEvent: { pageX: number; pageY: number } };

/** Caps how far a text grows with the system text size, so the slide still fits. */
const maxScale = (max: number) => (isWeb ? null : { maxFontSizeMultiplier: max });

/** One side of the picture: a tap moves, a hold pauses and is not a tap. */
function TapZone({
  label,
  style,
  onTap,
  onPressing,
  onHeld,
}: {
  label: string;
  style: object;
  onTap: () => void;
  onPressing: (pressing: boolean) => void;
  onHeld: (held: boolean) => void;
}) {
  const start = useRef({ x: 0, y: 0 });
  return (
    <Pressable
      // On native the element around the zones is the one screen readers stop on.
      {...(isWeb
        ? ({ role: 'button', 'aria-label': label } as const)
        : ({ accessible: false, importantForAccessibility: 'no' } as const))}
      style={[styles.zone, style]}
      delayLongPress={HOLD_MS}
      onPressIn={(e: PressEvent) => {
        start.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
        onPressing(true);
      }}
      // Having this also keeps a held press from firing onPress on release.
      onLongPress={() => onHeld(true)}
      onPressOut={() => {
        onPressing(false);
        onHeld(false);
      }}
      onPress={(e: PressEvent) => {
        const dx = e.nativeEvent.pageX - start.current.x;
        const dy = e.nativeEvent.pageY - start.current.y;
        // A key press on the web has no position.
        if (!isWeb && Math.hypot(dx, dy) > TAP_SLOP) return;
        onTap();
      }}
    />
  );
}

// ── Layers ───────────────────────────────────────────────────────

/**
 * Pictures stack in order and only ever fade over the one below, which stays solid. So a crossfade,
 * forward, back or interrupted half way, never lets the black through.
 */
function Picture({
  at,
  position,
  image,
  current,
}: {
  at: number;
  position: SharedValue<number>;
  image: Art;
  current: boolean;
}) {
  const style = useAnimatedStyle(() => ({
    opacity: at === 0 ? 1 : Math.min(1, Math.max(0, position.get() - at + 1)),
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      {isValidElement(image) ? (
        image
      ) : (
        <Image
          source={image as ImageProps['source']}
          contentFit="cover"
          priority={current ? 'high' : 'normal'}
          style={StyleSheet.absoluteFill}
        />
      )}
    </Animated.View>
  );
}

/** A slide's text, button and link: fades out as the next one's fade in. */
function Words({
  at,
  position,
  current,
  children,
}: {
  at: number;
  position: SharedValue<number>;
  current: boolean;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - Math.abs(position.get() - at)) }));
  return (
    <Animated.View
      pointerEvents={current ? 'box-none' : 'none'}
      aria-hidden={!current}
      importantForAccessibility={current ? 'auto' : 'no-hide-descendants'}
      style={[StyleSheet.absoluteFill, style]}
    >
      {children}
    </Animated.View>
  );
}

function Shade({ edge, height, opacity }: { edge: 'top' | 'bottom'; height: number; opacity: number }) {
  const id = `story-shade-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <View
      position="absolute"
      left={0}
      right={0}
      {...(edge === 'top' ? { top: 0 } : { bottom: 0 })}
      height={height}
      pointerEvents="none"
      aria-hidden
    >
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity={edge === 'top' ? opacity : 0} />
            <Stop offset="1" stopColor="#000" stopOpacity={edge === 'top' ? 0 : opacity} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

// ── Chrome ───────────────────────────────────────────────────────

/** Finished bars are full and the current one fills. Under Reduce Motion it is full straight away. */
function Bar({
  at,
  bar,
  fill,
  still,
}: {
  at: number;
  bar: SharedValue<number>;
  fill: SharedValue<number>;
  still: boolean;
}) {
  const style = useAnimatedStyle(() => {
    const now = bar.get();
    const done = at < now ? 1 : at > now ? 0 : still ? 1 : fill.get();
    return { transform: [{ translateX: `${(done - 1) * 100}%` }] };
  });
  return (
    <View flex={1} height={3} borderRadius={2} overflow="hidden" backgroundColor="rgba(255,255,255,0.3)">
      <Animated.View style={[styles.fill, style]} />
    </View>
  );
}

function CloseButton({
  top,
  label,
  glass,
  hidden,
  chromeStyle,
  onPress,
}: {
  top: number;
  label: string;
  glass?: boolean;
  hidden: boolean;
  chromeStyle: ReturnType<typeof useAnimatedStyle>;
  onPress: () => void;
}) {
  const glassOn = useGlass(glass);
  const liquid = useLiquidPress(glassOn);
  const radius = CLOSE_SIZE / 2;
  const surface = {
    position: 'absolute',
    top,
    right: MARGIN,
    width: CLOSE_SIZE,
    height: CLOSE_SIZE,
    borderRadius: radius,
    role: 'button',
    'aria-label': label,
    tabIndex: 0,
    onPress,
    onKeyDown: (e: any) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      onPress();
    },
    cursor: 'pointer',
    hitSlop: 8,
    outlineStyle: 'focus-visible:solid',
    outlineWidth: 'focus-visible:2px',
    outlineColor: 'focus-visible:blue8',
    outlineOffset: 2,
  } as const;
  const icon = (
    <Animated.View aria-hidden pointerEvents="none" style={[styles.close, chromeStyle]}>
      {/* 1.5 on lucide's 24px grid is 1.125px at this size. */}
      <X size={18} color="white" strokeWidth={1.5} />
    </Animated.View>
  );

  if (glassOn) {
    return (
      <GestureDetector gesture={liquid.gesture}>
        <LiquidView {...surface} style={liquid.style} onLayout={liquid.onLayout}>
          {/* Glass breaks inside a fading parent, so it dissolves by itself. */}
          <GlassSurface enabled radius={radius} variant={hidden ? 'none' : 'clear'} animate colorScheme="dark" />
          <Animated.View
            aria-hidden
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { borderRadius: radius }, liquid.glowStyle]}
          >
            <View flex={1} borderRadius={radius} backgroundColor="white" opacity={0.14} />
          </Animated.View>
          {icon}
        </LiquidView>
      </GestureDetector>
    );
  }
  return (
    <View {...surface} opacity="press:0.7">
      {icon}
    </View>
  );
}

// ── Environment ──────────────────────────────────────────────────

/** Null until known. Browsers don't tell, so false there. */
function useScreenReader(): boolean | null {
  const [on, setOn] = useState<boolean | null>(isWeb ? false : null);
  useEffect(() => {
    if (isWeb) return;
    let live = true;
    AccessibilityInfo.isScreenReaderEnabled().then(
      (value) => live && setOn(value),
      () => live && setOn(false),
    );
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return on;
}

/** False while the app is in the background or the browser tab is hidden. */
function useAppActive() {
  const [active, setActive] = useState(true);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => setActive(state === 'active'));
    return () => sub?.remove();
  }, []);
  return active;
}

const styles = StyleSheet.create({
  stage: { position: 'absolute', left: 0, right: 0 },
  zone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    ...(isWeb
      ? ({ cursor: 'pointer', userSelect: 'none', WebkitTouchCallout: 'none', outlineOffset: -2 } as object)
      : null),
  },
  back: { left: 0, width: '33%' },
  forward: { left: '33%', right: 0 },
  header: { position: 'absolute', left: MARGIN, right: MARGIN },
  fill: { width: '100%', height: '100%', borderRadius: 2, backgroundColor: '#FFFFFF' },
  close: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: CLOSE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
