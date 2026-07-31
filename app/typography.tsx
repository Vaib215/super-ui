import { ArrowRight, Sparkles, Star } from '@tamagui/lucide-icons-2';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Br, H1, Hr, P, Small, Vr } from '@/components/ui/typography';

export default function TypographyShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s typography`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Typography
          </Text>
          <Text fontSize={15} color="$color10">
            H1, P and Small text primitives with inline-icon support, plus Hr,
            Vr and Br for layout breaks.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes{' '}
            <Text fontFamily="$mono">components/ui/typography.tsx</Text> into
            your project. Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">@expo-google-fonts/pt-serif</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="H1"
            description="PT Serif, regular weight, $6 default. Override fontSize/fontWeight via props."
            code={`<H1>The quick brown fox</H1>
<H1 fontSize="$9">Larger heading</H1>
<H1 fontWeight="700">Bold serif</H1>`}
          >
            <YStack gap="$3" ai="flex-start">
              <H1>The quick brown fox</H1>
              <H1 fontSize="$9">Larger heading</H1>
              <H1 fontWeight="700" fontFamily="PT Serif Bold">
                Bold serif
              </H1>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="P"
            description="Inter, 500 weight, $4 default. Use for body copy."
            code={`<P>Body copy in Inter, weight 500.</P>
<P fontSize="$5">Slightly larger body copy.</P>`}
          >
            <YStack gap="$3" ai="flex-start">
              <P>Body copy in Inter, weight 500.</P>
              <P fontSize="$5">Slightly larger body copy.</P>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Small"
            description="Inter, 400 weight, $2 default. Use for captions and helper text."
            code={`<Small>Small caption text in Inter 400.</Small>`}
          >
            <Small>Small caption text in Inter 400.</Small>
          </ComponentPreview>

          <ComponentPreview
            title="Inline icons"
            description="Pass `icon` or `iconAfter` props. They get auto-sized and aligned to the text — no need to break the text yourself."
            code={`<H1 icon={Sparkles}>Featured</H1>
<P icon={Star} iconAfter={ArrowRight}>
  Read more about this article
</P>
<Small iconAfter={ArrowRight}>Learn more</Small>`}
          >
            <YStack gap="$3" ai="flex-start">
              <H1 icon={Sparkles}>Featured</H1>
              <P icon={Star} iconAfter={ArrowRight}>
                Read more about this article
              </P>
              <Small iconAfter={ArrowRight}>Learn more</Small>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Hr — horizontal rule"
            description="Wraps Tamagui's Separator. Use to visually break content vertically."
            code={`<P>Above the divider</P>
<Hr />
<P>Below the divider</P>`}
          >
            <YStack gap="$3" width="100%" maxWidth={420}>
              <P>Above the divider</P>
              <Hr />
              <P>Below the divider</P>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Vr — vertical rule"
            description="A vertical separator. Place it between inline elements inside a row."
            code={`<XStack ai="center" gap="$3" height={32}>
  <P>Home</P>
  <Vr />
  <P>About</P>
  <Vr />
  <P>Contact</P>
</XStack>`}
          >
            <XStack ai="center" gap="$3" height={32}>
              <P>Home</P>
              <Vr />
              <P>About</P>
              <Vr />
              <P>Contact</P>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Br — line break / spacing"
            description="An empty spacer. Defaults to $2 of vertical space."
            code={`<P>First paragraph</P>
<Br />
<P>Second paragraph, separated by a Br</P>
<Br size={24} />
<P>Third paragraph, separated by 24px</P>`}
          >
            <YStack ai="flex-start">
              <P>First paragraph</P>
              <Br />
              <P>Second paragraph, separated by a Br</P>
              <Br size={24} />
              <P>Third paragraph, separated by 24px</P>
            </YStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
