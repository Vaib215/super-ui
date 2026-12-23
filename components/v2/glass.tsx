import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, type LayoutChangeEvent } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { View, useTheme, useThemeName } from 'tamagui';

/**
 * Shared Liquid Glass for v2 components (iOS 26+, via expo-glass-effect). A component that
 * supports it takes a `glass` prop (default on) and adds a `<GlassSurface>` behind its content.
 * The glass is off, and the component renders exactly as before, on Android, web, iOS before 26,
 * and while Reduce Transparency is on. `<GlassProvider enabled={false}>` turns it off app-wide;
 * a component's own `glass` prop wins over the provider.
 */

const GlassContext = createContext(true);

export type GlassProviderProps = {
  /** Default for every v2 component's `glass` prop inside. Default `true`. */
  enabled?: boolean;
  children?: ReactNode;
};

/** Sets the app-wide default for v2 Liquid Glass, e.g. `<GlassProvider enabled={false}>`. */
export function GlassProvider({ enabled = true, children }: GlassProviderProps) {
  return <GlassContext.Provider value={enabled}>{children}</GlassContext.Provider>;
}

let supported: boolean | undefined;

/** True on iOS 26+ where the Liquid Glass API is there. Always false on Android and web. */
export function glassSupported() {
  if (supported === undefined) {
    if (Platform.OS !== 'ios') supported = false;
    else {
      try {
        // Some iOS 26 betas report Liquid Glass but lack the API and crash on use.
        supported = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
      } catch {
        // A build without the ExpoGlassEffect native module.
        supported = false;
      }
    }
  }
  return supported;
}

// Reduce Transparency, read once and then followed. `null` until the first answer, which keeps the
// glass off rather than flashing it on for someone who turned it off.
let reduceTransparency: boolean | null = null;
let watching = false;
const listeners = new Set<() => void>();

function setReduceTransparency(on: boolean) {
  if (on === reduceTransparency) return;
  reduceTransparency = on;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!watching && glassSupported()) {
    watching = true;
    AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduceTransparency);
    AccessibilityInfo.isReduceTransparencyEnabled().then(setReduceTransparency, () => setReduceTransparency(false));
  }
  return () => {
    listeners.delete(listener);
  };
}

const readReduceTransparency = () => reduceTransparency;
const readServerReduceTransparency = () => null;

/**
 * Whether a component should draw glass: its own `glass` prop, else the `GlassProvider` default
 * (on), and only on iOS 26+ with Reduce Transparency off.
 */
export function useGlass(glass?: boolean): boolean {
  const fallback = useContext(GlassContext);
  const reduced = useSyncExternalStore(subscribe, readReduceTransparency, readServerReduceTransparency);
  return (glass ?? fallback) && reduced === false && glassSupported();
}

export type GlassSurfaceProps = {
  /** From `useGlass()`. When false nothing is rendered, so the component looks exactly as without glass. */
  enabled: boolean;
  /** The surface's corner radius: half the height for a capsule (not 999). Default 0. */
  radius?: number;
  /** The surface's border width. The glass sits inside the border, so its corners shrink by this much. */
  inset?: number;
  /** Tint, usually the surface's fill: a theme key (`color1`, `white1`) or a color. */
  tint?: string;
  /**
   * `regular` for controls on the page, `clear` over photos and video, `none` for no glass (with
   * `animate`, going to and from `none` materializes the glass). Default `regular`.
   */
  variant?: 'regular' | 'clear' | 'none';
  /** Animate changes of `variant`. */
  animate?: boolean;
  /**
   * UIKit's own glass press response. It only sees touches that land on the glass itself, so under
   * React Native content it rarely fires: pressable surfaces use `useLiquidPress` instead.
   */
  interactive?: boolean;
  /** Light or dark glass. Defaults to the Tamagui theme. */
  colorScheme?: 'light' | 'dark';
};

/**
 * Liquid Glass filling its parent, behind the parent's content: render it as the first child of
 * the surface. It is absolutely positioned, so it never changes layout, and the parent keeps its
 * fill, border, shadow and press handlers. Renders nothing when `enabled` is false.
 */
export function GlassSurface({ enabled, ...rest }: GlassSurfaceProps) {
  return enabled ? <GlassLayer {...rest} /> : null;
}

function GlassLayer({
  radius = 0,
  inset = 0,
  tint,
  variant = 'regular',
  animate = false,
  interactive = false,
  colorScheme,
}: Omit<GlassSurfaceProps, 'enabled'>) {
  const theme = useTheme();
  const dark = useThemeName().startsWith('dark');
  return (
    <GlassView
      aria-hidden
      accessible={false}
      // Interactive glass needs the touches to respond; the parent still gets the press.
      pointerEvents={interactive ? 'auto' : 'none'}
      glassEffectStyle={animate ? { style: variant, animate: true } : variant}
      tintColor={tint ? resolveColor(theme, tint) : undefined}
      isInteractive={interactive}
      colorScheme={colorScheme ?? (dark ? 'dark' : 'light')}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: Math.max(0, radius - inset),
      }}
    />
  );
}

/**
 * Tint for `GlassSurface` when a caller can override the surface's `backgroundColor` through props:
 * their resting color if given (without any `hover:` / `press:` clauses), else the default. Untinted
 * light glass over a dark custom fill would turn the surface grey. A color that isn't a string
 * can't be read here, so it gets no tint.
 */
export function glassTint(backgroundColor: unknown, fallback: string): string | undefined {
  if (backgroundColor == null) return fallback;
  if (typeof backgroundColor !== 'string') return undefined;
  const resting = backgroundColor.replace(/(^|\s)\$?[\w-]+:(?:[^\s(]*\([^)]*\)|\S+)/g, ' ').trim();
  return resting || fallback;
}

/**
 * Radius for `GlassSurface` when a caller can override the surface's `borderRadius` (and height)
 * through props: their number if given, else the default, capped at half the height so a 999
 * pill stays a capsule.
 */
export function glassRadius(borderRadius: unknown, fallback: number, height: unknown, fallbackHeight: number) {
  const r = typeof borderRadius === 'number' ? borderRadius : fallback;
  const h = typeof height === 'number' ? height : fallbackHeight;
  return Math.min(r, h / 2);
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

// ── Liquid press ──
// iOS 26 glass controls respond to touch like a liquid: they swell under the finger, lean a few
// points after it while held (and no further: a rubber band), and spring back with a little wobble
// on release. UIKit's interactive glass never sees touches that land on React Native content above
// it, so v2 drives the response itself, on the UI thread, from a gesture that never activates: the
// press still goes to the component's own onPress, and a parent ScrollView still scrolls (which
// cancels the response).

/** Points a surface swells by on each side when pressed, up to LIQUID_MAX_SCALE. */
const LIQUID_GROW = 4;
const LIQUID_MAX_SCALE = 1.12;
/** Points a held surface can lean toward the finger along x and y before the rubber band holds it. */
const LIQUID_REACH_X = 6;
const LIQUID_REACH_Y = 3;
const LIQUID_IN = { damping: 16, stiffness: 420, mass: 0.6 };
const LIQUID_FOLLOW = { damping: 26, stiffness: 520, mass: 0.6 };
/** Under-damped, so the surface wobbles once as it settles. */
const LIQUID_OUT = { damping: 10, stiffness: 260, mass: 0.7 };

/** Rubber band: follows 1:2 at first, then flattens out toward `max`. */
function rubberBand(d: number, max: number) {
  'worklet';
  const a = Math.abs(d);
  return Math.sign(d) * max * (1 - 1 / ((0.5 * a) / max + 1));
}

/**
 * A Tamagui `View` that also takes Reanimated styles: use it for a pressable glass surface and pass
 * `liquid.style` in `style`, so the whole surface (fill, border, glass and label) moves together.
 */
export const LiquidView = Animated.createAnimatedComponent(View);

export type LiquidPress = {
  /** False when off (no glass, disabled, Reduce Motion): render the component exactly as without it. */
  enabled: boolean;
  /** Wrap the pressable in `<GestureDetector gesture={liquid.gesture}>`. */
  gesture: ReturnType<typeof Gesture.Manual>;
  /** The swell and lean: pass to the surface (`LiquidView`) in `style`. */
  style: ReturnType<typeof useAnimatedStyle>;
  /** 0 to 1 with the press, for a highlight layer's `opacity`. */
  glowStyle: ReturnType<typeof useAnimatedStyle>;
  /** Pass to the surface's `onLayout`, so the swell can be sized in points. */
  onLayout: (e: LayoutChangeEvent) => void;
  /** True while a finger is down (JS state), e.g. to materialize glass that only shows when pressed. */
  held: boolean;
};

/**
 * The iOS 26 liquid press for a glass surface, run on the UI thread. `enabled` should be the
 * component's glass flag AND that it can be pressed (not disabled or loading). Off under Reduce
 * Motion, apart from `held`.
 */
export function useLiquidPress(enabled: boolean): LiquidPress {
  const reducedMotion = useReducedMotion();
  const moving = enabled && !reducedMotion;
  const press = useSharedValue(0);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const ox = useSharedValue(0);
  const oy = useSharedValue(0);
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const down = useSharedValue(false);
  const [held, setHeld] = useState(false);

  const gesture = useMemo(() => {
    const release = () => {
      'worklet';
      if (!down.get()) return;
      down.set(false);
      press.set(withSpring(0, LIQUID_OUT));
      tx.set(withSpring(0, LIQUID_OUT));
      ty.set(withSpring(0, LIQUID_OUT));
      scheduleOnRN(setHeld, false);
    };
    return (
      Gesture.Manual()
        .enabled(enabled)
        .shouldCancelWhenOutside(false)
        .onTouchesDown((e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          // Also restarts cleanly if the last press never released (it was disabled mid-press).
          down.set(true);
          ox.set(t.x);
          oy.set(t.y);
          if (moving) press.set(withSpring(1, LIQUID_IN));
          scheduleOnRN(setHeld, true);
        })
        .onTouchesMove((e) => {
          const t = e.allTouches[0];
          if (!t || !down.get() || !moving) return;
          tx.set(withSpring(rubberBand(t.x - ox.get(), LIQUID_REACH_X), LIQUID_FOLLOW));
          ty.set(withSpring(rubberBand(t.y - oy.get(), LIQUID_REACH_Y), LIQUID_FOLLOW));
        })
        .onTouchesUp((e) => {
          if (e.numberOfTouches === 0) release();
        })
        .onTouchesCancelled(() => release())
        .onFinalize(() => release())
    );
  }, [enabled, moving, press, tx, ty, ox, oy, down]);

  const style = useAnimatedStyle(() => {
    const w = width.get();
    const h = height.get();
    if (!moving || w <= 0 || h <= 0) return { transform: [{ translateX: 0 }, { translateY: 0 }, { scaleX: 1 }, { scaleY: 1 }] };
    const x = tx.get();
    const y = ty.get();
    // Swell by LIQUID_GROW points a side (uniform, so the label keeps its shape), then stretch a
    // little along the lean.
    const s = 1 + Math.min(LIQUID_MAX_SCALE - 1, (2 * LIQUID_GROW) / w) * press.get();
    return {
      transform: [
        { translateX: x },
        { translateY: y },
        { scaleX: s + Math.abs(x) / w - Math.abs(y) / (2 * h) },
        { scaleY: s + Math.abs(y) / h - Math.abs(x) / (2 * w) },
      ],
    };
  });
  const glowStyle = useAnimatedStyle(() => ({ opacity: moving ? press.get() : 0 }));

  const onLayout = useMemo(
    () => (e: LayoutChangeEvent) => {
      width.set(e.nativeEvent.layout.width);
      height.set(e.nativeEvent.layout.height);
    },
    [width, height],
  );

  return { enabled, gesture, style, glowStyle, onLayout, held: enabled && held };
}
