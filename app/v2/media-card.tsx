import { BookOpen, Headphones } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { MediaCard } from '@/components/v2/media-card';

export default function MediaCardShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Media Card
          </Text>
          <Text fontSize={15} color="color10">
            A pressable grey card with a serif title and a small thumbnail with a play button, for
            a video, a guide or anything to open. The thumbnail takes an image source or any element.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s media-card`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/media-card.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>, <Text fontFamily="mono">expo-image</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Serif title, muted subtitle, and a 104 × 64 thumbnail with a 32px translucent blue play button on the right. The whole card is one button."
            code={`<MediaCard
  title="watch strategy video"
  subtitle="How the ₹25K portfolio invests"
  thumbnail={require('./video-still.jpg')}
  onPress={openVideo}
/>`}
          >
            <PressDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Figma match"
            description='The "watch strategy video" card from the basket details screen: 88px tall on a 345px column, padding 12 / 12 / 12 / 18, a 19/26 Fraunces SemiBold title and a 104 × 64 thumbnail with a 32px play button in the brand blue at 60%. Pass your loaded Fraunces face as titleFontFamily and the body font as fontFamily (left out here: this site loads neither).'
            code={`<MediaCard
  title="watch strategy video"
  subtitle="How the ₹1L basket trades"
  titleFontFamily="Fraunces_600SemiBold"
  fontFamily="figtree"
  overlayColor="#0164FD"
  thumbnail={require('./strategy-video.png')}
  onPress={openVideo}
/>`}
          >
            <Frame>
              <MediaCard
                title="watch strategy video"
                subtitle="How the ₹1L basket trades"
                overlayColor="#0164FD"
                thumbnail={<Thumb variant="studio" />}
                onPress={() => {}}
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Duration and left thumbnail"
            description='duration adds a corner badge. thumbnailPosition="left" flips the layout.'
            code={`<MediaCard
  title="how rebalancing works"
  subtitle="A 2-minute explainer"
  duration="2:14"
  thumbnail={still}
  thumbnailPosition="left"
  onPress={open}
/>`}
          >
            <Frame>
              <YStack gap="3">
                <MediaCard
                  title="how rebalancing works"
                  subtitle="A 2-minute explainer"
                  duration="2:14"
                  thumbnail={<Thumb variant="ocean" />}
                  thumbnailPosition="left"
                  onPress={() => {}}
                />
                <MediaCard
                  title="market recap"
                  subtitle="This week in 90 seconds"
                  duration="1:32"
                  thumbnail={<Thumb variant="sunset" />}
                  onPress={() => {}}
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Overlay icon"
            description="overlayIcon swaps the play glyph for another icon in the same circle, or hides it with null. overlayColor recolours the circle."
            code={`<MediaCard title="read the guide" subtitle="5 min read" overlayIcon={BookOpen} overlayColor="green10" thumbnail={cover} onPress={open} />
<MediaCard title="listen instead" subtitle="Podcast · 12 min" overlayIcon={Headphones} overlayColor="purple10" thumbnail={cover} onPress={open} />
<MediaCard title="fees, explained" subtitle="No play button" overlayIcon={null} thumbnail={cover} onPress={open} />`}
          >
            <Frame>
              <YStack gap="3">
                <MediaCard
                  title="read the guide"
                  subtitle="5 min read"
                  overlayIcon={BookOpen}
                  overlayColor="green10"
                  thumbnail={<Thumb variant="mint" />}
                  onPress={() => {}}
                />
                <MediaCard
                  title="listen instead"
                  subtitle="Podcast · 12 min"
                  overlayIcon={Headphones}
                  overlayColor="purple10"
                  thumbnail={<Thumb variant="dusk" />}
                  onPress={() => {}}
                />
                <MediaCard
                  title="fees, explained"
                  subtitle="No play button"
                  overlayIcon={null}
                  thumbnail={<Thumb variant="sunset" />}
                  onPress={() => {}}
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes and fonts"
            description="thumbnailWidth / thumbnailHeight / thumbnailRadius resize the thumbnail and overlaySize / overlayOpacity the play button; titleFontFamily replaces the serif and fontFamily sets the subtitle font."
            code={`<MediaCard
  title="Getting started"
  subtitle="Set up your account in three steps"
  titleFontFamily="$body"
  titleProps={{ fontSize: 16, fontWeight: '600' }}
  thumbnailWidth={64}
  thumbnailHeight={64}
  overlaySize={24}
  overlayOpacity={1}
  thumbnail={cover}
  onPress={open}
/>`}
          >
            <Frame>
              <MediaCard
                title="Getting started"
                subtitle="Set up your account in three steps"
                titleFontFamily="$body"
                titleProps={{ fontSize: 16, fontWeight: '600' }}
                thumbnailWidth={64}
                thumbnailHeight={64}
                overlaySize={24}
                overlayOpacity={1}
                thumbnail={<Thumb variant="ocean" />}
                onPress={() => {}}
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Dimmed, not focusable, and ignores presses."
            code={`<MediaCard disabled title="coming soon" subtitle="Available next week" thumbnail={cover} onPress={open} />`}
          >
            <Frame>
              <MediaCard
                disabled
                title="coming soon"
                subtitle="Available next week"
                thumbnail={<Thumb variant="dusk" />}
                onPress={() => {}}
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description='The card is a single button named "title, subtitle, duration" (override with aria-label). The thumbnail and play icon are decorative. Tab focuses it with a blue ring; Enter or Space opens it. Press feedback is a slight scale that turns off with reduced motion.'
            code={`<MediaCard
  aria-label="Play video: how rebalancing works, 2 minutes"
  title="how rebalancing works"
  thumbnail={still}
  onPress={open}
/>`}
          >
            <Frame>
              <MediaCard
                aria-label="Play video: how rebalancing works, 2 minutes"
                title="how rebalancing works"
                thumbnail={<Thumb variant="ocean" />}
                onPress={() => {}}
              />
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function PressDemo() {
  const [plays, setPlays] = useState(0);
  return (
    <Frame>
      <YStack gap="3">
        <MediaCard
          title="watch strategy video"
          subtitle="How the ₹25K portfolio invests"
          thumbnail={<Thumb variant="studio" />}
          onPress={() => setPlays((n) => n + 1)}
        />
        <Text fontSize={12} color="color10" ta="center" aria-live="polite">
          {plays ? `Opened ${plays} time${plays === 1 ? '' : 's'}` : 'Press the card'}
        </Text>
      </YStack>
    </Frame>
  );
}

const PALETTES = {
  studio: ['#1b1d22', '#3a3127', '#c79a5b'],
  ocean: ['#0b2545', '#13315c', '#8da9c4'],
  sunset: ['#3d1a2e', '#b23a48', '#f6ae2d'],
  mint: ['#0f3d3e', '#1f7a6d', '#b8f2e6'],
  dusk: ['#1a1433', '#4b3b8f', '#c3b8ff'],
} as const;

/** Generated stand-in for a video still: a gradient "room" with a soft lamp glow and a chart line. */
function Thumb({ variant }: { variant: keyof typeof PALETTES }) {
  const [dark, mid, light] = PALETTES[variant];
  const id = `thumb-${variant}`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 84 52" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={mid} />
          <Stop offset="1" stopColor={dark} />
        </LinearGradient>
        <LinearGradient id={`${id}-glow`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={light} stopOpacity="0.9" />
          <Stop offset="1" stopColor={light} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Rect width="84" height="52" fill={`url(#${id}-bg)`} />
      <Circle cx="68" cy="16" r="14" fill={`url(#${id}-glow)`} />
      <Path
        d="M0 44 L14 38 L26 41 L40 30 L52 34 L66 22 L84 26 L84 52 L0 52 Z"
        fill={dark}
        opacity={0.55}
      />
      <Path
        d="M0 44 L14 38 L26 41 L40 30 L52 34 L66 22 L84 26"
        stroke={light}
        strokeWidth={1.2}
        fill="none"
        opacity={0.8}
      />
    </Svg>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={345} alignSelf="center">
      {children}
    </View>
  );
}
