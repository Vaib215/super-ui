import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { H1, P } from '@/components/ui/typography';
import { Carousel, useCarousel, useCarouselSlide } from '@/components/v2/carousel';

const ONBOARDING = [
  { title: 'algo trading\ndone for you', body: 'you set it up once. it trades for you every day, open to close.', bars: [20, 32, 26, 44, 38, 58, 72] },
  { title: 'pick a strategy\nthat fits', body: 'every algo shows its returns, drawdown and capital up front.', bars: [52, 40, 60, 46, 66, 50, 70] },
  { title: 'start on paper,\ngo live later', body: 'watch it trade with virtual money until you trust it.', bars: [30, 30, 42, 42, 54, 54, 66] },
  { title: 'stop it\nwhenever you like', body: 'one tap closes every position. no lock-in.', bars: [70, 62, 54, 46, 38, 30, 22] },
];

export default function CarouselShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Carousel
          </Text>
          <Text fontSize={15} color="color10">
            Swipeable slides with a pagination pill that follows your finger. Drive it with
            gestures, arrow keys, props, or the useCarousel hook.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s carousel`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/carousel.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-gesture-handler</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-worklets</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Onboarding"
            description="Swipe, drag, or tap a dot. useCarouselSlide gives each slide its live offset, used here for parallax on the chart."
            code={`<Carousel>
  <Carousel.Content>
    <Slide />
    <Slide />
    <Slide />
  </Carousel.Content>
  <Carousel.Dots />
</Carousel>

// Inside a slide:
function Parallax({ children }) {
  const { offset } = useCarouselSlide();
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() * 120 }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}`}
          >
            <Frame>
              <Carousel>
                <Carousel.Content>
                  {ONBOARDING.map((s) => (
                    <YStack key={s.title} ai="center" gap="3" paddingHorizontal="4">
                      <H1 fontSize="8" fontWeight="700" fontFamily="PT Serif Bold" ta="center">
                        {s.title}
                      </H1>
                      <P ta="center" color="color11" fontWeight="400">
                        {s.body}
                      </P>
                      <Parallax>
                        <Bars values={s.bars} />
                      </Parallax>
                    </YStack>
                  ))}
                </Carousel.Content>
                <Carousel.Dots />
              </Carousel>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="useCarousel hook"
            description="Create the controller anywhere and drive the carousel from outside it."
            code={`const carousel = useCarousel({ onIndexChange: console.log });

<Carousel carousel={carousel}>
  <Carousel.Content>{slides}</Carousel.Content>
  <Carousel.Dots />
</Carousel>

<Button disabled={!carousel.canPrev} onPress={carousel.prev}>Back</Button>
<Button onPress={carousel.canNext ? carousel.next : () => carousel.goTo(0)}>
  {carousel.canNext ? 'Next' : 'Start over'}
</Button>
<Text>{carousel.index + 1} / {carousel.count}</Text>`}
          >
            <HookDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Controlled"
            description="Own the index yourself with index and onIndexChange."
            code={`const [index, setIndex] = useState(1);

<Carousel index={index} onIndexChange={setIndex}>
  <Carousel.Content>{slides}</Carousel.Content>
</Carousel>`}
          >
            <ControlledDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Loop and autoplay"
            description="Wraps in both directions and advances every 2.5s. Pauses on hover and drag, and stays still when the OS asks for reduced motion."
            code={`<Carousel loop autoPlay={2500}>
  <Carousel.Content>{slides}</Carousel.Content>
  <Carousel.Dots />
</Carousel>`}
          >
            <Frame>
              <Carousel loop autoPlay={2500}>
                <Carousel.Content>{cards()}</Carousel.Content>
                <Carousel.Dots />
              </Carousel>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Peek and scale"
            description="slideSize below 1 shows the neighbours. effect can be slide, fade or scale."
            code={`<Carousel defaultIndex={1}>
  <Carousel.Content effect="scale" slideSize={0.75} slideGap={8}>
    {slides}
  </Carousel.Content>
  <XStack ai="center" jc="space-between">
    <Carousel.Prev />
    <Carousel.Dots />
    <Carousel.Next />
  </XStack>
</Carousel>`}
          >
            <Frame>
              <Carousel defaultIndex={1}>
                <Carousel.Content effect="scale" slideSize={0.75} slideGap={8}>
                  {cards()}
                </Carousel.Content>
                <XStack ai="center" jc="space-between">
                  <Carousel.Prev />
                  <Carousel.Dots />
                  <Carousel.Next />
                </XStack>
              </Carousel>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Fade with custom dots"
            description="Dot size, pill width, gap and colors are all props."
            code={`<Carousel>
  <Carousel.Content effect="fade">{slides}</Carousel.Content>
  <Carousel.Dots
    dotSize={8}
    activeWidth={32}
    dotColor="blue5"
    activeColor="blue9"
  />
</Carousel>`}
          >
            <Frame>
              <Carousel>
                <Carousel.Content effect="fade">{cards()}</Carousel.Content>
                <Carousel.Dots
                  dotSize={8}
                  activeWidth={32}
                  dotColor="blue5"
                  activeColor="blue9"
                />
              </Carousel>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function HookDemo() {
  const carousel = useCarousel();
  return (
    <Frame>
      <Carousel carousel={carousel}>
        <Carousel.Content>{cards()}</Carousel.Content>
        <Carousel.Dots />
      </Carousel>
      <XStack ai="center" jc="space-between" marginTop="3">
        <Button size="small" variant="secondary" disabled={!carousel.canPrev} onPress={carousel.prev}>
          Back
        </Button>
        <Text fontSize={13} color="color11">
          {carousel.index + 1} / {carousel.count}
        </Text>
        <Button size="small" onPress={carousel.canNext ? carousel.next : () => carousel.goTo(0)}>
          {carousel.canNext ? 'Next' : 'Start over'}
        </Button>
      </XStack>
    </Frame>
  );
}

function ControlledDemo() {
  const [index, setIndex] = useState(1);
  return (
    <Frame>
      <Carousel index={index} onIndexChange={setIndex}>
        <Carousel.Content>{cards()}</Carousel.Content>
      </Carousel>
      <XStack gap="2" jc="center" marginTop="3">
        {CARDS.map((label, i) => (
          <Button
            key={label}
            size="small"
            variant={i === index ? undefined : 'secondary'}
            onPress={() => setIndex(i)}
          >
            {String(i + 1)}
          </Button>
        ))}
      </XStack>
    </Frame>
  );
}

const CARDS = ['Momentum', 'Iron condor', 'Scalper', 'Mean reversion'];

const cards = () =>
  CARDS.map((label) => (
    <View
      key={label}
      height={160}
      borderRadius="6"
      backgroundColor="color3"
      ai="center"
      jc="center"
    >
      <H1 fontSize="8">{label}</H1>
    </View>
  ));

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={320} alignSelf="center">
      {children}
    </View>
  );
}

function Parallax({ children }: { children: React.ReactNode }) {
  const { offset } = useCarouselSlide();
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() * 120 }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

function Bars({ values }: { values: number[] }) {
  return (
    <XStack height={150} ai="flex-end" gap={10} paddingTop="5">
      {values.map((v, i) => (
        <View
          key={i}
          width={14}
          height={v * 1.5}
          borderRadius={4}
          backgroundColor={i === values.length - 1 ? 'blue9' : 'color6'}
        />
      ))}
    </XStack>
  );
}
