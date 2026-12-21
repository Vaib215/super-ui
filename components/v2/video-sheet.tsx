import { ShieldCheck, Volume2, VolumeX } from '@tamagui/lucide-icons-2';
import { Image, type ImageProps } from 'expo-image';
import { useVideoPlayer, VideoView, type VideoSource } from 'expo-video';
import {
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Text, View, XStack, YStack, type ColorTokens, type TextProps } from 'tamagui';

import { Button } from '@/components/v2/button';
import { Sheet, type SheetProps } from '@/components/v2/sheet';

/** Seconds between progress events from the player. The bar eases between them. */
const TICK = 0.25;
const SEEK_STEP = 5;
const isWeb = Platform.OS === 'web';
// Native: the scrubber is one adjustable element.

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
  /** Caption and icon color. Default `blue10`. */
  captionColor?: ColorTokens;
  /** Image (expo-image source) or element shown until the first frame renders. */
  poster?: ImageProps['source'] | ReactElement;
  /** Width / height of the video. Default `16 / 9`. */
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
  /** Props for the title text. */
  titleProps?: TextProps;
  /**
   * Font for the caption and the button label, e.g. "figtree" (a config font key). The title keeps
   * its serif unless `titleProps` sets one. Defaults to the body font.
   */
  fontFamily?: string;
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
  poster,
  aspectRatio = 16 / 9,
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
  fontFamily,
  children,
  open = false,
  presentation,
  ...sheetProps
}: VideoSheetProps) {
  const inline = presentation === 'inline';
  return (
    <Sheet open={open} presentation={presentation} {...sheetProps}>
      <VideoSheetContent
        // The modal unmounts this after closing, which releases the player.
        active={inline || open}
        source={source}
        title={title}
        caption={caption}
        captionIcon={captionIcon}
        captionColor={captionColor}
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
        fontFamily={fontFamily}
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
    | 'fontFamily'
    | 'children'
  > & { active: boolean };

function VideoSheetContent({
  active,
  source,
  title,
  caption,
  captionIcon: CaptionIcon,
  captionColor,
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
  fontFamily,
  children,
}: ContentProps) {
  const font = fontFamily as TextProps['fontFamily'];
  const [loaded, setLoaded] = useState(preload);
  const [playing, setPlaying] = useState(false);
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
  onPlayingChangeRef.current = onPlayingChange;

  const player = useVideoPlayer(loaded ? source : null, (p) => {
    p.timeUpdateEventInterval = TICK;
    p.loop = loop;
    p.muted = mutedProp;
    if (autoPlay && active) p.play();
  });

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
      player.addListener('playingChange', ({ isPlaying }) => {
        setPlaying(isPlaying);
        onPlayingChangeRef.current?.(isPlaying);
      }),
      player.addListener('sourceLoad', ({ duration: d }) => {
        if (d > 0) {
          durationRef.current = d;
          setDuration(d);
        } else syncDuration();
      }),
      player.addListener('timeUpdate', ({ currentTime }) => {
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

  return (
    <>
      <YStack paddingHorizontal={12} paddingTop={4}>
        <View
          width="100%"
          aspectRatio={aspectRatio}
          borderRadius={16}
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
          {/* Tap anywhere above the scrub bar to play or pause. */}
          <View
            position="absolute"
            top={0}
            left={0}
            right={0}
            bottom={28}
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
            borderRadius={16}
          />
          {showMuteToggle ? (
            <View
              position="absolute"
              top={10}
              right={10}
              width={32}
              height={32}
              borderRadius={16}
              backgroundColor="rgba(0,0,0,0.45)"
              ai="center"
              jc="center"
              role="button"
              aria-label={muted ? 'Unmute' : 'Mute'}
              aria-pressed={muted}
              tabIndex={0}
              onPress={toggleMute}
              onKeyDown={(e: any) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                toggleMute();
              }}
              cursor="pointer"
              hitSlop={8}
              outlineStyle="focus-visible:solid"
              outlineWidth="focus-visible:2px"
              outlineColor="focus-visible:blue8"
            >
              <View aria-hidden>
                {muted ? <VolumeX size={16} color="white" /> : <Volume2 size={16} color="white" />}
              </View>
            </View>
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

      <Sheet.Header paddingTop={20} paddingBottom={0} gap={10}>
        {title != null ? (
          <Sheet.Title fontSize={24} lineHeight="30px" maxWidth={300} {...titleProps}>
            {title}
          </Sheet.Title>
        ) : null}
        {caption != null ? (
          <XStack ai="center" gap={6}>
            {CaptionIcon ? (
              <View aria-hidden>
                <CaptionIcon size={15} color={captionColor} strokeWidth={1.75} />
              </View>
            ) : null}
            <Text fontFamily={font} fontSize={13} lineHeight="18px" color={captionColor}>
              {caption}
            </Text>
          </XStack>
        ) : null}
      </Sheet.Header>

      {children != null ? <Sheet.Body paddingTop={12}>{children}</Sheet.Body> : null}

      {!hideButton ? (
        <Sheet.Footer paddingTop={20}>
          <Button
            borderRadius={8}
            onPress={toggle}
            aria-pressed={playing}
            textProps={font ? { fontFamily: font } : undefined}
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
        left={12}
        right={12}
        bottom={0}
        height={28}
        jc="center"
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
  track: {
    width: '100%',
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginTop: 6,
  },
  fill: { height: '100%', backgroundColor: '#fff', borderRadius: 3 },
});
