import { ArrowUpRight, ExternalLink, Info } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { TextLink } from '@/components/v2/text-link';

export default function TextLinkShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Text Link
          </Text>
          <Text fontSize={15} color="color10">
            Underlined text with a trailing chevron for "learn more" style links. Swap or hide the
            icon, change size and color.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s text-link`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/text-link.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Tap it: the counter shows onPress firing."
            code={`<TextLink onPress={openExplainer}>How it's counted</TextLink>`}
          >
            <PressDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            code={`<TextLink size="sm">How it's counted</TextLink>
<TextLink size="md">How it's counted</TextLink>
<TextLink size="lg">How it's counted</TextLink>`}
          >
            <YStack gap="4" ai="center">
              <TextLink size="sm" alignSelf="center">
                How it's counted
              </TextLink>
              <TextLink size="md" alignSelf="center">
                How it's counted
              </TextLink>
              <TextLink size="lg" alignSelf="center">
                How it's counted
              </TextLink>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Colors"
            description="color sets the text, iconColor the icon."
            code={`<TextLink color="blue10" iconColor="blue10">See the full breakdown</TextLink>
<TextLink color="color10">Read the methodology</TextLink>`}
          >
            <YStack gap="4" ai="center">
              <TextLink color="blue10" iconColor="blue10" alignSelf="center">
                See the full breakdown
              </TextLink>
              <TextLink color="color10" alignSelf="center">
                Read the methodology
              </TextLink>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Swap or hide the icon"
            description="Pass any icon component, put it first, or pass null to drop it. underline={false} removes the underline."
            code={`<TextLink icon={ArrowUpRight}>Open the report</TextLink>
<TextLink icon={Info} iconPosition="start">What does this mean?</TextLink>
<TextLink icon={null}>Terms apply</TextLink>
<TextLink icon={ExternalLink} underline={false}>Help center</TextLink>`}
          >
            <YStack gap="4" ai="center">
              <TextLink icon={ArrowUpRight} alignSelf="center">
                Open the report
              </TextLink>
              <TextLink icon={Info} iconPosition="start" alignSelf="center">
                What does this mean?
              </TextLink>
              <TextLink icon={null} alignSelf="center">
                Terms apply
              </TextLink>
              <TextLink icon={ExternalLink} underline={false} alignSelf="center">
                Help center
              </TextLink>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            code={`<TextLink disabled>How it's counted</TextLink>`}
          >
            <TextLink disabled alignSelf="center">
              How it's counted
            </TextLink>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function PressDemo() {
  const [count, setCount] = useState(0);
  return (
    <YStack gap="3" ai="center">
      <TextLink alignSelf="center" onPress={() => setCount((c) => c + 1)}>
        How it's counted
      </TextLink>
      <Text fontSize={12} color="color10">
        pressed {count} {count === 1 ? 'time' : 'times'}
      </Text>
    </YStack>
  );
}
