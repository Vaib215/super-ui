import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { PulseBlink } from '@/components/ui/pulse-blink';

export default function PulseBlinkShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s pulse-blink`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Pulse Blink
          </Text>
          <Text fontSize={15} color="$color10">
            Wrapper that fades its children in and out on an infinite loop. Useful for
            live indicators, recording dots, or drawing attention to a status.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/pulse-blink.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Live indicator"
            description="Wrap a dot to signal an active or live status."
            code={`<XStack gap="$2" ai="center">
  <PulseBlink>
    <View w={8} h={8} br={4} backgroundColor="$red11" />
  </PulseBlink>
  <Text fontSize={13} color="$color11">Live</Text>
</XStack>`}
          >
            <XStack gap="$2" ai="center">
              <PulseBlink>
                <View w={8} h={8} br={4} backgroundColor="$red11" />
              </PulseBlink>
              <Text fontSize={13} color="$color11">
                Live
              </Text>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Duration"
            description="`duration` is the full fade-out + fade-in cycle in ms. Default is 1000."
            code={`<PulseBlink duration={400}>
  <View w={12} h={12} br={6} backgroundColor="$green11" />
</PulseBlink>
<PulseBlink duration={1200}>
  <View w={12} h={12} br={6} backgroundColor="$blue11" />
</PulseBlink>
<PulseBlink duration={2400}>
  <View w={12} h={12} br={6} backgroundColor="$orange11" />
</PulseBlink>`}
          >
            <XStack gap="$4" ai="center">
              <PulseBlink duration={400}>
                <View w={12} h={12} br={6} backgroundColor="$green11" />
              </PulseBlink>
              <PulseBlink duration={1200}>
                <View w={12} h={12} br={6} backgroundColor="$blue11" />
              </PulseBlink>
              <PulseBlink duration={2400}>
                <View w={12} h={12} br={6} backgroundColor="$orange11" />
              </PulseBlink>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Min opacity"
            description="`minOpacity` controls how faded the dim state gets. 0 fades fully out; 1 disables the effect."
            code={`<PulseBlink minOpacity={0}>
  <View w={16} h={16} br={8} backgroundColor="$red11" />
</PulseBlink>
<PulseBlink minOpacity={0.5}>
  <View w={16} h={16} br={8} backgroundColor="$red11" />
</PulseBlink>`}
          >
            <XStack gap="$4" ai="center">
              <PulseBlink minOpacity={0}>
                <View w={16} h={16} br={8} backgroundColor="$red11" />
              </PulseBlink>
              <PulseBlink minOpacity={0.5}>
                <View w={16} h={16} br={8} backgroundColor="$red11" />
              </PulseBlink>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Blink text"
            description="Works with any child, not just a dot."
            code={`<PulseBlink duration={800}>
  <Text fontSize={13} fontWeight="600" color="$red11">REC</Text>
</PulseBlink>`}
          >
            <XStack gap="$2" ai="center">
              <PulseBlink duration={800}>
                <View w={8} h={8} br={4} backgroundColor="$red11" />
              </PulseBlink>
              <PulseBlink duration={800}>
                <Text fontSize={13} fontWeight="600" color="$red11">
                  REC
                </Text>
              </PulseBlink>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Paused"
            description="Set `paused` to freeze the animation at full opacity."
            code={`<PulseBlink paused>
  <View w={12} h={12} br={6} backgroundColor="$color10" />
</PulseBlink>`}
          >
            <PulseBlink paused>
              <View w={12} h={12} br={6} backgroundColor="$color10" />
            </PulseBlink>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
