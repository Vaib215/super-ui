import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { SuccessCheck, type SuccessCheckState } from '@/components/v2/success-check';

export default function SuccessCheckShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Success Check
          </Text>
          <Text fontSize={15} color="color10">
            A filled circle that pops in and draws its check, fades a label in below, then can
            collapse into a compact inline pill that moves out of the way. The label is announced to
            screen readers when the check appears; with reduced motion on it simply fades.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s success-check`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/success-check.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Sequence"
            description="Pops in, draws the check, shows the label, then collapseAfter shrinks it into a pill and compactPosition='top' lifts it to the top edge. Content can follow once onDone reports 'compact'."
            code={`const [ready, setReady] = useState(false);

<SuccessCheck
  label="you're in"
  collapseAfter={700}
  compactPosition="top"
  height={320}
  onDone={(state) => state === 'compact' && setReady(true)}
/>
{ready && <NextContent />}`}
          >
            <SequenceDemo />
          </ComponentPreview>

          <ComponentPreview
            title="States"
            description="Control it with state: hidden, shown or compact. Any state can move to any other."
            code={`const [state, setState] = useState<SuccessCheckState>('shown');

<SuccessCheck state={state} label="you're in" height={180} />`}
          >
            <StatesDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Compact pill"
            description="Start in the compact state with animateOnMount={false} to use it as an inline badge."
            code={`<SuccessCheck
  defaultState="compact"
  animateOnMount={false}
  label="you're in"
  minHeight={40}
/>`}
          >
            <SuccessCheck
              defaultState="compact"
              animateOnMount={false}
              label="you're in"
              minHeight={40}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes and colors"
            description="Leave out the label for a bare check (pass announcement to say something other than 'Success'). size, color and checkColor take numbers, theme tokens or colors."
            code={`<SuccessCheck size={48} announcement="Saved" />
<SuccessCheck size={64} color="green10" />
<SuccessCheck size={64} color="color12" checkColor="background" />`}
          >
            <ReplayRow />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function SequenceDemo() {
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);
  return (
    <YStack width="100%" maxWidth={320} alignSelf="center" gap="3">
      <View height={320} borderRadius="4" backgroundColor="background" overflow="hidden">
        <View paddingTop="4">
          <SuccessCheck
            key={run}
            label="you're in"
            collapseAfter={700}
            compactPosition="top"
            height={304}
            onDone={(state) => state === 'compact' && setReady(true)}
          />
        </View>
        {ready && (
          <YStack position="absolute" top={84} left={0} right={0} paddingHorizontal="4" gap="2">
            <Text
              fontFamily="PT Serif Bold"
              fontSize={26}
              lineHeight="30px"
              ta="center"
              color="color12"
            >
              let's set things up for you
            </Text>
            <Text fontSize={14} ta="center" color="color11">
              answer a few quick questions so we can tailor the next steps.
            </Text>
          </YStack>
        )}
      </View>
      <Button
        size="small"
        variant="secondary"
        alignSelf="center"
        onPress={() => {
          setReady(false);
          setRun((r) => r + 1);
        }}
      >
        Replay
      </Button>
    </YStack>
  );
}

const STATES: SuccessCheckState[] = ['hidden', 'shown', 'compact'];

function StatesDemo() {
  const [state, setState] = useState<SuccessCheckState>('shown');
  const [settled, setSettled] = useState<SuccessCheckState | null>(null);
  return (
    <YStack width="100%" maxWidth={320} alignSelf="center" gap="3">
      <SuccessCheck state={state} label="you're in" height={180} onDone={setSettled} />
      <XStack gap="2" jc="center">
        {STATES.map((s) => (
          <Button
            key={s}
            size="small"
            variant={s === state ? undefined : 'secondary'}
            onPress={() => setState(s)}
          >
            {s}
          </Button>
        ))}
      </XStack>
      <Text fontSize={12} color="color10" ta="center">
        onDone: {settled ?? '—'}
      </Text>
    </YStack>
  );
}

function ReplayRow() {
  const [run, setRun] = useState(0);
  return (
    <YStack gap="3" ai="center">
      <XStack key={run} gap="5" jc="center" ai="center">
        <SuccessCheck size={48} width={56} minHeight={64} announcement="Saved" />
        <SuccessCheck size={64} color="green10" width={72} minHeight={80} />
        <SuccessCheck size={64} color="color12" checkColor="background" width={72} minHeight={80} />
      </XStack>
      <Button size="small" variant="secondary" onPress={() => setRun((r) => r + 1)}>
        Replay
      </Button>
    </YStack>
  );
}
