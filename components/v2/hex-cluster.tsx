import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { PixelRatio } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
  type WithSpringConfig,
  type WithTimingConfig,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { View, useTheme, type ViewProps } from 'tamagui';

const SQRT3 = Math.sqrt(3);
/** Tile slides and the glow's bloom: a smooth glide that never overshoots, so nothing wobbles as it settles. */
const GLIDE: WithTimingConfig = { duration: 420, easing: Easing.out(Easing.cubic) };
const POP: WithSpringConfig = { damping: 11, stiffness: 260, mass: 0.7 };
/**
 * The pop for anything holding an SVG (tiles, icons, the check). It never passes 1: iOS
 * composites an animating SVG as a bitmap at its laid-out size, so scaling above 1 would
 * upsample it and look soft until it settles.
 */
const POP_CLAMPED: WithSpringConfig = { ...POP, overshootClamping: true };

/**
 * The completion orbit. The ring tiles start stacked on the left slot and travel clockwise
 * round the centre as one train; each drops off at its own slot and the lead tile makes the
 * full lap. Angles are degrees clockwise from the left slot (RING[5]), so RING[i] sits at
 * (i + 1) × 60.
 */
const ORBIT_MS = 1200;
/** Degrees over which a tile eases into its slot instead of stopping dead. */
const ORBIT_SETTLE = 36;
/**
 * Degrees the stack travels while the tiles under the lead fade in, so their stacked shadows
 * never read as six tiles. The lead itself shows from the first frame, so the tile sitting on
 * the left slot never blinks.
 */
const ORBIT_FADE = 20;

/**
 * Smooth minimum of `a` and `b`: equal to min(a, b) once they are `k` apart, and never above
 * it, so a tile slows into its slot without overshooting.
 */
function softMin(a: number, b: number, k: number) {
  'worklet';
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
}

/** Even px, so a box centred with -size / 2 lands on whole pixels. */
const even = (n: number) => Math.ceil(n / 2) * 2;
/** Room around each tile's SVG so vertex dots and strokes are not clipped. */
const PAD = 6;

/** Neighbour slots around the centre, clockwise from the top left, in (column, row) pitches. */
const RING: [number, number][] = [
  [-0.5, -1],
  [0.5, -1],
  [1, 0],
  [0.5, 1],
  [-0.5, 1],
  [-1, 0],
];

/** Resolves a theme token (`blue10` or `$blue10`) to a raw color for SVG. */
function useColors<T extends Record<string, string>>(values: T): T {
  const theme = useTheme() as Record<string, { val?: string } | undefined>;
  const out = {} as Record<string, string>;
  for (const [name, value] of Object.entries(values)) {
    const key = value.startsWith('$') ? value.slice(1) : value;
    out[name] = theme[key]?.val ?? value;
  }
  return out as T;
}

/** Pointy-top hexagon centred on (cx, cy) with circumradius `r` and rounded corners. */
function hexPath(cx: number, cy: number, r: number, corner: number) {
  const pts = Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 180) * (60 * k - 90);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  });
  const t = Math.min(corner / r, 0.5);
  const lerp = (a: readonly number[], b: readonly number[]) =>
    `${(a[0] + (b[0] - a[0]) * t).toFixed(2)} ${(a[1] + (b[1] - a[1]) * t).toFixed(2)}`;
  let d = '';
  pts.forEach((p, k) => {
    const prev = pts[(k + 5) % 6];
    const next = pts[(k + 1) % 6];
    d += `${k === 0 ? 'M' : 'L'}${lerp(p, prev)} Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${lerp(p, next)} `;
  });
  return `${d}Z`;
}

function vertices(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 180) * (60 * k - 90);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  });
}

function renderIcon(icon: ReactNode, size: number, color: string) {
  if (!isValidElement(icon)) return icon;
  const el = icon as ReactElement<{ size?: number; color?: string }>;
  return cloneElement(el, { size: el.props.size ?? size, color: el.props.color ?? color });
}

function CheckGlyph({ size, color, strokeWidth }: { size: number; color: string; strokeWidth: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M4.5 12.5 L9.5 17.5 L19.5 6.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

// ── Types ────────────────────────────────────────────────────────

export type HexClusterItem = {
  id: string;
  /** Any icon element. `size` and `color` are filled in unless you set them. */
  icon: ReactNode;
  /** Read out by screen readers. */
  label?: string;
};

export type HexClusterProps = Omit<ViewProps, 'children'> & {
  items: HexClusterItem[];
  /** The step shown in the highlighted centre tile. */
  activeIndex: number;
  /** Show the centre tile as finished (a check) before moving on to the next step. */
  activeDone?: boolean;
  /**
   * Finish: the centre shows a check and the item tiles orbit clockwise from the left slot,
   * each dropping into its place round the centre (up to six). Tiles that mount already
   * complete orbit too, so `items` can be swapped in the same render.
   */
  complete?: boolean;
  /** Tile width in px. The cluster scales from it. */
  size?: number;
  /** Gradient of the highlighted tile, lighter top left to deeper bottom right. Theme tokens or colors. */
  activeColors?: [string, string];
  /** Icon and check color on the plain tiles. */
  accentColor?: string;
  /** Fill of the plain tiles. */
  tileColor?: string;
  /** Outline of the plain tiles. */
  tileBorderColor?: string;
  /**
   * Border of the background honeycomb's glassy cells. Default `rgba(255, 255, 255, 0.95)`.
   * Set to `transparent` to hide the honeycomb.
   */
  backgroundTileColor?: string;
  /** Fill of the background cells. Default `rgba(255, 255, 255, 0.6)`, made for a light tinted page. */
  backgroundTileFill?: string;
  /** Soft drop shadow under each background cell (0 4px 12px). Default `rgba(51, 64, 128, 0.05)`. */
  backgroundTileShadowColor?: string;
  /** Icon shown in the centre once complete. Defaults to a check. */
  completeIcon?: ReactNode;
  'aria-label'?: string;
};

// ── Component ────────────────────────────────────────────────────

export function HexCluster({
  items,
  activeIndex,
  activeDone = false,
  complete = false,
  size = 72,
  activeColors = ['blue10', 'blue12'],
  accentColor = 'blue11',
  tileColor = 'color1',
  tileBorderColor = 'blue4',
  backgroundTileColor = 'rgba(255, 255, 255, 0.95)',
  backgroundTileFill = 'rgba(255, 255, 255, 0.6)',
  backgroundTileShadowColor = 'rgba(51, 64, 128, 0.05)',
  completeIcon,
  width = '100%',
  height,
  'aria-label': ariaLabel = 'Progress',
  ...rest
}: HexClusterProps) {
  const reducedMotion = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const colors = useColors({
    from: activeColors[0],
    to: activeColors[1],
    accent: accentColor,
    tile: tileColor,
    tileBorder: tileBorderColor,
    bgTile: backgroundTileColor,
    bgFill: backgroundTileFill,
    bgShadow: backgroundTileShadowColor,
  });

  const r = size / SQRT3;
  const gap = Math.round(size * 0.1);
  const pitchX = size + gap;
  const pitchY = (pitchX * SQRT3) / 2;
  const iconSize = Math.round(size * 0.24);
  const activeIconSize = Math.round(size * 0.3);
  const count = items.length;
  const index = Math.min(Math.max(activeIndex, 0), Math.max(count - 1, 0));
  const finished = complete ? count : index + (activeDone ? 1 : 0);
  const defaultHeight = Math.round(2 * pitchY + 2 * r + size * 0.6);

  const geometry = { size, r, pitchX, pitchY, iconSize, activeIconSize };

  // One progress value drives the whole orbit: 0 is the stack on the left slot, 1 the full ring.
  const orbitEnd = Math.min(count, RING.length) * 60 + ORBIT_SETTLE;
  const orbitMs = Math.max(450, Math.round((ORBIT_MS * orbitEnd) / (360 + ORBIT_SETTLE)));
  const orbit = useSharedValue(complete ? 1 : 0);
  useEffect(() => {
    if (!complete) {
      orbit.set(0);
      return;
    }
    if (reducedMotion) {
      orbit.set(1);
      return;
    }
    // Already under way or done (a cluster that mounts complete starts at 1 and stays put).
    if (orbit.get() > 0) return;
    orbit.set(withTiming(1, { duration: orbitMs, easing: Easing.inOut(Easing.cubic) }));
  }, [complete, reducedMotion, orbitMs, orbit]);

  // One summary for screen readers; the tiles themselves are decorative.
  const stepLabel = items[index]?.label;
  const summary =
    count === 0
      ? ariaLabel
      : complete
        ? `${ariaLabel}: all ${count} steps complete`
        : `${ariaLabel}: step ${index + 1} of ${count}${stepLabel ? `, ${stepLabel}` : ''}, ${
            activeDone ? 'complete' : 'in progress'
          }. ${finished} of ${count} done`;

  return (
    <View
      role="img"
      aria-label={summary}
      accessible
      width={width}
      height={height ?? defaultHeight}
      onLayout={(e) =>
        setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
      }
      {...rest}
    >
      {box.w > 0 && backgroundTileColor !== 'transparent' && (
        <Honeycomb
          width={box.w}
          height={box.h}
          r={r}
          pitchX={pitchX}
          pitchY={pitchY}
          fill={colors.bgFill}
          stroke={colors.bgTile}
          shadow={colors.bgShadow}
        />
      )}
      {/* The glow isn't clipped: it fades to nothing on its own, so the box never cuts it flat. */}
      <View position="absolute" left="50%" top="50%" width={0} height={0} aria-hidden pointerEvents="none">
        <Glow size={size} color={colors.from} complete={complete} reducedMotion={reducedMotion} />
      </View>
      {/* Tiles slide in from outside the box, so their layer is clipped. */}
      <View position="absolute" left={0} top={0} right={0} bottom={0} overflow="hidden" aria-hidden pointerEvents="none">
        {/* Everything below is positioned from the centre of the box. */}
        <View position="absolute" left="50%" top="50%" width={0} height={0}>
          {items.map((item, i) => {
            const offset = i - index;
            let slot: TileSlot;
            if (complete) {
              slot =
                i < RING.length
                  ? { x: RING[i][0], y: RING[i][1], visible: true, checked: false, orbitTo: (i + 1) * 60 }
                  : { x: 0, y: 0, visible: false, checked: false, orbitTo: 0 };
            } else if (offset === 0) {
              slot = { x: 0, y: 0, visible: false, checked: false, orbitTo: 0 };
            } else if (offset === -1 || offset === 1) {
              slot = { x: offset, y: 0, visible: true, checked: offset < 0, orbitTo: 0 };
            } else {
              slot = { x: Math.sign(offset) * 2, y: 0, visible: false, checked: offset < 0, orbitTo: 0 };
            }
            return (
              <PlainTile
                key={item.id}
                item={item}
                slot={slot}
                orbit={orbit}
                orbitEnd={orbitEnd}
                geometry={geometry}
                colors={colors}
                reducedMotion={reducedMotion}
              />
            );
          })}
          <ActiveTile
            items={items}
            index={index}
            checked={complete || activeDone}
            completeIcon={completeIcon}
            geometry={geometry}
            colors={colors}
            reducedMotion={reducedMotion}
          />
        </View>
      </View>
    </View>
  );
}

type Geometry = {
  size: number;
  r: number;
  pitchX: number;
  pitchY: number;
  iconSize: number;
  activeIconSize: number;
};
type Colors = {
  from: string;
  to: string;
  accent: string;
  tile: string;
  tileBorder: string;
  bgTile: string;
  bgFill: string;
  bgShadow: string;
};
type TileSlot = {
  x: number;
  y: number;
  visible: boolean;
  checked: boolean;
  /** Degrees this tile travels in the completion orbit; 0 when it isn't orbiting. */
  orbitTo: number;
};

// ── Background ───────────────────────────────────────────────────

/** Opacity lost per tile pitch away from the centre (Figma: 0.73, 0.46, 0.19 along the middle row). */
const CELL_FALLOFF = 0.27;

function Honeycomb({
  width,
  height,
  r,
  pitchX,
  pitchY,
  fill,
  stroke,
  shadow,
}: {
  width: number;
  height: number;
  r: number;
  pitchX: number;
  pitchY: number;
  fill: string;
  stroke: string;
  shadow: string;
}) {
  const cells = useMemo(() => {
    const cx = width / 2;
    const cy = height / 2;
    const rows = Math.ceil(height / 2 / pitchY) + 1;
    const cols = Math.ceil(width / 2 / pitchX) + 1;
    const out: { x: number; y: number; opacity: number }[] = [];
    for (let row = -rows; row <= rows; row++) {
      const shift = Math.abs(row) % 2 === 1 ? pitchX / 2 : 0;
      const y = cy + row * pitchY;
      // Never cut a cell at the top or bottom edge: rows that don't fit are left out.
      if (y - r < -0.5 || y + r > height + 0.5) continue;
      for (let col = -cols - 1; col <= cols; col++) {
        const x = cx + col * pitchX + shift;
        // Distance in tile pitches, counting each row as one.
        const dist = Math.hypot((x - cx) / pitchX, row);
        const opacity = 1 - CELL_FALLOFF * dist;
        if (opacity < 0.04) continue;
        out.push({ x, y, opacity: Math.round(opacity * 100) / 100 });
      }
    }
    return out;
  }, [width, height, r, pitchX, pitchY]);

  const corner = r * 0.18;
  return (
    <Svg
      width={width}
      height={height}
      style={{ position: 'absolute', left: 0, top: 0 }}
      aria-hidden
      pointerEvents="none"
    >
      {cells.map((c, i) => (
        <G key={i} opacity={c.opacity}>
          {/* Stacked offset copies stand in for a 0 4px 12px drop shadow on every platform. */}
          <Path d={hexPath(c.x, c.y + 4, r + 5, corner + 2)} fill={shadow} opacity={0.34} />
          <Path d={hexPath(c.x, c.y + 4, r + 2.5, corner + 1)} fill={shadow} opacity={0.33} />
          <Path d={hexPath(c.x, c.y + 4, r, corner)} fill={shadow} opacity={0.33} />
          <Path d={hexPath(c.x, c.y, r - 0.5, corner)} fill={fill} stroke={stroke} strokeWidth={1} />
        </G>
      ))}
    </Svg>
  );
}

function Glow({
  size,
  color,
  complete,
  reducedMotion,
}: {
  size: number;
  color: string;
  complete: boolean;
  reducedMotion: boolean;
}) {
  const id = `hexglow${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const grow = useSharedValue(complete ? 1 : 0);
  useEffect(() => {
    grow.set(reducedMotion ? (complete ? 1 : 0) : withTiming(complete ? 1 : 0, GLIDE));
  }, [complete, reducedMotion, grow]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + grow.get() * 0.5 }] }));
  const d = size * 2.6;
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: -d / 2, top: -d / 2 + size * 0.12, width: d, height: d }, style]}
    >
      <Svg width={d} height={d}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.24} />
            <Stop offset="0.45" stopColor={color} stopOpacity={0.08} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={d / 2} cy={d / 2} r={d / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

// ── Tiles ────────────────────────────────────────────────────────

function PlainTile({
  item,
  slot,
  orbit,
  orbitEnd,
  geometry,
  colors,
  reducedMotion,
}: {
  item: HexClusterItem;
  slot: TileSlot;
  orbit: SharedValue<number>;
  orbitEnd: number;
  geometry: Geometry;
  colors: Colors;
  reducedMotion: boolean;
}) {
  const { size, r, pitchX, pitchY, iconSize } = geometry;
  // Rest on whole device pixels; a fractional offset would resample the tile's SVG.
  const tx = PixelRatio.roundToNearestPixel(slot.x * pitchX);
  const ty = PixelRatio.roundToNearestPixel(slot.y * pitchY);
  const x = useSharedValue(tx);
  const y = useSharedValue(ty);
  const shown = useSharedValue(slot.visible ? 1 : 0);
  const checked = useSharedValue(slot.checked ? 1 : 0);

  const orbitTo = slot.orbitTo;

  useEffect(() => {
    // The orbit draws an orbiting tile's path, so its resting values jump straight to the
    // ring slot; leaving complete then glides from there.
    if (reducedMotion || orbitTo > 0) {
      x.set(tx);
      y.set(ty);
      shown.set(slot.visible ? 1 : 0);
      checked.set(reducedMotion ? (slot.checked ? 1 : 0) : withTiming(slot.checked ? 1 : 0, { duration: 220 }));
      return;
    }
    x.set(withTiming(tx, GLIDE));
    y.set(withTiming(ty, GLIDE));
    shown.set(withTiming(slot.visible ? 1 : 0, { duration: 260 }));
    checked.set(withTiming(slot.checked ? 1 : 0, { duration: 220 }));
  }, [tx, ty, slot.visible, slot.checked, orbitTo, reducedMotion, x, y, shown, checked]);

  const tileStyle = useAnimatedStyle(() => {
    let px = x.get();
    let py = y.get();
    let fade = 1;
    if (orbitTo > 0) {
      const travelled = orbit.get() * orbitEnd;
      const angle = softMin(travelled, orbitTo, ORBIT_SETTLE);
      // On the circle through every ring slot until it lands, then on its pixel-snapped slot.
      if (angle < orbitTo) {
        const rad = ((180 + angle) * Math.PI) / 180;
        px = pitchX * Math.cos(rad);
        py = pitchX * Math.sin(rad);
      }
      const lead = orbitTo + ORBIT_SETTLE >= orbitEnd;
      fade = lead ? 1 : Math.min(travelled / ORBIT_FADE, 1);
    }
    const o = shown.get() * fade;
    return {
      opacity: o,
      transform: [{ translateX: px }, { translateY: py }, { scale: 0.82 + 0.18 * o }],
    };
  });
  const iconStyle = useAnimatedStyle(() => ({
    opacity: 1 - checked.get(),
    transform: [{ scale: 1 - checked.get() * 0.4 }],
  }));
  const checkStyle = useAnimatedStyle(() => ({
    opacity: checked.get(),
    transform: [{ scale: 0.6 + checked.get() * 0.4 }],
  }));

  const w = even(size + PAD * 2);
  const h = even(r * 2 + PAD * 2);
  const centre = { position: 'absolute', left: 0, top: 0, width: w, height: h, alignItems: 'center', justifyContent: 'center' } as const;

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h }, tileStyle]}
    >
      <Svg width={w} height={h}>
        {/* Soft offset copies stand in for a drop shadow on every platform (static, never animated). */}
        <Path d={hexPath(w / 2, h / 2 + 3, r + 1.5, r * 0.2)} fill={colors.accent} opacity={0.04} />
        <Path d={hexPath(w / 2, h / 2 + 1.5, r, r * 0.18)} fill={colors.accent} opacity={0.06} />
        <Path
          d={hexPath(w / 2, h / 2, r - 0.5, r * 0.18)}
          fill={colors.tile}
          stroke={colors.tileBorder}
          strokeWidth={1}
        />
      </Svg>
      <Animated.View style={[centre, iconStyle]}>
        {renderIcon(item.icon, iconSize, colors.accent)}
      </Animated.View>
      <Animated.View style={[centre, checkStyle]}>
        <CheckGlyph size={iconSize} color={colors.accent} strokeWidth={1.8} />
      </Animated.View>
    </Animated.View>
  );
}

function ActiveTile({
  items,
  index,
  checked,
  completeIcon,
  geometry,
  colors,
  reducedMotion,
}: {
  items: HexClusterItem[];
  index: number;
  checked: boolean;
  completeIcon: ReactNode;
  geometry: Geometry;
  colors: Colors;
  reducedMotion: boolean;
}) {
  const { size, r, activeIconSize: iconSize } = geometry;
  const id = `hexfill${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const pop = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;
    pop.set(withSequence(withTiming(0.92, { duration: 90 }), withSpring(1, POP_CLAMPED)));
  }, [index, checked, reducedMotion, pop]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: Math.min(pop.get(), 1) }] }));

  const w = even(size + PAD * 2);
  const h = even(r * 2 + PAD * 2);
  const dot = Math.max(2.5, size * 0.045);

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h }, style]}
    >
      <Svg width={w} height={h}>
        <Defs>
          {/* Top left lighter to bottom right deeper. The far stop sits past the corner so the
              deep end stays rich rather than near-black. */}
          <LinearGradient id={id} x1="0.1" y1="0.05" x2="1.25" y2="1.2">
            <Stop offset="0" stopColor={colors.from} />
            <Stop offset="1" stopColor={colors.to} />
          </LinearGradient>
        </Defs>
        <Path d={hexPath(w / 2, h / 2, r, r * 0.04)} fill={`url(#${id})`} />
        {vertices(w / 2, h / 2, r).map(([vx, vy], k) => (
          <Circle key={k} cx={vx} cy={vy} r={dot} fill="#fff" stroke={colors.to} strokeWidth={1.5} />
        ))}
      </Svg>
      {items.map((item, i) => (
        <Glyph key={item.id} visible={!checked && i === index} reducedMotion={reducedMotion} w={w} h={h}>
          {renderIcon(item.icon, iconSize, '#fff')}
        </Glyph>
      ))}
      <Glyph visible={checked} reducedMotion={reducedMotion} w={w} h={h}>
        {completeIcon ? (
          renderIcon(completeIcon, iconSize, '#fff')
        ) : (
          <CheckGlyph size={iconSize + 4} color="#fff" strokeWidth={2} />
        )}
      </Glyph>
    </Animated.View>
  );
}

function Glyph({
  visible,
  reducedMotion,
  w,
  h,
  children,
}: {
  visible: boolean;
  reducedMotion: boolean;
  w: number;
  h: number;
  children: ReactNode;
}) {
  const shown = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    shown.set(
      reducedMotion
        ? visible
          ? 1
          : 0
        : visible
          ? withDelay(80, withSpring(1, POP_CLAMPED))
          : withTiming(0, { duration: 120 })
    );
  }, [visible, reducedMotion, shown]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(shown.get(), 1),
    transform: [{ scale: 0.5 + 0.5 * Math.min(shown.get(), 1) }],
  }));
  return (
    <Animated.View
      style={[
        { position: 'absolute', left: 0, top: 0, width: w, height: h, alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
