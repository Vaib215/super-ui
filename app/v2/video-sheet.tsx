import { BadgeCheck, Play } from '@tamagui/lucide-icons-2';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { VideoSheet } from '@/components/v2/video-sheet';

const VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

type DemoProps = {
  presentation?: 'modal' | 'inline';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export default function VideoSheetShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Video Sheet
          </Text>
          <Text fontSize={15} color="color10">
            A bottom sheet that plays a short explainer: a rounded 16:9 video with a thin scrub
            bar, a serif title, a verified-style caption and a full-width play button. Tap the
            video or the button to play and pause, tap or drag the bar to seek. The player is
            created when the sheet opens, pauses as it closes and is released once it's gone.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s video-sheet`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/video-sheet.tsx</Text>,{' '}
            <Text fontFamily="mono">components/v2/sheet.tsx</Text> and{' '}
            <Text fontFamily="mono">components/v2/button.tsx</Text> into your project. Requires{' '}
            <Text fontFamily="mono">expo-video</Text>, <Text fontFamily="mono">expo-image</Text>,{' '}
            <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-worklets</Text>,{' '}
            <Text fontFamily="mono">react-native-gesture-handler</Text>,{' '}
            <Text fontFamily="mono">react-native-keyboard-controller</Text>,{' '}
            <Text fontFamily="mono">react-native-safe-area-context</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Rounded video under the handle, white scrub bar along its bottom edge, serif title, blue caption with a shield check, and a black play button that turns into pause."
            code={`const [open, setOpen] = useState(false);

<VideoSheet
  open={open}
  onOpenChange={setOpen}
  source="https://example.com/explainer.mp4"
  title="see how your plan works for you"
  caption="Registered research provider"
/>`}
          >
            <Demo
              render={(p) => (
                <VideoSheet
                  {...p}
                  source={VIDEO}
                  title="see how your plan works for you"
                  caption="Registered research provider"
                />
              )}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Load on play, with a poster"
            description="preload={false} fetches nothing until the first press, then starts playing. poster (an image source or any element) covers the video until its first frame renders."
            code={`<VideoSheet
  open={open}
  onOpenChange={setOpen}
  source={videoUrl}
  preload={false}
  poster={require('./poster.jpg')}
  title="a two-minute tour"
  caption="No sign-up needed"
  captionIcon={BadgeCheck}
  captionColor="green10"
/>`}
          >
            <Demo
              render={(p) => (
                <VideoSheet
                  {...p}
                  source={VIDEO}
                  preload={false}
                  poster={<PosterArt />}
                  title="a two-minute tour"
                  caption="No sign-up needed"
                  captionIcon={BadgeCheck}
                  captionColor="green10"
                />
              )}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Autoplay, muted, with a mute button"
            description="autoPlay starts when the sheet opens; pair it with muted so browsers allow it. showMuteToggle adds a small button in the corner. loop repeats the clip. Extra children render between the caption and the button."
            code={`<VideoSheet
  open={open}
  onOpenChange={setOpen}
  source={videoUrl}
  autoPlay
  muted
  loop
  showMuteToggle
  title="how it trades for you"
  caption="Two minutes, no jargon"
  captionIcon={null}
  captionColor="color10"
>
  <Text fontSize={13} color="color10" textAlign="center">
    Captions are available in the player settings.
  </Text>
</VideoSheet>`}
          >
            <ModalOnly
              render={(p) => (
                <VideoSheet
                  {...p}
                  source={VIDEO}
                  autoPlay
                  muted
                  loop
                  showMuteToggle
                  title="how it trades for you"
                  caption="Two minutes, no jargon"
                  captionIcon={null}
                  captionColor="color10"
                >
                  <Text fontSize={13} color="color10" textAlign="center">
                    Captions are available in the player settings.
                  </Text>
                </VideoSheet>
              )}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Tap to play, no button"
            description="hideButton drops the button under the video; tapping the video plays and pauses. A round play glyph sits in the middle while paused and fades as playback resumes. With autoPlay it waits a moment, so it doesn't flash before the video starts."
            code={`<VideoSheet
  open={open}
  onOpenChange={setOpen}
  source={videoUrl}
  autoPlay
  muted
  hideButton
  title="how it trades for you"
  caption="Registered research provider"
/>`}
          >
            <ModalOnly
              render={(p) => (
                <VideoSheet
                  {...p}
                  source={VIDEO}
                  autoPlay
                  muted
                  hideButton
                  title="how it trades for you"
                  caption="Registered research provider"
                />
              )}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Figma match"
            description='The "Video Sheet" frame. Defaults give the 28px top radius, 40×4 handle 6px from the top, 16px side padding, a 361×204 video with a 20px radius, the 3px progress track inset 10px, gaps of 22 / 14 / 22, a 26/32 SemiBold serif title, a 14/20 Medium trust line with an 18px shield and a 52px button with a 16/20 SemiBold label. The shield and the text take two different brand blues, set separately with captionIconColor and captionColor. Pass the display serif through titleFontFamily.'
            code={`<VideoSheet
  open={open}
  onOpenChange={setOpen}
  source={videoUrl}
  poster={require('./video-poster.png')}
  titleFontFamily="Fraunces_600SemiBold" // your loaded Fraunces SemiBold face
  title={'see how your basket\\ntrades for'}
  caption="Registered research analyst"
  captionIconColor="#0164FD"
  captionColor="#0150CA"
/>`}
          >
            <Demo
              render={(p) => (
                <VideoSheet
                  {...p}
                  source={VIDEO}
                  preload={false}
                  poster={<FigmaPoster />}
                  title={'see how your basket\ntrades for'}
                  caption="Registered research analyst"
                  captionIconColor="#0164FD"
                  captionColor="#0150CA"
                />
              )}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description='The video surface is a button named "Play video" or "Pause video" (Enter or Space). The scrub bar is a slider with its position as "0:12 of 9:56": Left and Right seek 5 seconds, Home and End jump to either end, and VoiceOver and TalkBack can swipe up and down to adjust it. The mute button reports its pressed state. Everything else comes from Sheet: dialog role, focus trap, Escape and Android back.'
            code={`<VideoSheet playLabel="Watch the tour" pauseLabel="Pause the tour" … />`}
          >
            <Text fontSize={14} color="color10">
              Open the default example and use Tab, Space and the arrow keys.
            </Text>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

/** Inline over a dimmed phone-width frame, plus a button that opens the modal. */
function Demo({ render }: { render: (props: DemoProps) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <YStack gap="4" ai="center">
      <Button size="sm" fullWidth={false} variant="secondary" onPress={() => setOpen(true)}>
        Open sheet
      </Button>
      <View
        width="100%"
        maxWidth={393}
        paddingTop={40}
        borderRadius={12}
        overflow="hidden"
        backgroundColor="rgba(0,0,0,0.38)"
      >
        {render({ presentation: 'inline' })}
      </View>
      {render({ open, onOpenChange: setOpen })}
    </YStack>
  );
}

function ModalOnly({ render }: { render: (props: DemoProps) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <YStack ai="center">
      <Button size="sm" fullWidth={false} variant="secondary" onPress={() => setOpen(true)}>
        Open sheet
      </Button>
      {render({ open, onOpenChange: setOpen })}
    </YStack>
  );
}

/** The frame's pale blue placeholder behind the video. */
function FigmaPoster() {
  return (
    <View flex={1}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="video-poster-figma" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#DCE9FF" />
            <Stop offset="1" stopColor="#F3F7FF" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#video-poster-figma)" />
      </Svg>
    </View>
  );
}

/** A dark, softly lit placeholder frame with a play glyph. */
function PosterArt() {
  return (
    <View flex={1} ai="center" jc="center">
      <View position="absolute" inset={0}>
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="video-poster" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#2b2f36" />
              <Stop offset="0.6" stopColor="#15171b" />
              <Stop offset="1" stopColor="#3a2f22" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#video-poster)" />
        </Svg>
      </View>
      <View width={52} height={52} borderRadius={26} backgroundColor="rgba(255,255,255,0.18)" ai="center" jc="center">
        <Play size={22} color="white" fill="white" />
      </View>
    </View>
  );
}
