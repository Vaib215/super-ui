import { Image, type ImageProps } from 'expo-image';
import {
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Modal, Platform, StyleSheet, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { haptic } from '@/components/v2/haptics';
import {
  Text,
  View,
  YStack,
  useTheme,
  useThemeName,
  type ColorTokens,
  type TextProps,
  type ViewProps,
  type YStackProps,
} from 'tamagui';

const SERIF = Platform.select({
  web: 'ui-serif, Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

const isWeb = Platform.OS === 'web';
/** Native targets for `aria-labelledby`; the web uses `id`. */
const nativeId = (id: string) => (isWeb ? null : { nativeID: id });
/** Default distance from the top edge to the grab bar. */
const HANDLE_OFFSET = 12;
const HANDLE_BAR_HEIGHT = 4;
/**
 * Space below `Sheet.Footer`, counting the bottom safe-area inset: on an iPhone the
 * 34px home-indicator inset fills it, elsewhere the footer pads the difference.
 */
const FOOTER_BOTTOM = 34;
/** Least gap kept between the sheet and the open keyboard. */
const KEYBOARD_GAP = 12;
const OPEN_EASING = Easing.bezier(0.32, 0.72, 0, 1);
const OPEN_MS = 420;
const CLOSE_MS = 260;
const SNAP_BACK = { damping: 30, stiffness: 320, mass: 0.9 };

type SheetContextValue = {
  inline: boolean;
  titleId: string;
  descriptionId: string;
  /** Raw surface color, for gradients. */
  surface: string;
  surfaceToken: ColorTokens;
  titleFontFamily: string | undefined;
  /** Scroll offset of `Sheet.Body`; drag-to-dismiss waits until it is back at the top. */
  scrollY: SharedValue<number>;
  /** Lets `Sheet.Body` scroll and the sheet drag in the same touch (native only). */
  scrollGesture: ReturnType<typeof Gesture.Native> | null;
  /** Height of the strip that holds the grab handle (0 without one). A `Sheet.Hero` slides under it. */
  handleStrip: number;
  /** Bottom safe-area inset the modal adds below the content (0 inline or with `safeArea={false}`). */
  bottomInset: number;
};

const SheetContext = createContext<SheetContextValue | null>(null);

function useSheetContext(part: string) {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error(`Sheet.${part} must be rendered inside <Sheet>.`);
  return ctx;
}

const HeaderAlignContext = createContext<'center' | 'start'>('center');

// ── Root ─────────────────────────────────────────────────────────

export type SheetProps = Omit<YStackProps, 'children'> & {
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /** Called with `false` when the user dismisses the sheet (backdrop, drag, Escape, back). */
  onOpenChange?: (open: boolean) => void;
  /**
   * `modal` (default) shows the sheet over the screen with a dimmed backdrop.
   * `inline` renders the panel in place with no backdrop or animation, for docs
   * and previews.
   */
  presentation?: 'modal' | 'inline';
  /** Allow closing by backdrop press, drag, Escape and Android back. Default `true`. */
  dismissible?: boolean;
  /** Show the grab handle. Default `true`. */
  handle?: boolean;
  /** Distance in px from the top edge to the grab bar. Default `12`. */
  handleOffset?: number;
  /** Props for the grab bar (width, height, backgroundColor, borderRadius). Default 36×4, `color4`, radius 2. */
  handleProps?: ViewProps;
  /** Largest height as a fraction of the window (0–1). Content scrolls past it. Default `0.9`. */
  maxHeight?: number;
  /** Widest the panel gets on tablets and desktop, centered. Default `520`. */
  maxWidth?: number;
  /** Corner radius of the top edge. Default `24`. */
  radius?: number;
  /** Backdrop opacity when fully open. Default `0.4`. */
  backdropOpacity?: number;
  /** Pad the bottom safe-area inset (modal only). Default `true`. */
  safeArea?: boolean;
  /**
   * Font for `Sheet.Title`, e.g. a loaded Fraunces SemiBold face or a config font key.
   * Defaults to a system serif (Georgia on iOS and web, `serif` on Android).
   */
  titleFontFamily?: string;
  /** Called after the close animation finishes and the sheet unmounts. */
  onClosed?: () => void;
  /**
   * Light impact when a drag passes the dismiss threshold (native only). Nothing
   * fires on open or close. Default `true`.
   */
  haptics?: boolean;
  /** Accessible name when there's no `Sheet.Title`. */
  'aria-label'?: string;
  children?: ReactNode;
};

/**
 * Bottom sheet with a grab handle, serif title, scrollable body and sticky
 * footer. Opens and closes on the UI thread, drags down to dismiss, lifts
 * above the keyboard, and traps focus on web. Needs `GestureHandlerRootView`
 * and `KeyboardProvider` near the app root.
 */
function SheetRoot({
  open = false,
  onOpenChange,
  presentation = 'modal',
  dismissible = true,
  handle = true,
  handleOffset = HANDLE_OFFSET,
  handleProps,
  maxHeight = 0.9,
  maxWidth = 520,
  radius = 24,
  backdropOpacity = 0.4,
  safeArea = true,
  titleFontFamily,
  onClosed,
  haptics = true,
  'aria-label': ariaLabel,
  children,
  ...rest
}: SheetProps) {
  const inline = presentation === 'inline';
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `sheet-title-${uid}`;
  const descriptionId = `sheet-desc-${uid}`;
  const theme = useTheme();
  const dark = useThemeName().startsWith('dark');
  // `background` is a light grey in this theme; the sheet is paper white.
  const surfaceToken: ColorTokens = dark ? 'color2' : 'white1';
  const surface = resolveColor(theme, surfaceToken);
  const scrollY = useSharedValue(0);
  const scrollGesture = useMemo(() => (isWeb || inline ? null : Gesture.Native()), [inline]);
  const insets = useContext(SafeAreaInsetsContext);
  const bottomInset = !inline && safeArea ? (insets?.bottom ?? 0) : 0;
  const barHeight = typeof handleProps?.height === 'number' ? handleProps.height : HANDLE_BAR_HEIGHT;
  const handleStrip = handle ? handleOffset + barHeight : 0;

  const ctx = useMemo<SheetContextValue>(
    () => ({
      inline,
      titleId,
      descriptionId,
      surface,
      surfaceToken,
      titleFontFamily,
      scrollY,
      scrollGesture,
      handleStrip,
      bottomInset,
    }),
    [
      inline,
      titleId,
      descriptionId,
      surface,
      surfaceToken,
      titleFontFamily,
      scrollY,
      scrollGesture,
      handleStrip,
      bottomInset,
    ],
  );

  const panel = (
    <YStack
      width="100%"
      maxWidth={maxWidth}
      alignSelf="center"
      backgroundColor={surfaceToken}
      borderTopLeftRadius={radius}
      borderTopRightRadius={radius}
      overflow="hidden"
      flexShrink={1}
      minHeight={0}
      {...rest}
    >
      {handle ? <SheetHandle height={handleStrip} barProps={handleProps} /> : null}
      {children}
    </YStack>
  );

  if (inline) {
    return (
      <SheetContext.Provider value={ctx}>
        <View role="group" aria-labelledby={titleId} aria-label={ariaLabel} width="100%">
          {panel}
        </View>
      </SheetContext.Provider>
    );
  }

  return (
    <SheetContext.Provider value={ctx}>
      <ModalSheet
        open={open}
        onOpenChange={onOpenChange}
        dismissible={dismissible}
        maxHeight={maxHeight}
        maxWidth={maxWidth}
        backdropOpacity={backdropOpacity}
        safeArea={safeArea}
        onClosed={onClosed}
        haptics={haptics}
        ariaLabel={ariaLabel}
        titleId={titleId}
        descriptionId={descriptionId}
        surfaceToken={surfaceToken}
        scrollY={scrollY}
        scrollGesture={scrollGesture}
      >
        {panel}
      </ModalSheet>
    </SheetContext.Provider>
  );
}

// ── Modal shell ──────────────────────────────────────────────────

type ModalSheetProps = {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  dismissible: boolean;
  maxHeight: number;
  maxWidth: number;
  backdropOpacity: number;
  safeArea: boolean;
  onClosed?: () => void;
  haptics: boolean;
  ariaLabel?: string;
  titleId: string;
  descriptionId: string;
  surfaceToken: ColorTokens;
  scrollY: SharedValue<number>;
  scrollGesture: ReturnType<typeof Gesture.Native> | null;
  children: ReactElement;
};

function ModalSheet({
  open,
  onOpenChange,
  dismissible,
  maxHeight,
  maxWidth,
  backdropOpacity,
  safeArea,
  onClosed,
  haptics,
  ariaLabel,
  titleId,
  descriptionId,
  surfaceToken,
  scrollY,
  scrollGesture,
  children,
}: ModalSheetProps) {
  const [mounted, setMounted] = useState(open);
  const reducedMotion = useReducedMotion();
  const window = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext);
  const keyboard = useReanimatedKeyboardAnimation();
  const progress = useSharedValue(0);
  const drag = useSharedValue(0);
  const height = useSharedValue(window.height);
  const dragStart = useSharedValue(0);
  // Latest values for the close-animation callback; synced after render (React Compiler safe).
  const openRef = useRef(open);
  const onClosedRef = useRef(onClosed);
  useLayoutEffect(() => {
    openRef.current = open;
    onClosedRef.current = onClosed;
  });

  const topInset = insets?.top ?? 0;
  const bottomInset = safeArea ? (insets?.bottom ?? 0) : 0;
  const maxPanelHeight = Math.max(200, window.height * Math.min(1, maxHeight) - topInset);

  if (open && !mounted) setMounted(true);

  const finishClose = useCallback(() => {
    if (openRef.current) return;
    drag.set(0);
    scrollY.set(0);
    setMounted(false);
    onClosedRef.current?.();
  }, [drag, scrollY]);

  useEffect(() => {
    if (!mounted) return;
    if (open) {
      drag.set(0);
      progress.set(reducedMotion ? 1 : withTiming(1, { duration: OPEN_MS, easing: OPEN_EASING }));
    } else if (reducedMotion) {
      progress.set(0);
      finishClose();
    } else {
      progress.set(
        withTiming(0, { duration: CLOSE_MS, easing: Easing.in(Easing.cubic) }, (finished) => {
          if (finished) scheduleOnRN(finishClose);
        }),
      );
    }
  }, [open, mounted, reducedMotion, progress, drag, finishClose]);

  // Web: keep the page behind from scrolling while the sheet is up.
  useEffect(() => {
    if (!isWeb || !mounted || typeof document === 'undefined') return;
    const body = document.body;
    const previous = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = previous;
    };
  }, [mounted]);

  // Bumped on every close request, so a parent that keeps the sheet open can be detected.
  const [closeRequests, setCloseRequests] = useState(0);
  const requestClose = useCallback(() => {
    if (!dismissible) return;
    onOpenChange?.(false);
    setCloseRequests((n) => n + 1);
  }, [dismissible, onOpenChange]);
  // If the parent keeps it open, settle back instead of staying half-dragged.
  useEffect(() => {
    if (closeRequests > 0 && open) drag.set(withSpring(0, SNAP_BACK));
  }, [closeRequests, open, drag]);

  // Whether the current drag is past the dismiss threshold, so the haptic fires once per crossing.
  const pastThreshold = useSharedValue(false);
  const buzz = useCallback(() => haptic.light(), []);

  const pan = useMemo(() => {
    const g = Gesture.Pan()
      .enabled(dismissible)
      .activeOffsetY(8)
      .failOffsetX([-24, 24])
      .onBegin(() => {
        dragStart.set(0);
        pastThreshold.set(false);
      })
      .onUpdate((e) => {
        // Let the body scroll back to the top first, then pick up the drag from there.
        if (scrollY.get() > 0.5) {
          dragStart.set(e.translationY);
          return;
        }
        const d = Math.max(0, e.translationY - dragStart.get());
        drag.set(d);
        const past = d > height.get() * 0.25;
        if (past !== pastThreshold.get()) {
          pastThreshold.set(past);
          if (past && haptics) scheduleOnRN(buzz);
        }
      })
      .onEnd((e) => {
        const d = drag.get();
        if (d > height.get() * 0.25 || (d > 8 && e.velocityY > 900)) {
          scheduleOnRN(requestClose);
        } else {
          drag.set(withSpring(0, SNAP_BACK));
        }
      });
    return scrollGesture ? g.simultaneousWithExternalGesture(scrollGesture) : g;
  }, [dismissible, drag, dragStart, height, scrollY, scrollGesture, requestClose, haptics, buzz, pastThreshold]);

  const backdropStyle = useAnimatedStyle(() => {
    const h = Math.max(1, height.get());
    return { opacity: progress.get() * backdropOpacity * (1 - Math.min(1, drag.get() / h)) };
  });

  const liftStyle = useAnimatedStyle(() => ({
    // keyboard-controller reports the open keyboard as a negative height.
    paddingBottom: Math.max(0, -keyboard.height.get()),
  }));

  const panelStyle = useAnimatedStyle(() => ({
    maxWidth,
    maxHeight: Math.max(160, maxPanelHeight + keyboard.height.get()),
    transform: [{ translateY: drag.get() + (1 - progress.get()) * (height.get() + 32) }],
  }));

  const insetStyle = useAnimatedStyle(() => {
    // keyboard.height is negative while the keyboard is up. Keep a small gap above it
    // once it covers the inset, since the footer leans on the inset for its bottom space.
    const kb = keyboard.height.get();
    return { height: Math.max(0, bottomInset + kb) + Math.min(KEYBOARD_GAP, -kb) };
  });

  // Web: RN Web's Modal renders the dialog element, traps and restores focus, and
  // closes on Escape. These props label it.
  const dialogProps = isWeb
    ? ({ 'aria-labelledby': ariaLabel ? undefined : titleId, 'aria-label': ariaLabel, 'aria-describedby': descriptionId } as object)
    : null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
      onRequestClose={requestClose}
      {...dialogProps}
    >
      <GestureHandlerRootView style={styles.fill}>
        <Animated.View style={[styles.fill, styles.backdrop, backdropStyle]} aria-hidden>
          <View
            flex={1}
            onPress={dismissible ? requestClose : undefined}
            cursor={dismissible ? 'pointer' : undefined}
          />
        </Animated.View>
        <Animated.View style={[styles.dock, liftStyle]} pointerEvents="box-none">
          <GestureDetector gesture={pan} touchAction="pan-y">
            <Animated.View
              style={[styles.panel, panelStyle]}
              onLayout={(e) => height.set(e.nativeEvent.layout.height)}
              // Web: the focus trap lands here first, so the dialog itself is announced.
              tabIndex={isWeb ? -1 : undefined}
              aria-modal
              accessibilityViewIsModal
              aria-labelledby={isWeb ? undefined : titleId}
              aria-label={isWeb ? undefined : ariaLabel}
              onAccessibilityEscape={requestClose}
            >
              {children}
              {/* Safe-area strip below the footer; shrinks to a small gap while the keyboard is up. */}
              <Animated.View style={[styles.inset, insetStyle]}>
                <View flex={1} backgroundColor={surfaceToken} />
              </Animated.View>
            </Animated.View>
          </GestureDetector>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000' },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  panel: { width: '100%', alignItems: 'stretch', ...(isWeb ? ({ outlineStyle: 'none' } as object) : null) },
  inset: { alignSelf: 'stretch', marginTop: -1 },
});

// ── Parts ────────────────────────────────────────────────────────

function SheetHandle({ height, barProps }: { height: number; barProps?: ViewProps }) {
  return (
    <View
      aria-hidden
      height={height}
      ai="center"
      jc="flex-end"
      zIndex={2}
      position="relative"
      // Web touch: the handle always drags, even where the page could pan.
      style={isWeb ? ({ touchAction: 'none', cursor: 'grab' } as object) : undefined}
    >
      <View width={36} height={HANDLE_BAR_HEIGHT} borderRadius={2} backgroundColor="color4" {...barProps} />
    </View>
  );
}

export type SheetHeroProps = Omit<ViewProps, 'children'> & {
  /** Image (expo-image source) or any element, filling the top edge to edge. */
  source?: ImageProps['source'] | ReactElement;
  /** Alternative to `source`. */
  children?: ReactNode;
  /** Height in px. Default `180`. */
  height?: number;
  /** Fraction of the height (0–1) that fades into the sheet at the bottom. `false` turns it off. Default `0.45`. */
  fade?: number | false;
  /** How an image `source` fills the area. Default `cover`. */
  contentFit?: ImageProps['contentFit'];
  /** Describes the image for screen readers. Decorative when omitted. */
  alt?: string;
};

/** Full-bleed artwork at the top of the sheet that fades into the white surface. */
function SheetHero({
  source,
  children,
  height = 180,
  fade = 0.45,
  contentFit = 'cover',
  alt,
  ...rest
}: SheetHeroProps) {
  const { surface, handleStrip } = useSheetContext('Hero');
  const gradientId = `sheet-hero-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const fadeHeight = fade === false ? 0 : Math.round(height * Math.min(1, Math.max(0, fade)));
  const content =
    children ??
    (isValidElement(source) ? (
      source
    ) : source != null ? (
      <Image
        source={source as ImageProps['source']}
        contentFit={contentFit}
        style={StyleSheet.absoluteFill}
        accessible={!!alt}
        accessibilityLabel={alt}
      />
    ) : null);

  return (
    <View
      height={height}
      width="100%"
      overflow="hidden"
      position="relative"
      // Slides under the handle strip so the art reaches the rounded top edge.
      marginTop={-handleStrip}
      aria-hidden={alt ? undefined : true}
      style={isWeb ? ({ touchAction: 'none' } as object) : undefined}
      {...rest}
    >
      {content}
      {fadeHeight > 0 ? (
        <View position="absolute" left={0} right={0} bottom={0} height={fadeHeight} pointerEvents="none" aria-hidden>
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={surface} stopOpacity={0} />
                <Stop offset="0.7" stopColor={surface} stopOpacity={0.85} />
                <Stop offset="1" stopColor={surface} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradientId})`} />
          </Svg>
        </View>
      ) : null}
    </View>
  );
}

export type SheetHeaderProps = YStackProps & {
  /** Align the title and description. Default `center`. */
  align?: 'center' | 'start';
};

/** Holds `Sheet.Title` and `Sheet.Description` with the sheet's padding. */
function SheetHeader({ align = 'center', children, ...rest }: SheetHeaderProps) {
  return (
    <HeaderAlignContext.Provider value={align}>
      <YStack
        paddingHorizontal={24}
        paddingTop={28}
        paddingBottom={20}
        gap={12}
        ai={align === 'center' ? 'center' : 'flex-start'}
        {...rest}
      >
        {children}
      </YStack>
    </HeaderAlignContext.Provider>
  );
}

export type SheetTitleProps = TextProps;

/** Serif heading that names the dialog. */
function SheetTitle({ children, ...rest }: SheetTitleProps) {
  const { titleId, titleFontFamily } = useSheetContext('Title');
  const align = useContext(HeaderAlignContext);
  return (
    <Text
      id={titleId}
      {...nativeId(titleId)}
      role="heading"
      aria-level={2}
      fontFamily={(titleFontFamily ?? SERIF) as TextProps['fontFamily']}
      fontSize={24}
      lineHeight="30px"
      fontWeight="600"
      letterSpacing={-0.48}
      color="color12"
      textAlign={align === 'center' ? 'center' : 'left'}
      {...rest}
    >
      {children}
    </Text>
  );
}

export type SheetDescriptionProps = TextProps;

/** Muted supporting text under the title. */
function SheetDescription({ children, ...rest }: SheetDescriptionProps) {
  const { descriptionId } = useSheetContext('Description');
  const align = useContext(HeaderAlignContext);
  return (
    <Text
      id={descriptionId}
      {...nativeId(descriptionId)}
      fontSize={14}
      lineHeight="20px"
      letterSpacing={0.14}
      color="color11"
      textAlign={align === 'center' ? 'center' : 'left'}
      maxWidth={340}
      {...rest}
    >
      {children}
    </Text>
  );
}

export type SheetBodyProps = YStackProps & {
  /** Scroll when the content is taller than the room left. Default `true`. */
  scroll?: boolean;
};

/**
 * Main content. Grows to fit, then scrolls once the sheet reaches its max
 * height; the footer stays pinned below it.
 */
function SheetBody({ scroll = true, children, ...rest }: SheetBodyProps) {
  const { scrollY, scrollGesture, inline } = useSheetContext('Body');
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  const content = (
    <YStack paddingHorizontal={24} paddingBottom={8} gap={12} {...rest}>
      {children}
    </YStack>
  );
  if (!scroll || inline) return content;

  const scroller = (
    <Animated.ScrollView
      onScroll={onScroll}
      scrollEventThrottle={16}
      bounces={false}
      overScrollMode="never"
      keyboardShouldPersistTaps="handled"
      style={bodyStyles.scroll}
    >
      {content}
    </Animated.ScrollView>
  );
  return scrollGesture ? <GestureDetector gesture={scrollGesture}>{scroller}</GestureDetector> : scroller;
}

const bodyStyles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 1 },
});

export type SheetFooterProps = YStackProps;

/**
 * Pinned actions: a full-width primary button and, below it, a text action. By
 * default it leaves 34px under the last action counting the bottom safe-area
 * inset; a `paddingBottom` you pass is added on top of the inset instead.
 */
function SheetFooter({ children, ...rest }: SheetFooterProps) {
  const { bottomInset } = useSheetContext('Footer');
  return (
    <YStack
      paddingHorizontal={24}
      paddingTop={14}
      paddingBottom={Math.max(0, FOOTER_BOTTOM - bottomInset)}
      gap={12}
      flexShrink={0}
      {...rest}
    >
      {children}
    </YStack>
  );
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

export const Sheet = Object.assign(SheetRoot, {
  Hero: SheetHero,
  Header: SheetHeader,
  Title: SheetTitle,
  Description: SheetDescription,
  Body: SheetBody,
  Footer: SheetFooter,
});
