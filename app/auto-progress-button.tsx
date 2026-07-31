import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { AutoProgressButton } from '@/components/ui/auto-progress-button';
import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';

export default function AutoProgressButtonShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s auto-progress-button`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Auto Progress Button
          </Text>
          <Text fontSize={15} color="$color10">
            A pill button that auto-fires after a duration, with a paired cancel button.
            The first cancel press animates the fill to full and stops the auto-trigger;
            the second cancel press fires its own onPress.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes{' '}
            <Text fontFamily="$mono">components/ui/auto-progress-button.tsx</Text> into
            your project. Requires <Text fontFamily="$mono">tamagui</Text>,{' '}
            <Text fontFamily="$mono">react-native-reanimated</Text>, and{' '}
            <Text fontFamily="$mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Default"
            description="Press the X to cancel the auto-trigger — the fill smoothly animates to 100% and stops. Press X again to fire onCancelPress, or press Continue to fire onPress."
            code={`<AutoProgressButton
  duration={4000}
  onPress={() => {}}
  onCancelPress={() => {}}
>
  Continue
</AutoProgressButton>`}
          >
            <DefaultDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default), large."
            code={`<AutoProgressButton size="small" duration={4000} ...>Continue</AutoProgressButton>
<AutoProgressButton size="medium" duration={4000} ...>Continue</AutoProgressButton>
<AutoProgressButton size="large" duration={4000} ...>Continue</AutoProgressButton>`}
          >
            <SizesDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Short duration"
            description="A 1500ms timer — useful for snappy confirmations."
            code={`<AutoProgressButton duration={1500} ...>Continue</AutoProgressButton>`}
          >
            <ShortDurationDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="No countdown, no press."
            code={`<AutoProgressButton disabled duration={4000} ...>Continue</AutoProgressButton>`}
          >
            <View width="100%" maxWidth={320}>
              <AutoProgressButton
                disabled
                duration={4000}
                onPress={() => {}}
                onCancelPress={() => {}}
              >
                Continue
              </AutoProgressButton>
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function DefaultDemo() {
  const [key, setKey] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const append = (entry: string) => setLog((l) => [...l.slice(-3), entry]);
  return (
    <YStack width="100%" maxWidth={320} gap="$3">
      <AutoProgressButton
        key={key}
        duration={4000}
        onPress={() => append('onPress fired')}
        onCancelPress={() => append('onCancelPress fired')}
      >
        Continue
      </AutoProgressButton>
      <View ai="center">
        <Button variant="link" size="small" onPress={() => { setKey((k) => k + 1); setLog([]); }}>
          Replay
        </Button>
      </View>
      {log.length > 0 && (
        <YStack gap="$1" padding="$2" backgroundColor="$color2" borderRadius="$3">
          {log.map((entry, i) => (
            <Text key={i} fontSize={12} fontFamily="$mono" color="$color11">
              {entry}
            </Text>
          ))}
        </YStack>
      )}
    </YStack>
  );
}

function SizesDemo() {
  const [key, setKey] = useState(0);
  return (
    <YStack width="100%" maxWidth={320} gap="$3">
      <AutoProgressButton
        key={`s-${key}`}
        size="small"
        duration={4000}
        onPress={() => {}}
        onCancelPress={() => {}}
      >
        Continue
      </AutoProgressButton>
      <AutoProgressButton
        key={`m-${key}`}
        size="medium"
        duration={4000}
        onPress={() => {}}
        onCancelPress={() => {}}
      >
        Continue
      </AutoProgressButton>
      <AutoProgressButton
        key={`l-${key}`}
        size="large"
        duration={4000}
        onPress={() => {}}
        onCancelPress={() => {}}
      >
        Continue
      </AutoProgressButton>
      <View ai="center">
        <Button variant="link" size="small" onPress={() => setKey((k) => k + 1)}>
          Replay all
        </Button>
      </View>
    </YStack>
  );
}

function ShortDurationDemo() {
  const [key, setKey] = useState(0);
  return (
    <YStack width="100%" maxWidth={320} gap="$3">
      <AutoProgressButton
        key={key}
        duration={1500}
        onPress={() => {}}
        onCancelPress={() => {}}
      >
        Continue
      </AutoProgressButton>
      <View ai="center">
        <Button variant="link" size="small" onPress={() => setKey((k) => k + 1)}>
          Replay
        </Button>
      </View>
    </YStack>
  );
}
