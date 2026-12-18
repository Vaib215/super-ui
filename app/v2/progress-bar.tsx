import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { ProgressBar } from '@/components/v2/progress-bar';

export default function ProgressBarShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Progress Bar
          </Text>
          <Text fontSize={15} color="color10">
            Thin rounded light grey track with a fill. Determinate, indeterminate, or a timed fill
            that calls onComplete, like a splash-screen loader.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s progress-bar`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/progress-bar.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-worklets</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Splash loader"
            description="A short centred bar that fills over duration, then calls onComplete. Change the key to replay."
            code={`<ProgressBar
  width={96}
  alignSelf="center"
  duration={2500}
  onComplete={() => router.replace('/welcome')}
/>`}
          >
            <SplashDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Determinate"
            description="value runs from 0 to 1 and animates between changes. The default is a 4px light grey track with a blue fill, exposed as a progress bar with aria-valuenow 0 to 100."
            code={`<ProgressBar value={answered / total} />`}
          >
            <DeterminateDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Indeterminate"
            description="A segment slides across the track as a CSS animation (no per-frame JS). With reduced motion on, it shows a still, faded fill instead. Screen readers hear a busy progress bar with no value."
            code={`<ProgressBar indeterminate />
<ProgressBar indeterminate thickness={6} color="color12" trackColor="color3" />`}
          >
            <YStack gap="5" width="100%" maxWidth={320} alignSelf="center">
              <ProgressBar indeterminate />
              <ProgressBar indeterminate thickness={6} color="color12" trackColor="color3" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Pause a timed fill"
            description="paused freezes the fill where it is; unpausing continues it."
            code={`<ProgressBar duration={6000} paused={paused} onComplete={done} />`}
          >
            <PauseDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes and colors"
            description="width, thickness, color, trackColor and rounded are all props."
            code={`<ProgressBar value={0.3} />
<ProgressBar value={0.5} thickness={6} color="green10" />
<ProgressBar value={0.7} thickness={8} color="red10" trackColor="red4" />
<ProgressBar value={0.9} thickness={10} rounded={false} color="color12" />`}
          >
            <YStack gap="5" width="100%" maxWidth={320} alignSelf="center">
              <ProgressBar value={0.3} />
              <ProgressBar value={0.5} thickness={6} color="green10" />
              <ProgressBar value={0.7} thickness={8} color="red10" trackColor="red4" />
              <ProgressBar value={0.9} thickness={10} rounded={false} color="color12" />
            </YStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function SplashDemo() {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  return (
    <YStack gap="4" ai="center" paddingVertical="5">
      <Text fontFamily="PT Serif Bold" fontSize={22} color="color12">
        loading your app
      </Text>
      <ProgressBar
        key={run}
        width={96}
        alignSelf="center"
        duration={2500}
        onComplete={() => setDone(true)}
      />
      <Text fontSize={12} color="color10">
        {done ? 'onComplete fired' : 'filling…'}
      </Text>
      <Button
        size="small"
        variant="secondary"
        onPress={() => {
          setDone(false);
          setRun((r) => r + 1);
        }}
      >
        Replay
      </Button>
    </YStack>
  );
}

function DeterminateDemo() {
  const total = 6;
  const [answered, setAnswered] = useState(2);
  return (
    <YStack gap="4" width="100%" maxWidth={320} alignSelf="center">
      <ProgressBar value={answered / total} aria-label="Questions answered" />
      <XStack ai="center" jc="space-between">
        <Button
          size="small"
          variant="secondary"
          disabled={answered === 0}
          onPress={() => setAnswered((a) => Math.max(0, a - 1))}
        >
          Back
        </Button>
        <Text fontSize={13} color="color11">
          {answered} of {total}
        </Text>
        <Button
          size="small"
          disabled={answered === total}
          onPress={() => setAnswered((a) => Math.min(total, a + 1))}
        >
          Next
        </Button>
      </XStack>
    </YStack>
  );
}

function PauseDemo() {
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  return (
    <YStack gap="4" width="100%" maxWidth={320} alignSelf="center">
      <ProgressBar key={run} duration={6000} paused={paused} onComplete={() => setDone(true)} />
      <XStack ai="center" jc="space-between">
        <Button
          size="small"
          variant="secondary"
          disabled={done}
          onPress={() => setPaused((p) => !p)}
        >
          {paused ? 'Resume' : 'Pause'}
        </Button>
        <Text fontSize={13} color="color11">
          {done ? 'done' : paused ? 'paused' : 'running'}
        </Text>
        <Button
          size="small"
          onPress={() => {
            setDone(false);
            setPaused(false);
            setRun((r) => r + 1);
          }}
        >
          Restart
        </Button>
      </XStack>
    </YStack>
  );
}
