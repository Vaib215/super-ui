import { useState, type ReactNode } from 'react';
import { Modal, Platform, ScrollView } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { StoryViewer, type StorySlide, type StoryViewerProps } from '@/components/v2/story-viewer';

const MONTH: StorySlide[] = [
  {
    id: 'month-1',
    image: require('../../assets/stories/profitable-month-1.jpg'),
    title: "what's a profitable month?",
    body: 'Your membership runs for 12 months that end in profit. those are your profitable months.',
  },
  {
    id: 'month-2',
    image: require('../../assets/stories/profitable-month-2.jpg'),
    title: 'no fee in loss months.',
    body: "If a month ends in a loss, it isn't counted. an extra month is added at no cost.",
  },
  {
    id: 'month-3',
    image: require('../../assets/stories/profitable-month-3.jpg'),
    title: '12 profitable months, however long it takes.',
    body: "If you don't earn, neither do we.",
    actionLabel: 'Got it',
    linkLabel: "See how it's counted",
  },
];

const STOP_LOSS: StorySlide[] = [
  {
    id: 'stop-1',
    image: require('../../assets/stories/stop-loss-1.jpg'),
    title: 'every trade has a stop-loss.',
    body: 'Before a trade is placed, we set the most it can lose. if the price reaches it, the trade closes by itself.',
  },
  {
    id: 'stop-2',
    image: require('../../assets/stories/stop-loss-2.jpg'),
    title: 'see it on every trade.',
    body: 'Open any live trade to see its stop-loss, entry and target, with a timestamp for each step.',
    actionLabel: 'Got it',
  },
];

export default function StoryViewerShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Story Viewer
          </Text>
          <Text fontSize={15} color="color10">
            A full-screen story made of one or more slides: a full-bleed picture, a serif title and a
            body, with an optional button and link. Slides move on by themselves while a bar at the
            top fills. Tap the right two thirds for the next slide, the left third for the previous
            one, and press and hold to pause.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s story-viewer`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/story-viewer.tsx</Text>,{' '}
            <Text fontFamily="mono">components/v2/button.tsx</Text>,{' '}
            <Text fontFamily="mono">components/v2/glass.tsx</Text> and{' '}
            <Text fontFamily="mono">components/v2/haptics.ts</Text> into your project. Requires{' '}
            <Text fontFamily="mono">tamagui</Text>, <Text fontFamily="mono">expo-image</Text>,{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-worklets</Text>,{' '}
            <Text fontFamily="mono">react-native-gesture-handler</Text>,{' '}
            <Text fontFamily="mono">react-native-safe-area-context</Text>,{' '}
            <Text fontFamily="mono">react-native-svg</Text>,{' '}
            <Text fontFamily="mono">expo-haptics</Text> and{' '}
            <Text fontFamily="mono">expo-glass-effect</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Three slides of 5 seconds each. The last one fills its bar, then waits: its button, a tap forward or the close button ends the story (this demo starts over). A button without onAction calls onClose. Back on the first slide restarts it. Text sits on the bottom edge, so a longer title grows upwards."
            code={`<StoryViewer
  label="Learn · what's a profitable month?"
  onClose={router.back}
  slides={[
    {
      id: 'month-1',
      image: require('./profitable-month-1.jpg'),
      title: "what's a profitable month?",
      body: 'Your membership runs for 12 months that end in profit. those are your profitable months.',
    },
    {
      id: 'month-2',
      image: require('./profitable-month-2.jpg'),
      title: 'no fee in loss months.',
      body: "If a month ends in a loss, it isn't counted. an extra month is added at no cost.",
    },
    {
      id: 'month-3',
      image: require('./profitable-month-3.jpg'),
      title: '12 profitable months, however long it takes.',
      body: "If you don't earn, neither do we.",
      actionLabel: 'Got it',
      linkLabel: "See how it's counted",
      onLink: () => router.push('/how-its-counted'),
    },
  ]}
/>`}
          >
            <Demo label="Learn · what's a profitable month?" slides={MONTH} />
          </ComponentPreview>

          <ComponentPreview
            title="On its own route"
            description="The viewer fills its parent and doesn't present itself. Give it a stack route that slides up; it never claims vertical pans, so the native swipe down to dismiss works. Leave presentation out: iOS has no such swipe on a fullScreenModal. To zoom out of a card on iOS 18+ use Expo Router's Link.AppleZoom instead, with no animation or gestureDirection on the route. The status bar should be light. The button opens it in a Modal."
            code={`// app/_layout.tsx
<Stack.Screen
  name="story/[id]"
  options={{
    headerShown: false,
    animation: 'slide_from_bottom',
    animationDuration: 350,
    gestureEnabled: true,
    gestureDirection: 'vertical',
    statusBarStyle: 'light',
  }}
/>

// app/story/[id].tsx
<StoryViewer label={story.label} slides={story.slides} onClose={router.back} />`}
          >
            <FullScreen />
          </ComponentPreview>

          <ComponentPreview
            title="Paused, with its own timing"
            description="paused holds the timer, e.g. while a sheet covers the story; taps still change slides. durationMs sets one slide's time, duration all of them. initialIndex picks the first slide. The timer also stops by itself while a finger is down and while the app is in the background."
            code={`<StoryViewer
  paused={sheetOpen}
  duration={6000}
  initialIndex={1}
  slides={slides}
  onIndexChange={setSlide}
  onComplete={markAsSeen} // the last slide showed
  onClose={router.back}
/>`}
          >
            <Demo label="Learn · how stop-loss works" slides={STOP_LOSS} paused initialIndex={1} />
          </ComponentPreview>

          <ComponentPreview
            title="Fonts"
            description="titleFontFamily sets the display face and fontFamily everything else. titleProps, bodyProps and buttonProps reach the parts."
            code={`<StoryViewer
  titleFontFamily="Fraunces_600SemiBold" // your loaded face
  fontFamily="figtree" // a config font key
  slides={slides}
  onClose={router.back}
/>`}
          >
            <Text fontSize={14} color="color10">
              Defaults to a system serif over the body font, as above.
            </Text>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description={
              'VoiceOver and TalkBack stop on one element that reads "2 of 3", the title and the body, with Next, Previous and Close actions (a double tap goes forward, the two-finger scrub closes) and announces each new slide. Nothing moves on by itself while a screen reader is on. With Reduce Motion slides cut instead of crossfading and the current bar is full straight away. In a browser: Left and Right move, Space pauses, Escape closes.'
            }
            code={`<StoryViewer
  closeLabel="Close story"
  positionLabel={(n, count) => \`Slide \${n} of \${count}\`}
  …
/>`}
          >
            <Text fontSize={14} color="color10">
              Click the default example, then use the arrow keys and Space.
            </Text>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

/** A phone-sized frame with the design's status bar inset. Closing starts the story over. */
function Demo(props: Pick<StoryViewerProps, 'slides' | 'label' | 'paused' | 'initialIndex'>) {
  const [run, setRun] = useState(0);
  return (
    <Frame>
      <StoryViewer key={run} {...props} onClose={() => setRun((n) => n + 1)} />
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <View width="100%" maxWidth={393} height={852} borderRadius={12} overflow="hidden" backgroundColor="#000">
      <SafeAreaInsetsContext.Provider value={{ top: 54, right: 0, bottom: 34, left: 0 }}>
        {children}
      </SafeAreaInsetsContext.Provider>
    </View>
  );
}

function FullScreen() {
  const [open, setOpen] = useState(false);
  return (
    <YStack ai="center">
      <Button size="sm" fullWidth={false} variant="secondary" onPress={() => setOpen(true)}>
        Open story
      </Button>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <StoryViewer label="Learn · how stop-loss works" slides={STOP_LOSS} onClose={() => setOpen(false)} />
      </Modal>
    </YStack>
  );
}
