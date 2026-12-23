import { Play, ShieldCheck, Volume2, VolumeX } from '@tamagui/lucide-icons-2';
import { Image, type ImageProps } from 'expo-image';
import { useVideoPlayer, VideoView, type VideoSource } from 'expo-video';
import {
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Text, View, XStack, YStack, type ColorTokens, type TextProps, type ViewProps } from 'tamagui';

import { Button, type ButtonProps } from '@/components/v2/button';
import { GlassSurface, LiquidView, useGlass, useLiquidPress, type LiquidPress } from '@/components/v2/glass';
import { Sheet, type SheetProps } from '@/components/v2/sheet';

/** Seconds between progress events from the player. The bar eases between them. */
const TICK = 0.25;
const SEEK_STEP = 5;
const isWeb = Platform.OS === 'web';
// Native: the scrubber is one adjustable element.
/** Space between the sheet's top edge and the video. */
const VIDEO_TOP = 16;
/** Horizontal padding of the sheet's content. */
const PAD_X = 16;
/** Inset of the progress track from the video's left, right and bottom edges. */
const TRACK_INSET = 10;
/** Height of the scrubber's touch strip along the bottom of the video. */
const SCRUB_HIT = 28;
const DEFAULT_HANDLE: ViewProps = { width: 40, borderRadius: 99, backgroundColor: 'color6' };

export type VideoSheetIcon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

export type VideoSheetProps = Omit<SheetProps, 'children' | 'title'> & {
  /** Video URL, `require()`d asset or expo-video source. */
  source: VideoSource;
  /** Serif title under the video. */
  title?: ReactNode;
  /** Short line under the title, e.g. a credential. */
  caption?: ReactNode;
  /** Icon before the caption. Defaults to a shield with a check; `null` hides it. */
  captionIcon?: VideoSheetIcon | null;
  /** Caption text color, and the icon's unless `captionIconColor` is set. Default `blue10`. */
  captionColor?: ColorTokens;
  /** Caption icon color. Defaults to `captionColor`. */
  captionIconColor?: ColorTokens;
  /** Image (expo-image source) or element shown until the first frame renders. */
  poster?: ImageProps['source'] | ReactElement;
  /** Width / height of the video. Default `361 / 204` (about 16:9). */
  aspectRatio?: number;
  /** Start playing when the sheet opens. Default `false`. */
  autoPlay?: boolean;
  loop?: boolean;
  /** Start muted. */
  muted?: boolean;
  /** Show a mute button in the video's top-right corner. */
  showMuteToggle?: boolean;
  /**
   * Load the video as soon as the sheet opens. With `false` nothing is fetched
   * until play is pressed. Default `true`.
   */
  preload?: boolean;
  /** Button label while paused. Default "Play video". */
  playLabel?: string;
  /** Button label while playing. Default "Pause video". */
  pauseLabel?: string;
  /** Hide the button under the video. Tapping the video still plays and pauses. */
  hideButton?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Props for the title text, e.g. `fontFamily` for a display serif. */
  titleProps?: TextProps;
  /** Props for the play / pause button (variant, color, backgroundColor, textProps...). */
  buttonProps?: Omit<ButtonProps, 'children' | 'onPress'>;
  /**
   * Font for the caption and the button label, e.g. "figtree" (a config font key). The title keeps
   * its serif unless `titleProps` sets one. Defaults to the body font.
   */
  fontFamily?: string;
  /**
   * Liquid Glass (iOS 26+, clear style) under the play glyph and the mute button, which keep their
   * dark translucent fill, and on the play button. The mute button and the play glyph (pressed by a
   * tap on the video) take the liquid press: they swell under the finger, lean after it while held
   * and spring back on release. Defaults to the `GlassProvider` setting (on). Off on Android, web and
   * with Reduce Transparency.
   */
  glass?: boolean;
  /** Extra content between the caption and the button. */
  children?: ReactNode;
};

/**
 * Sheet that plays a short video: rounded 16:9 player with a thin scrub bar,
 * a serif title, a verified-style caption and a full-width play button. The
 * player is created when the sheet opens, pauses as it closes and is released
 * once it's gone.
 */
export function VideoSheet({
  source,
  title,
  caption,
  captionIcon = ShieldCheck,
  captionColor = 'blue10',
  captionIconColor,
  poster,
  aspectRatio = 361 / 204,
  autoPlay = false,
  loop = false,
  muted = false,
  showMuteToggle = false,
  preload = true,
  playLabel = 'Play video',
  pauseLabel = 'Pause video',
  hideButton = false,
  onPlayingChange,
  titleProps,
  buttonProps,
  fontFamily,
  glass,
  children,
  open = false,
  presentation,
  radius = 28,
  handle = true,
  handleOffset = 6,
  handleProps,
  ...sheetProps
}: VideoSheetProps) {
  const inline = presentation === 'inline';
  const bar = handleProps ? { ...DEFAULT_HANDLE, ...handleProps } : DEFAULT_HANDLE;
  const barHeight = typeof bar.height === 'number' ? bar.height : 4;
  const handleStrip = handle ? handleOffset + barHeight : 0;
  return (
    <Sheet
      open={open}
      presentation={presentation}
      radius={radius}
      handle={handle}
      handleOffset={handleOffset}
      handleProps={bar}
      {...sheetProps}
    >
      <VideoSheetContent
        // The modal unmounts this after closing, which releases the player.
        active={inline || open}
        source={source}
        title={title}
        caption={caption}
        captionIcon={captionIcon}
        captionColor={captionColor}
        captionIconColor={captionIconColor ?? captionColor}
        poster={poster}
        aspectRatio={aspectRatio}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        showMuteToggle={showMuteToggle}
        preload={preload}
        playLabel={playLabel}
        pauseLabel={pauseLabel}
        hideButton={hideButton}
        onPlayingChange={onPlayingChange}
        titleProps={titleProps}
        buttonProps={buttonProps}
        fontFamily={fontFamily}
        glass={glass}
        videoTop={Math.max(0, VIDEO_TOP - handleStrip)}
      >
        {children}
      </VideoSheetContent>
    </Sheet>
  );
}

type ContentProps = Required<
  Pick<
    VideoSheetProps,
    | 'aspectRatio'
    | 'autoPlay'
    | 'loop'
    | 'muted'
    | 'showMuteToggle'
    | 'preload'
    | 'playLabel'
    | 'pauseLabel'
    | 'hideButton'
    | 'captionColor'
    | 'captionIconColor'
  >
> &
  Pick<
    VideoSheetProps,
    | 'source'
    | 'title'
    | 'caption'
    | 'captionIcon'
    | 'poster'
    | 'onPlayingChange'
    | 'titleProps'
    | 'buttonProps'
    | 'fontFamily'
    | 'glass'
    | 'children'
  > & { active: boolean; videoTop: number };

function VideoSheetContent({
  active,
  source,
  title,
  caption,
  captionIcon: CaptionIcon,
  captionColor,
  captionIconColor,
  poster,
  aspectRatio,
  autoPlay,
  loop,
  muted: mutedProp,
  showMuteToggle,
  preload,
  playLabel,
  pauseLabel,
  hideButton,
  onPlayingChange,
  titleProps,
  buttonProps,
  fontFamily,
  glass,
  children,
  videoTop,
}: ContentProps) {
  const font = fontFamily as TextProps['fontFamily'];
  const glassOn = useGlass(glass);
  const [loaded, setLoaded] = useState(preload);
  const [muted, setMuted] = useState(mutedProp);
  const [firstFrame, setFirstFrame] = useState(false);
  const [duration, setDuration] = useState(0);
  // Whole seconds only, for screen readers; the bar itself never re-renders.
  const [second, setSecond] = useState(0);
  const progress = useSharedValue(0);
  const scrubbing = useSharedValue(false);
  const durationRef = useRef(0);
  // preload={false}: play once the source attached by the first press is ready.
  const pendingPlay = useRef(false);
  const onPlayingChangeRef = useRef(onPlayingChange);
  useLayoutEffect(() => {
    onPlayingChangeRef.current = onPlayingChange;
  });

  const player = useVideoPlayer(loaded ? source : null, (p) => {
    p.timeUpdateEventInterval = TICK;
    p.loop = loop;
    p.muted = mutedProp;
    if (autoPlay && active) p.play();
  });

  // Read from the player itself: autoPlay starts it in the setup callback above, before any
  // listener exists, and React re-reads the snapshot after subscribing, so that first
  // playingChange isn't lost (a listener alone left this false while the video played).
  const subscribePlaying = useCallback(
    (onChange: () => void) => {
      const sub = player.addListener('playingChange', onChange);
      return () => sub.remove();
    },
    [player],
  );
  const playing = useSyncExternalStore(subscribePlaying, () => player.playing, () => false);
  const reportedPlaying = useRef(false);
  useEffect(() => {
    if (playing === reportedPlaying.current) return;
    reportedPlaying.current = playing;
    onPlayingChangeRef.current?.(playing);
  }, [playing]);

  useEffect(() => {
    // sourceLoad can fire before this subscribes, or without a duration (web), so
    // also pick the duration up from the player once it knows it.
    const syncDuration = () => {
      const d = player.duration;
      if (d > 0 && Number.isFinite(d) && d !== durationRef.current) {
        durationRef.current = d;
        setDuration(d);
      }
    };
    syncDuration();
    const subs = [
      player.addListener('sourceLoad', ({ duration: d }) => {
        if (d > 0) {
          durationRef.current = d;
          setDuration(d);
        } else syncDuration();
      }),
      player.addListener('timeUpdate', ({ currentTime }) => {
        // onFirstFrameRender doesn't always fire on iOS (seen with autoPlay), which left the
        // poster over a playing video. Time moving means frames are on screen.
        if (currentTime > 0) setFirstFrame(true);
        if (!durationRef.current) syncDuration();
        const d = durationRef.current;
        if (!d || scrubbing.get()) return;
        const to = Math.min(1, currentTime / d);
        // Ease across one tick so the bar moves smoothly between events.
        progress.set(player.playing ? withTiming(to, { duration: TICK * 1000, easing: Easing.linear }) : to);
        setSecond((s) => (Math.floor(currentTime) === s ? s : Math.floor(currentTime)));
      }),
      player.addListener('playToEnd', () => {
        if (!loop) progress.set(1);
      }),
      player.addListener('mutedChange', ({ muted: m }) => setMuted(m)),
      player.addListener('statusChange', ({ status }) => {
        if (status === 'readyToPlay') syncDuration();
        if (status === 'readyToPlay' && pendingPlay.current) {
          pendingPlay.current = false;
          player.play();
        }
      }),
    ];
    return () => subs.forEach((s) => s.remove());
  }, [player, loop, progress, scrubbing]);

  // Pause as soon as the sheet starts closing.
  useEffect(() => {
    if (!active) player.pause();
  }, [active, player]);

  useEffect(() => {
    player.loop = loop;
  }, [player, loop]);

  const toggle = () => {
    if (!loaded) {
      // Nothing fetched yet: load now and start once it's ready.
      pendingPlay.current = true;
      setLoaded(true);
      return;
    }
    if (player.playing) player.pause();
    else {
      if (durationRef.current && player.currentTime >= durationRef.current - 0.1) player.currentTime = 0;
      player.play();
    }
  };

  const seekTo = useCallback(
    (fraction: number) => {
      const d = durationRef.current || player.duration;
      if (!d) return;
      const t = Math.max(0, Math.min(d, fraction * d));
      player.currentTime = t;
      progress.set(t / d);
      setSecond(Math.floor(t));
    },
    [player, progress],
  );

  const toggleMute = () => {
    player.muted = !player.muted;
    setMuted(player.muted);
  };

  const showPoster = poster != null && !firstFrame;
  // Liquid press (glass only): the mute button, and the play glyph while it shows (a tap on the
  // video presses it).
  const muteLiquid = useLiquidPress(glassOn && showMuteToggle);
  const glyphLiquid = useLiquidPress(glassOn && hideButton && !playing);

  const tapArea = (
    <View
      position="absolute"
      top={0}
      left={0}
      right={0}
      bottom={SCRUB_HIT}
      role="button"
      aria-label={playing ? pauseLabel : playLabel}
      tabIndex={0}
      onPress={toggle}
      onKeyDown={(e: any) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        toggle();
      }}
      cursor="pointer"
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={-2}
      borderRadius={20}
    />
  );

  const muteIcon = (
    <View aria-hidden>{muted ? <VolumeX size={16} color="white" /> : <Volume2 size={16} color="white" />}</View>
  );
  const muteProps = {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.45)',
    ai: 'center',
    jc: 'center',
    role: 'button',
    'aria-label': muted ? 'Unmute' : 'Mute',
    'aria-pressed': muted,
    tabIndex: 0,
    onPress: toggleMute,
    onKeyDown: (e: any) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      toggleMute();
    },
    cursor: 'pointer',
    hitSlop: 8,
    outlineStyle: 'focus-visible:solid',
    outlineWidth: 'focus-visible:2px',
    outlineColor: 'focus-visible:blue8',
  } as const;

  return (
    <>
      <YStack paddingHorizontal={PAD_X} paddingTop={videoTop}>
        <View
          width="100%"
          aspectRatio={aspectRatio}
          borderRadius={20}
          overflow="hidden"
          backgroundColor="#111"
          position="relative"
        >
          {loaded ? (
            <VideoView
              player={player}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              nativeControls={false}
              allowsPictureInPicture={false}
              onFirstFrameRender={() => setFirstFrame(true)}
              pointerEvents="none"
            />
          ) : null}
          {showPoster ? (
            <View position="absolute" inset={0} pointerEvents="none" aria-hidden>
              {isValidElement(poster) ? (
                poster
              ) : (
                <Image source={poster as ImageProps['source']} contentFit="cover" style={StyleSheet.absoluteFill} />
              )}
            </View>
          ) : null}
          {hideButton ? (
            <PlayGlyph
              glass={glassOn}
              liquid={glyphLiquid}
              visible={!playing}
              // Give autoPlay a moment to start before offering a play button it doesn't need.
              delay={autoPlay && !firstFrame ? 800 : 0}
            />
          ) : null}
          {/* Tap anywhere above the scrub bar to play or pause. */}
          {glassOn ? <GestureDetector gesture={glyphLiquid.gesture}>{tapArea}</GestureDetector> : tapArea}
          {showMuteToggle ? (
            glassOn ? (
              <GestureDetector gesture={muteLiquid.gesture}>
                <LiquidView {...muteProps} style={muteLiquid.style} onLayout={muteLiquid.onLayout}>
                  <GlassSurface enabled radius={16} variant="clear" colorScheme="dark" />
                  <Glow liquid={muteLiquid} radius={16} />
                  {muteIcon}
                </LiquidView>
              </GestureDetector>
            ) : (
              <View {...muteProps}>{muteIcon}</View>
            )
          ) : null}
          <Scrubber
            progress={progress}
            scrubbing={scrubbing}
            duration={duration}
            second={second}
            onSeek={seekTo}
          />
        </View>
      </YStack>

      <Sheet.Header paddingHorizontal={PAD_X} paddingTop={22} paddingBottom={0} gap={14}>
        {title != null ? (
          <Sheet.Title fontSize={26} lineHeight="32px" letterSpacing={-0.52} maxWidth={300} {...titleProps}>
            {title}
          </Sheet.Title>
        ) : null}
        {caption != null ? (
          <XStack ai="center" gap={8}>
            {CaptionIcon ? (
              <View aria-hidden>
                <CaptionIcon size={18} color={captionIconColor} strokeWidth={1.4} />
              </View>
            ) : null}
            <Text fontFamily={font} fontSize={14} lineHeight="20px" fontWeight="500" color={captionColor}>
              {caption}
            </Text>
          </XStack>
        ) : null}
      </Sheet.Header>

      {children != null ? (
        <Sheet.Body paddingHorizontal={PAD_X} paddingTop={12}>
          {children}
        </Sheet.Body>
      ) : null}

      {!hideButton ? (
        <Sheet.Footer paddingHorizontal={PAD_X} paddingTop={22}>
          <Button
            aria-pressed={playing}
            // Playback control: no haptic (HIG), unless buttonProps opts back in.
            haptics={false}
            glass={glass}
            {...buttonProps}
            onPress={toggle}
            textProps={{
              fontSize: 16,
              lineHeight: '20px',
              fontWeight: '600',
              ...(font ? { fontFamily: font } : null),
              ...buttonProps?.textProps,
            }}
          >
            {playing ? pauseLabel : playLabel}
          </Button>
        </Sheet.Footer>
      ) : (
        <View height={16} />
      )}
    </>
  );
}

// ── Play glyph ───────────────────────────────────────────────────

/**
 * With `hideButton`, the only control is a tap on the video: a round play glyph sits in the
 * middle while paused, so tapping shows something, and fades away as playback resumes.
 */
function PlayGlyph({
  visible,
  delay,
  glass,
  liquid,
}: {
  visible: boolean;
  delay: number;
  glass: boolean;
  liquid: LiquidPress;
}) {
  const reducedMotion = useReducedMotion();
  const shown = useSharedValue(0);

  useEffect(() => {
    const to = visible ? 1 : 0;
    if (reducedMotion) shown.set(to);
    else shown.set(withDelay(visible ? delay : 0, withTiming(to, { duration: visible ? 160 : 260 })));
  }, [visible, delay, reducedMotion, shown]);

  const style = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ scale: 0.9 + 0.1 * shown.get() }],
  }));
  const glyph = <Play size={24} color="white" fill="white" style={{ marginLeft: 3 }} />;

  return (
    <View position="absolute" top={0} left={0} right={0} bottom={SCRUB_HIT} ai="center" jc="center" pointerEvents="none" aria-hidden>
      {glass ? (
        // The liquid press on its own layer: the glyph's fade sets its own transform.
        <Animated.View style={liquid.style} onLayout={liquid.onLayout}>
          <Animated.View style={[styles.glyph, style]}>
            <GlassSurface enabled radius={28} variant="clear" colorScheme="dark" />
            <Glow liquid={liquid} radius={28} />
            {glyph}
          </Animated.View>
        </Animated.View>
      ) : (
        <Animated.View style={[styles.glyph, style]}>{glyph}</Animated.View>
      )}
    </View>
  );
}

/** The liquid press highlight: a faint white fill that comes up with the press. */
function Glow({ liquid, radius }: { liquid: LiquidPress; radius: number }) {
  return (
    <Animated.View
      aria-hidden
      pointerEvents="none"
      style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius }, liquid.glowStyle]}
    >
      <View flex={1} borderRadius={radius} backgroundColor="white" opacity={0.14} />
    </Animated.View>
  );
}

// ── Scrub bar ────────────────────────────────────────────────────

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function Scrubber({
  progress,
  scrubbing,
  duration,
  second,
  onSeek,
}: {
  progress: SharedValue<number>;
  scrubbing: SharedValue<boolean>;
  duration: number;
  second: number;
  onSeek: (fraction: number) => void;
}) {
  const width = useSharedValue(1);
  const active = useSharedValue(0);

  const gesture = useMemo(() => {
    const at = (x: number) => {
      'worklet';
      return Math.max(0, Math.min(1, x / Math.max(1, width.get())));
    };
    const pan = Gesture.Pan()
      .activeOffsetX([-4, 4])
      .failOffsetY([-16, 16])
      .onBegin((e) => {
        scrubbing.set(true);
        active.set(withTiming(1, { duration: 120 }));
        progress.set(at(e.x));
      })
      .onUpdate((e) => {
        progress.set(at(e.x));
      })
      .onEnd(() => {
        scheduleOnRN(onSeek, progress.get());
      })
      .onFinalize(() => {
        scrubbing.set(false);
        active.set(withTiming(0, { duration: 200 }));
      });
    const tap = Gesture.Tap().onEnd((e) => {
      progress.set(at(e.x));
      scheduleOnRN(onSeek, at(e.x));
    });
    return Gesture.Exclusive(pan, tap);
  }, [onSeek, progress, scrubbing, width, active]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));
  const trackStyle = useAnimatedStyle(() => ({ height: 3 + active.get() * 2 }));

  const step = (dir: 1 | -1) => {
    if (!duration) return;
    onSeek(Math.max(0, Math.min(duration, second + dir * SEEK_STEP)) / duration);
  };
  const valueText = `${formatTime(second)} of ${formatTime(duration)}`;

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View
        position="absolute"
        left={TRACK_INSET}
        right={TRACK_INSET}
        bottom={0}
        height={SCRUB_HIT}
        jc="flex-end"
        paddingBottom={TRACK_INSET}
        onLayout={(e) => width.set(e.nativeEvent.layout.width)}
        role="slider"
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={second}
        aria-valuetext={valueText}
        tabIndex={duration ? 0 : -1}
        {...(isWeb
          ? null
          : {
              accessible: true,
              accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
              onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) =>
                step(e.nativeEvent.actionName === 'increment' ? 1 : -1),
            })}
        onKeyDown={(e: any) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') step(1);
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') step(-1);
          else if (e.key === 'Home') onSeek(0);
          else if (e.key === 'End') onSeek(1);
          else return;
          e.preventDefault();
        }}
        cursor="pointer"
        borderRadius={4}
        outlineStyle="focus-visible:solid"
        outlineWidth="focus-visible:2px"
        outlineColor="focus-visible:blue8"
      >
        <Animated.View style={[styles.track, trackStyle]}>
          <Animated.View style={[styles.fill, fillStyle]} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  glyph: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    width: '100%',
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  fill: { height: '100%', backgroundColor: '#fff', borderRadius: 2 },
});
