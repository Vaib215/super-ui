import { useEffect, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Spinner } from '@/components/v2/spinner';

export default function SpinnerShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Spinner
          </Text>
          <Text fontSize={15} color="color10">
            Rotating arc with an optional label beside or below it. Exposed as a busy progress bar;
            label changes are announced politely. The arc stays still when the OS asks for reduced
            motion.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s spinner`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/spinner.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="With a label"
            description="The inline status under a code input."
            code={`<Spinner label="verifying…" />`}
          >
            <Spinner label="verifying…" alignSelf="center" />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="sm (16), md (22, default), lg (32), or any number of px."
            code={`<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />
<Spinner size={48} thickness={4} />`}
          >
            <XStack gap="6" ai="center" jc="center">
              <Spinner size="sm" />
              <Spinner size="md" />
              <Spinner size="lg" />
              <Spinner size={48} thickness={4} />
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Colors, track and arc"
            description="color and trackColor take theme tokens or CSS colors. arc sets how much of the ring is drawn."
            code={`<Spinner color="color12" />
<Spinner color="green10" trackColor="color4" />
<Spinner color="red10" arc={0.3} duration={600} />
<Spinner size="lg" color="blue10" trackColor="blue4" arc={0.25} />`}
          >
            <XStack gap="6" ai="center" jc="center">
              <Spinner color="color12" />
              <Spinner color="green10" trackColor="color4" />
              <Spinner color="red10" arc={0.3} duration={600} />
              <Spinner size="lg" color="blue10" trackColor="blue4" arc={0.25} />
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Label positions"
            code={`<Spinner size="sm" label="saving" />
<Spinner size="lg" label="analyzing your answers" labelPosition="bottom" />`}
          >
            <YStack gap="6" ai="center">
              <Spinner size="sm" label="saving" />
              <Spinner size="lg" label="analyzing your answers" labelPosition="bottom" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Paused"
            description="paused freezes the arc where it is, e.g. while a request is waiting on the user."
            code={`<Spinner paused={paused} label={paused ? 'paused' : 'syncing…'} />`}
          >
            <PausedDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Swap for a result"
            description="A typical flow: show the spinner while a request runs, then replace it."
            code={`{verifying ? (
  <Spinner label="verifying…" />
) : (
  <Text color="green10">verified</Text>
)}`}
          >
            <SwapDemo />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function SwapDemo() {
  const [verifying, setVerifying] = useState(true);
  useEffect(() => {
    if (!verifying) return;
    const t = setTimeout(() => setVerifying(false), 2000);
    return () => clearTimeout(t);
  }, [verifying]);
  return (
    <YStack gap="3" ai="center" minHeight={60} jc="center">
      {verifying ? (
        <Spinner label="verifying…" />
      ) : (
        <Text fontSize={16} color="green10">
          verified
        </Text>
      )}
      <DemoLink onPress={() => setVerifying(true)}>replay</DemoLink>
    </YStack>
  );
}

function PausedDemo() {
  const [paused, setPaused] = useState(false);
  return (
    <YStack gap="3" ai="center">
      <Spinner paused={paused} label={paused ? 'paused' : 'syncing…'} />
      <DemoLink onPress={() => setPaused((p) => !p)}>{paused ? 'resume' : 'pause'}</DemoLink>
    </YStack>
  );
}

function DemoLink({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
  return (
    <Text
      role="button"
      tabIndex={0}
      fontSize={12}
      color="color10"
      textDecorationLine="underline"
      cursor="pointer"
      onPress={onPress}
      onKeyDown={(e: any) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onPress();
      }}
    >
      {children}
    </Text>
  );
}
