import { ChevronLeft, ChevronRight } from '@tamagui/lucide-icons-2';
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
  type WithSpringConfig,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { GlassSurface, LiquidView, glassRadius, glassTint, useGlass, useLiquidPress } from '@/components/v2/glass';
import { haptic } from '@/components/v2/haptics';
import { View, XStack, YStack, type ViewProps, type XStackProps, type YStackProps } from 'tamagui';

const SPRING: WithSpringConfig = { damping: 32, stiffness: 260, mass: 1 };
const FLING_VELOCITY = 500;
/** Fraction of a slide to drag before letting go advances it. */
const DRAG_THRESHOLD = 0.25;

/** Keyboard-only focus ring (web). */
const FOCUS_RING = {
  outlineStyle: 'focus-visible:solid',
  outlineWidth: 'focus-visible:2px',
  outlineColor: 'focus-visible:blue8',
  outlineOffset: 2,
} as const;

function mod(n: number, m: number) {
  'worklet';
  return ((n % m) + m) % m;
}

/** Signed distance from `position` to slide `i`, taking the short way round when looping. */
function distance(i: number, position: number, count: number, loop: boolean) {
  'worklet';
  if (!loop || count < 2) return i - position;
  return mod(i - position + count / 2, count) - count / 2;
}

// ── Hook ─────────────────────────────────────────────────────────

export type UseCarouselOptions = {
  /** Controlled index. Pair with `onIndexChange`. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Wrap around at both ends. */
  loop?: boolean;
  /** Advance every N milliseconds. Pauses while dragging, hovering or focused, and never runs with reduced motion. */
  autoPlay?: number | false;
  /** Spring used when moving between slides. */
  spring?: WithSpringConfig;
  /**
   * Selection haptic when a swipe, arrow, dot or key lands on a new slide (native
   * only; autoplay stays silent). Defaults to true.
   */
  haptics?: boolean;
};

export type CarouselController = {
  index: number;
  count: number;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  canNext: boolean;
  canPrev: boolean;
  isPlaying: boolean;
  play: () => void;
  pause: () => void;
  loop: boolean;
  /** Live position in slides (1.5 = halfway from slide 1 to 2). Unbounded when looping. */
  progress: SharedValue<number>;
  /** Used by the Carousel parts. */
  _internal: {
    setCount: (count: number) => void;
    setDragging: (dragging: boolean) => void;
    setHovered: (hovered: boolean) => void;
    setFocused: (focused: boolean) => void;
    moveTo: (position: number) => void;
    /** True while autoplay is actually advancing (screen readers then skip live updates). */
    autoPlaying: boolean;
  };
};

/** Creates a carousel controller. Pass it to `<Carousel carousel={...}>`. */
export function useCarousel({
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  loop: loopProp = false,
  autoPlay = false,
  spring = SPRING,
  haptics = true,
}: UseCarouselOptions = {}): CarouselController {
  const [count, setCount] = useState(0);
  const [innerIndex, setInnerIndex] = useState(defaultIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Bumped on every move so a rejected or unchanged index still springs back.
  const [move, setMove] = useState(0);
  const reducedMotion = useReducedMotion();

  const loop = loopProp && count > 1;
  const rawIndex = indexProp ?? innerIndex;
  const index = count > 0 ? Math.min(Math.max(rawIndex, 0), count - 1) : rawIndex;

  const progress = useSharedValue(index);
  // Positions are unbounded when looping, so 5 → 0 can keep moving forward to 6.
  const target = useRef(index);
  const requested = useRef(index);

  // Stable between slide changes, so Carousel.Content's pan gesture can call it directly.
  const moveTo = useCallback(
    (position: number, feedback = true) => {
      if (count === 0) return;
      const next = loop ? position : Math.min(Math.max(position, 0), count - 1);
      const nextIndex = mod(next, count);
      requested.current = next;
      setMove((m) => m + 1);
      if (nextIndex === index) return;
      if (feedback && haptics) haptic.selection();
      if (indexProp === undefined) setInnerIndex(nextIndex);
      onIndexChange?.(nextIndex);
    },
    [count, loop, index, indexProp, haptics, onIndexChange],
  );

  const springRef = useRef(spring);
  useEffect(() => {
    springRef.current = spring;
  });
  const reducedRef = useRef(reducedMotion);
  useEffect(() => {
    reducedRef.current = reducedMotion;
  });

  useEffect(() => {
    if (count === 0) return;
    const wanted = requested.current;
    const to =
      mod(wanted, count) === index && (loop || wanted === index)
        ? wanted
        : loop
          ? target.current + distance(index, target.current, count, true)
          : index;
    target.current = to;
    requested.current = to;
    // Reduced motion: jump straight to the slide.
    progress.set(reducedRef.current ? to : withSpring(to, springRef.current));
  }, [index, move, count, loop, progress]);

  const next = () => moveTo(target.current + 1);
  const prev = () => moveTo(target.current - 1);
  const goTo = (i: number) =>
    moveTo(loop ? target.current + distance(i, target.current, count, true) : i);

  const canNext = loop || index < count - 1;
  const canPrev = loop || index > 0;

  // Autoplay advances without a haptic.
  const nextRef = useRef(() => moveTo(target.current + 1, false));
  useEffect(() => {
    nextRef.current = () => moveTo(target.current + 1, false);
  });
  const running =
    !!autoPlay && isPlaying && !dragging && !hovered && !focused && !reducedMotion && canNext;
  useEffect(() => {
    if (!running || !autoPlay) return;
    const timer = setTimeout(() => nextRef.current(), autoPlay);
    return () => clearTimeout(timer);
  }, [running, autoPlay, index, move]);

  return {
    index,
    count,
    next,
    prev,
    goTo,
    canNext,
    canPrev,
    isPlaying: !!autoPlay && isPlaying,
    play: () => setIsPlaying(true),
    pause: () => setIsPlaying(false),
    loop,
    progress,
    _internal: { setCount, setDragging, setHovered, setFocused, moveTo, autoPlaying: running },
  };
}

const CarouselContext = createContext<CarouselController | null>(null);

/** Reads the surrounding carousel, for building your own controls. */
export function useCarouselContext(): CarouselController {
  const ctx = useContext(CarouselContext);
  if (!ctx) throw new Error('Carousel parts must be rendered inside <Carousel>.');
  return ctx;
}

// ── Root ─────────────────────────────────────────────────────────

export type CarouselProps = Omit<YStackProps, keyof UseCarouselOptions> &
  UseCarouselOptions & {
    /** Controller from `useCarousel`. When set, the other carousel options are ignored. */
    carousel?: CarouselController;
  };

function CarouselRoot({
  carousel,
  index,
  defaultIndex,
  onIndexChange,
  loop,
  autoPlay,
  spring,
  haptics,
  children,
  ...rest
}: CarouselProps) {
  const own = useCarousel(
    carousel ? {} : { index, defaultIndex, onIndexChange, loop, autoPlay, spring, haptics }
  );
  const controller = carousel ?? own;
  const { setHovered, setFocused } = controller._internal;

  return (
    <CarouselContext.Provider value={controller}>
      <YStack
        role="group"
        aria-roledescription="carousel"
        width="100%"
        gap="4"
        // Touch also fires enter events, and would leave autoplay paused after a tap.
        onPointerEnter={(e: any) => {
          if ((e.pointerType ?? e.nativeEvent?.pointerType) === 'mouse') setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        // Keyboard or screen-reader focus anywhere inside pauses autoplay (web; focus events bubble).
        onFocus={() => setFocused(true)}
        onBlur={(e: any) => {
          const next = e?.relatedTarget;
          if (next && e.currentTarget?.contains?.(next)) return;
          setFocused(false);
        }}
        {...rest}
      >
        {children}
      </YStack>
    </CarouselContext.Provider>
  );
}

// ── Content ──────────────────────────────────────────────────────

export type CarouselEffect = 'slide' | 'fade' | 'scale';

export type CarouselContentProps = Omit<ViewProps, 'children'> & {
  /** One child per slide. */
  children: ReactNode;
  effect?: CarouselEffect;
  /** Slide width as a fraction of the carousel. Below 1, the neighbours peek in. */
  slideSize?: number;
  /** Pixels between slides. */
  slideGap?: number;
  /** Set to false to only move with controls. */
  draggable?: boolean;
};

function CarouselContent({
  children,
  effect = 'slide',
  slideSize = 1,
  slideGap = 0,
  draggable = true,
  ...rest
}: CarouselContentProps) {
  const { index, count, loop, next, prev, goTo, progress, _internal } = useCarouselContext();
  const { setCount, setDragging, moveTo, autoPlaying } = _internal;
  const slides = Children.toArray(children);
  const slideCount = slides.length;

  useEffect(() => setCount(slideCount), [setCount, slideCount]);

  const width = useSharedValue(0);
  const dragStart = useSharedValue(0);

  // No ref here: the React Compiler treats gesture callbacks as render-time code.
  const settle = useCallback((position: number) => moveTo(position), [moveTo]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .enabled(draggable && slideCount > 1)
        .activeOffsetX([-10, 10])
        .failOffsetY([-12, 12])
        .onStart(() => {
          dragStart.set(progress.get());
          scheduleOnRN(setDragging, true);
        })
        .onUpdate((e) => {
          const page = width.get() * slideSize + slideGap;
          if (page <= 0) return;
          const raw = dragStart.get() - e.translationX / page;
          const bounded = loop ? raw : Math.min(Math.max(raw, 0), slideCount - 1);
          // Resist past the first and last slide.
          progress.set(bounded + (raw - bounded) * 0.3);
        })
        .onEnd((e) => {
          const from = Math.round(dragStart.get());
          const moved = progress.get() - from;
          const direction = Math.sign(moved);
          const advance =
            Math.abs(e.velocityX) > FLING_VELOCITY
              ? // A flick back the other way cancels.
                Math.sign(-e.velocityX) === direction
              : Math.abs(moved) > DRAG_THRESHOLD;
          scheduleOnRN(settle, advance ? from + direction : from);
        })
        .onFinalize((_e, success) => {
          // Cancelled mid-drag: rest on the nearest slide.
          if (!success && progress.get() % 1 !== 0) {
            scheduleOnRN(settle, Math.round(progress.get()));
          }
          scheduleOnRN(setDragging, false);
        }),
    [draggable, slideCount, slideSize, slideGap, loop, progress, width, dragStart, settle, setDragging]
  );

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        overflow="hidden"
        cursor={draggable ? 'grab' : undefined}
        userSelect={draggable ? 'none' : undefined}
        tabIndex={0}
        role="group"
        aria-label="Slides"
        // Announce slide changes the user makes, but not ones autoplay makes.
        aria-live={autoPlaying ? 'off' : 'polite'}
        {...FOCUS_RING}
        onLayout={(e) => width.set(e.nativeEvent.layout.width)}
        onKeyDown={(e: any) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'ArrowRight') next();
          else if (e.key === 'ArrowLeft') prev();
          else if (e.key === 'Home') goTo(0);
          else if (e.key === 'End') goTo(Math.max(count - 1, 0));
          else return;
          e.preventDefault();
        }}
        {...rest}
      >
        <XStack gap={slideGap} marginHorizontal={`${((1 - slideSize) / 2) * 100}%`}>
          {slides.map((slide, i) => (
            <CarouselSlide
              key={isValidElement(slide) && slide.key != null ? slide.key : i}
              i={i}
              count={count || slideCount}
              active={i === index}
              loop={loop}
              progress={progress}
              effect={effect}
              gap={slideGap}
            >
              {slide}
            </CarouselSlide>
          ))}
        </XStack>
      </View>
    </GestureDetector>
  );
}

type SlideContextValue = {
  index: number;
  isActive: boolean;
  /** 0 when centred, -1 one slide to the left, 1 one slide to the right. */
  offset: SharedValue<number>;
};
const SlideContext = createContext<SlideContextValue | null>(null);

/** Inside a slide: its index, and a live `offset` to drive parallax and other effects. */
export function useCarouselSlide(): SlideContextValue {
  const ctx = useContext(SlideContext);
  if (!ctx) throw new Error('useCarouselSlide must be used inside a Carousel slide.');
  return ctx;
}

function CarouselSlide({
  i,
  count,
  active,
  loop,
  progress,
  effect,
  gap,
  children,
}: {
  i: number;
  count: number;
  active: boolean;
  loop: boolean;
  progress: SharedValue<number>;
  effect: CarouselEffect;
  gap: number;
  children: ReactNode;
}) {
  const ref = useRef<any>(null);
  const offset = useDerivedValue(() => distance(i, progress.get(), count, loop));

  // Keep keyboard focus out of off-screen slides on web.
  useEffect(() => {
    if (Platform.OS === 'web' && ref.current) ref.current.inert = !active;
  }, [active]);

  const style = useAnimatedStyle(() => {
    const d = offset.get();
    const away = Math.min(Math.abs(d), 1);
    // Slides sit in a row, so shift from slot `i` to where this one belongs.
    const shift = (effect === 'fade' ? 0 : d) - i;
    return {
      opacity: effect === 'fade' ? 1 - away : effect === 'scale' ? 1 - away * 0.5 : 1,
      transform: [
        { translateX: `${shift * 100}%` as const },
        { translateX: shift * gap },
        { scale: effect === 'scale' ? 1 - away * 0.12 : 1 },
      ],
    };
  });

  const value = useMemo(() => ({ index: i, isActive: active, offset }), [i, active, offset]);

  return (
    <SlideContext.Provider value={value}>
      <Animated.View
        ref={ref}
        role="group"
        aria-label={`Slide ${i + 1} of ${count}`}
        aria-hidden={!active}
        pointerEvents={active ? 'auto' : 'none'}
        style={[{ width: '100%', flexShrink: 0 }, style]}
      >
        {children}
      </Animated.View>
    </SlideContext.Provider>
  );
}

// ── Dots ─────────────────────────────────────────────────────────

export type CarouselDotsProps = Omit<XStackProps, 'children'> & {
  /** Dot diameter in px. */
  dotSize?: number;
  /** Width of the active pill in px. */
  activeWidth?: number;
  dotGap?: number;
  dotColor?: ViewProps['backgroundColor'];
  activeColor?: ViewProps['backgroundColor'];
};

function CarouselDots({
  dotSize = 6,
  activeWidth = 18,
  dotGap = 6,
  dotColor = 'color6',
  activeColor = 'color12',
  ...rest
}: CarouselDotsProps) {
  const { count, index, goTo, loop, progress } = useCarouselContext();

  return (
    <XStack
      role="group"
      aria-label="Choose slide"
      ai="center"
      jc="center"
      minHeight={dotSize + 16}
      {...rest}
    >
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          role="button"
          aria-label={`Go to slide ${i + 1} of ${count}`}
          aria-current={i === index ? 'true' : undefined}
          tabIndex={0}
          paddingVertical={8}
          paddingHorizontal={dotGap / 2}
          borderRadius={999}
          cursor="pointer"
          {...FOCUS_RING}
          outlineOffset={-2}
          onPress={() => goTo(i)}
          onKeyDown={(e: any) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            goTo(i);
          }}
        >
          <Dot
            i={i}
            count={count}
            loop={loop}
            progress={progress}
            size={dotSize}
            activeWidth={activeWidth}
            color={dotColor}
            activeColor={activeColor}
          />
        </View>
      ))}
    </XStack>
  );
}

function Dot({
  i,
  count,
  loop,
  progress,
  size,
  activeWidth,
  color,
  activeColor,
}: {
  i: number;
  count: number;
  loop: boolean;
  progress: SharedValue<number>;
  size: number;
  activeWidth: number;
  color: ViewProps['backgroundColor'];
  activeColor: ViewProps['backgroundColor'];
}) {
  const active = useDerivedValue(() =>
    Math.max(0, 1 - Math.abs(distance(i, progress.get(), count, loop)))
  );
  const widthStyle = useAnimatedStyle(() => ({
    width: size + (activeWidth - size) * active.get(),
  }));
  const fillStyle = useAnimatedStyle(() => ({ opacity: active.get() }));

  return (
    <Animated.View
      aria-hidden
      style={[{ height: size, borderRadius: size / 2, overflow: 'hidden' }, widthStyle]}
    >
      <View position="absolute" inset={0} backgroundColor={color} />
      <Animated.View style={[{ flex: 1 }, fillStyle]}>
        <View flex={1} backgroundColor={activeColor} />
      </Animated.View>
    </Animated.View>
  );
}

// ── Prev / Next ──────────────────────────────────────────────────

/** Liquid Glass press highlight on the grey fill: the icon color at this opacity, at full press. */
const GLOW = 0.05;

export type CarouselButtonProps = ViewProps & {
  /**
   * Liquid Glass (iOS 26+) over the same grey fill, with the liquid press: the button swells under
   * the finger, leans after it while held and springs back on release. Off while disabled. Defaults
   * to the `GlassProvider` setting (on). Off on Android, web and with Reduce Transparency.
   */
  glass?: boolean;
};

function ControlButton({
  disabled,
  onMove,
  glass,
  children,
  ...rest
}: CarouselButtonProps & { disabled: boolean; onMove: () => void }) {
  const glassOn = useGlass(glass);
  const liquid = useLiquidPress(glassOn && !disabled);
  const radius = glassRadius(rest.borderRadius, 18, rest.height, 36);
  const surface = {
    role: 'button',
    'aria-disabled': disabled,
    tabIndex: disabled ? -1 : 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    ai: 'center',
    jc: 'center',
    ...FOCUS_RING,
    opacity: disabled ? 0.4 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
    onPress: disabled ? undefined : onMove,
    onKeyDown: (e: any) => {
      if (disabled || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      onMove();
    },
  } as const;
  const glassLayer = (
    <GlassSurface
      enabled={glassOn && !disabled}
      radius={radius}
      tint={glassTint(rest.backgroundColor, 'color3')}
    />
  );

  if (liquid.enabled) {
    // The liquid press replaces the press fill; the whole button moves on the UI thread.
    const { style, onLayout, ...props } = rest;
    return (
      <GestureDetector gesture={liquid.gesture}>
        <LiquidView
          {...surface}
          backgroundColor="color3"
          {...props}
          style={[style, liquid.style]}
          onLayout={(e: any) => {
            liquid.onLayout(e);
            onLayout?.(e);
          }}
        >
          {glassLayer}
          <Animated.View
            aria-hidden
            pointerEvents="none"
            style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius }, liquid.glowStyle]}
          >
            <View flex={1} borderRadius={radius} backgroundColor="color12" opacity={GLOW} />
          </Animated.View>
          {children}
        </LiquidView>
      </GestureDetector>
    );
  }

  return (
    <View {...surface} backgroundColor="color3 hover:color4 press:color5" {...rest}>
      {glassLayer}
      {children}
    </View>
  );
}

function CarouselPrev({ children, ...rest }: CarouselButtonProps) {
  const { canPrev, prev } = useCarouselContext();
  return (
    <ControlButton aria-label="Previous slide" disabled={!canPrev} onMove={prev} {...rest}>
      {children ?? <ChevronLeft size={18} color="color12" aria-hidden />}
    </ControlButton>
  );
}

function CarouselNext({ children, ...rest }: CarouselButtonProps) {
  const { canNext, next } = useCarouselContext();
  return (
    <ControlButton aria-label="Next slide" disabled={!canNext} onMove={next} {...rest}>
      {children ?? <ChevronRight size={18} color="color12" aria-hidden />}
    </ControlButton>
  );
}

export const Carousel = Object.assign(CarouselRoot, {
  Content: CarouselContent,
  Dots: CarouselDots,
  Prev: CarouselPrev,
  Next: CarouselNext,
});
