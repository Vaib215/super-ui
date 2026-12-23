import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { useTheme, useThemeName } from 'tamagui';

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
  /** `regular` for controls on the page, `clear` over photos and video. Default `regular`. */
  variant?: 'regular' | 'clear';
  /** Animate changes of `variant`. */
  animate?: boolean;
  /** Press response (the glass flexes and glows under the finger). For pressable surfaces. */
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
