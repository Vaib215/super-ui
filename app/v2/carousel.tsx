import { Check, ChevronRight } from '@tamagui/lucide-icons-2';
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
            gestures, arrow keys (Home and End jump to the ends), props, or the useCarousel hook.
            Slides are labelled "Slide N of M", dots are buttons, and autoplay pauses on hover,
            focus and drag, keeps quiet for screen readers, and stays off with reduced motion.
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
            title="Onboarding slides"
            description="A full-screen intro flow: skip jumps to the last slide, the dark button advances and finishes on the last one. Built from useCarousel, Carousel.Content and Carousel.Dots."
            code={`const carousel = useCarousel();
const last = carousel.index === carousel.count - 1;

<YStack flex={1}>
  {!last && <Text onPress={() => carousel.goTo(carousel.count - 1)}>skip</Text>}
  <Carousel carousel={carousel} flex={1}>
    <Carousel.Content>
      {slides.map((s) => (
        <YStack key={s.title} ai="center" gap="3">
          <Text fontFamily="PT Serif Bold" fontSize={26}>{s.title}</Text>
          <Text color="color10">{s.body}</Text>
          {s.illustration}
        </YStack>
      ))}
    </Carousel.Content>
    <Carousel.Dots />
  </Carousel>
  <Button onPress={last ? onFinish : carousel.next}>next</Button>
</YStack>`}
          >
            <OnboardingSlidesDemo />
          </ComponentPreview>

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
            description="Wraps in both directions and advances every 2.5s. Pauses on hover, keyboard focus and drag, and stays still when the OS asks for reduced motion. Give people a pause control too: play and pause are on the controller."
            code={`const carousel = useCarousel({ loop: true, autoPlay: 2500 });

<Carousel carousel={carousel}>
  <Carousel.Content>{slides}</Carousel.Content>
  <Carousel.Dots />
</Carousel>
<Button
  aria-pressed={!carousel.isPlaying}
  onPress={carousel.isPlaying ? carousel.pause : carousel.play}
>
  {carousel.isPlaying ? 'Pause' : 'Play'}
</Button>`}
          >
            <AutoPlayDemo />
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

const INTRO_SLIDES: {
  eyebrow?: string;
  title: string;
  body: string;
  illustration: () => React.ReactNode;
  footer?: () => React.ReactNode;
}[] = [
  {
    title: 'Safe and seamless,\nfully registered',
    body: 'investing done for you',
    illustration: () => <ScreenArt />,
    footer: () => <IntroStats />,
  },
  {
    eyebrow: 'Introducing',
    title: 'Zero-fee\nautomated investing',
    body: '$0 fees on every order, forever.',
    illustration: () => <ZeroArt />,
  },
  {
    title: 'A subscription that\nearns only when you do',
    body: "you're only charged in months\nyou end up ahead.",
    illustration: () => <CalendarArt />,
    footer: () => (
      <XStack
        ai="center"
        gap="1"
        role="link"
        tabIndex={0}
        cursor="pointer"
        borderRadius="2"
        outlineStyle="focus-visible:solid"
        outlineWidth="focus-visible:2px"
        outlineColor="focus-visible:blue8"
        outlineOffset={2}
      >
        <Text fontSize={14} fontWeight="500" color="color12" textDecorationLine="underline">
          How it's counted
        </Text>
        <ChevronRight size={14} color="color12" aria-hidden />
      </XStack>
    ),
  },
];

function OnboardingSlidesDemo() {
  const carousel = useCarousel();
  const [finished, setFinished] = useState(false);
  const last = carousel.count > 0 && carousel.index === carousel.count - 1;
  const skip = () => carousel.goTo(carousel.count - 1);
  const advance = () => (last ? setFinished(true) : carousel.next());

  return (
    <View
      width="100%"
      maxWidth={360}
      height={640}
      alignSelf="center"
      borderRadius="6"
      borderWidth={1}
      borderColor="color4"
      backgroundColor="background"
      overflow="hidden"
    >
      <XStack height={44} jc="flex-end" ai="center" paddingHorizontal="4">
        <Text
          role="button"
          aria-label="skip to the last slide"
          aria-hidden={last || finished}
          tabIndex={last || finished ? -1 : 0}
          fontSize={15}
          color="color9"
          cursor="pointer"
          borderRadius="2"
          outlineStyle="focus-visible:solid"
          outlineWidth="focus-visible:2px"
          outlineColor="focus-visible:blue8"
          outlineOffset={2}
          opacity={last || finished ? 0 : 1}
          pointerEvents={last || finished ? 'none' : 'auto'}
          onPress={skip}
          onKeyDown={(e: any) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            skip();
          }}
        >
          skip
        </Text>
      </XStack>

      <Carousel carousel={carousel} flex={1} gap="0">
        <Carousel.Content>
          {INTRO_SLIDES.map((s) => (
            <YStack key={s.title} height={470} ai="center" paddingHorizontal="4" paddingTop="2">
              {s.eyebrow ? (
                <Text fontSize={14} color="color10" marginBottom="1">
                  {s.eyebrow}
                </Text>
              ) : null}
              <Text
                fontFamily="PT Serif Bold"
                fontSize={24}
                lineHeight="30px"
                ta="center"
                color="color12"
              >
                {s.title}
              </Text>
              <Text fontSize={14} lineHeight="20px" ta="center" color="color10" marginTop="2">
                {s.body}
              </Text>
              <View flex={1} width="100%" ai="center" jc="center" minHeight={200}>
                <IllustrationBackdrop>{s.illustration()}</IllustrationBackdrop>
              </View>
              <View minHeight={56} width="100%" ai="center" jc="center">
                {s.footer?.()}
              </View>
            </YStack>
          ))}
        </Carousel.Content>
        <Carousel.Dots marginTop="2" />
      </Carousel>

      <View padding="4" paddingTop="3">
        <View
          role="button"
          // Keeps the visible word first so voice control ("click next") still matches.
          aria-label={last ? 'next, finish' : 'next slide'}
          tabIndex={0}
          height={50}
          borderRadius="3"
          backgroundColor="color12"
          ai="center"
          jc="center"
          cursor="pointer"
          opacity="hover:0.9 press:0.8"
          outlineStyle="focus-visible:solid"
          outlineWidth="focus-visible:2px"
          outlineColor="focus-visible:blue8"
          outlineOffset={2}
          onPress={advance}
          onKeyDown={(e: any) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            advance();
          }}
        >
          <Text fontSize={16} fontWeight="500" color="color1">
            next
          </Text>
        </View>
      </View>

      {finished && (
        <YStack
          role="status"
          aria-live="polite"
          position="absolute"
          inset={0}
          backgroundColor="background"
          ai="center"
          jc="center"
          gap="4"
          padding="5"
        >
          <Text fontFamily="PT Serif Bold" fontSize={24} ta="center" color="color12">
            all set
          </Text>
          <Text fontSize={14} ta="center" color="color10">
            The last slide finishes the flow. Here you would navigate on.
          </Text>
          <Button
            size="small"
            variant="secondary"
            onPress={() => {
              setFinished(false);
              carousel.goTo(0);
            }}
          >
            Start over
          </Button>
        </YStack>
      )}
    </View>
  );
}

function IllustrationBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <View width={240} height={200} ai="center" jc="center">
      <View
        position="absolute"
        width={240}
        height={200}
        borderRadius={120}
        backgroundColor="color2"
      />
      {children}
    </View>
  );
}

const CANDLES = [18, 24, 20, 30, 27, 36, 33, 44, 40, 52, 49, 62, 58, 72];

function ScreenArt() {
  return (
    <View
      width={190}
      height={128}
      borderRadius={10}
      borderWidth={2}
      borderColor="color7"
      backgroundColor="background"
      padding={10}
      transform={[{ rotate: '-4deg' }]}
    >
      <XStack flex={1} ai="flex-end" gap={4}>
        {CANDLES.map((h, i) => (
          <YStack key={i} flex={1} ai="center" height={h + 14} jc="flex-end">
            <View width={1} height={h + 10} backgroundColor="blue8" position="absolute" bottom={0} />
            <View width="100%" height={h * 0.45} borderRadius={1} backgroundColor="blue9" marginBottom={h * 0.3} />
          </YStack>
        ))}
      </XStack>
      <View
        position="absolute"
        right={14}
        bottom={10}
        width={34}
        height={16}
        borderRadius={4}
        backgroundColor="blue9"
      />
    </View>
  );
}

function ZeroArt() {
  return (
    <YStack ai="center" jc="flex-end" height={180}>
      <XStack position="absolute" bottom={12} gap={60}>
        <View
          width={0}
          height={0}
          borderLeftWidth={44}
          borderRightWidth={44}
          borderBottomWidth={40}
          borderLeftColor="transparent"
          borderRightColor="transparent"
          borderBottomColor="color4"
        />
        <View
          width={0}
          height={0}
          borderLeftWidth={36}
          borderRightWidth={36}
          borderBottomWidth={32}
          borderLeftColor="transparent"
          borderRightColor="transparent"
          borderBottomColor="color4"
        />
      </XStack>
      <View
        width={96}
        height={136}
        borderRadius={48}
        borderWidth={22}
        borderColor="blue9"
        marginBottom={8}
      />
      <View width={150} height={6} borderRadius={3} backgroundColor="color5" />
    </YStack>
  );
}

const CALENDAR = [true, true, true, false, true, true, true, true, false, true, false, true];

function CalendarArt() {
  return (
    <YStack
      width={176}
      borderRadius={8}
      borderWidth={2}
      borderColor="color7"
      backgroundColor="background"
      padding={10}
      gap={6}
    >
      <XStack jc="space-around" marginTop={-18} marginBottom={2}>
        {Array.from({ length: 8 }, (_, i) => (
          <View key={i} width={6} height={14} borderRadius={3} borderWidth={2} borderColor="color8" backgroundColor="background" />
        ))}
      </XStack>
      {[0, 1, 2].map((row) => (
        <XStack key={row} gap={6}>
          {CALENDAR.slice(row * 4, row * 4 + 4).map((on, i) => (
            <View
              key={i}
              flex={1}
              aspectRatio={1}
              borderWidth={1.5}
              borderColor="color7"
              borderRadius={2}
              ai="center"
              jc="center"
            >
              {on ? <Check size={20} color="blue9" strokeWidth={3} /> : null}
            </View>
          ))}
        </XStack>
      ))}
    </YStack>
  );
}

function IntroStats() {
  const stats = [
    { label: 'members', value: '120k+' },
    { label: 'uptime', value: '99.9%' },
    { label: 'ISO certified', value: '27001' },
  ];
  return (
    <XStack
      width="100%"
      maxWidth={300}
      backgroundColor="color2"
      borderRadius="5"
      paddingVertical="2.5"
      paddingHorizontal="2"
    >
      {stats.map((s, i) => (
        <YStack
          key={s.label}
          flex={1}
          ai="center"
          gap="1"
          borderLeftWidth={i === 0 ? 0 : 1}
          borderColor="color5"
        >
          <Text fontSize={11} color="color10">
            {s.label}
          </Text>
          <Text fontSize={14} fontWeight="600" color="color12">
            {s.value}
          </Text>
        </YStack>
      ))}
    </XStack>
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

function AutoPlayDemo() {
  const carousel = useCarousel({ loop: true, autoPlay: 2500 });
  return (
    <Frame>
      <Carousel carousel={carousel}>
        <Carousel.Content>{cards()}</Carousel.Content>
        <Carousel.Dots />
      </Carousel>
      <XStack jc="center" marginTop="2">
        <Button
          size="small"
          variant="secondary"
          aria-pressed={!carousel.isPlaying}
          onPress={carousel.isPlaying ? carousel.pause : carousel.play}
        >
          {carousel.isPlaying ? 'Pause' : 'Play'}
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
