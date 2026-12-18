import { useRef, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import {
  PeriodTracker,
  type PeriodOutcome,
  type PeriodTrackerHandle,
} from '@/components/v2/period-tracker';

const YEAR: PeriodOutcome[] = [
  'positive',
  'positive',
  'negative',
  'positive',
  'positive',
  'negative',
  'positive',
  'positive',
  'negative',
  'positive',
  'negative',
  'positive',
];

const plural = (word: string) => (n: number) => `${word} month${n === 1 ? '' : 's'}`;

export default function PeriodTrackerShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Period Tracker
          </Text>
          <Text fontSize={15} color="color10">
            A grid of periods that reveal one after another as positive, negative or empty,
            with tallies underneath that count up as the cells land.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s period-tracker`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/period-tracker.tsx</Text> into your
            project. Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Twelve months"
            description="Plays on mount on a white card that starts empty. Bare outcomes get Jan…Dec labels. Tally labels can be functions, for plurals. Screen readers get one generated summary (e.g. “12 months: 8 profitable months, 4 loss months”), and the result is announced once the reveal finishes."
            code={`const ref = useRef<PeriodTrackerHandle>(null);

<PeriodTracker
  ref={ref}
  periods={['positive', 'positive', 'negative', /* … 12 in all */]}
  unitLabel="months"
  positiveLabel={(n) => \`profitable month\${n === 1 ? '' : 's'}\`}
  negativeLabel={(n) => \`loss month\${n === 1 ? '' : 's'}\`}
  onComplete={() => setDone(true)}
/>
<Button onPress={() => ref.current?.replay()}>replay</Button>`}
          >
            <YearDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Play on demand"
            description="autoPlay={false} waits for replay(). finish() skips to the end."
            code={`<PeriodTracker ref={ref} autoPlay={false} interval={260} periods={periods} />

<Button onPress={() => ref.current?.replay()}>play</Button>
<Button onPress={() => ref.current?.finish()}>skip</Button>`}
          >
            <ManualDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Static"
            description="animated={false} shows the final state at once. Reduced motion does the same."
            code={`<PeriodTracker
  animated={false}
  periods={periods}
  positiveLabel="up months"
  negativeLabel="down months"
/>`}
          >
            <Frame>
              <PeriodTracker
                animated={false}
                periods={YEAR}
                positiveLabel="up months"
                negativeLabel="down months"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Custom labels, empty periods and colors"
            description="Any number of cells and columns. Empty periods are outlined and not counted."
            code={`<PeriodTracker
  columns={5}
  cellAspectRatio={1}
  interval={120}
  positiveColor="green9"
  header={<Text fontWeight="600">last 10 weeks</Text>}
  unitLabel="weeks"
  periods={[
    { label: 'W1', outcome: 'positive' },
    { label: 'W2', outcome: 'negative' },
    { label: 'W3', outcome: 'empty' },
    // …
  ]}
  positiveLabel="green weeks"
  negativeLabel="red weeks"
/>`}
          >
            <WeeksDemo />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function YearDemo() {
  const ref = useRef<PeriodTrackerHandle>(null);
  const [done, setDone] = useState(false);
  return (
    <Frame>
      <YStack ai="center" marginBottom="5" gap="3">
        <Text fontFamily="PT Serif Bold" fontSize={30} lineHeight="34px" color="color12" ta="center">
          we only earn{'\n'}
          <Text fontFamily="PT Serif Bold" fontSize={30} lineHeight="34px" color="blue9">
            when you earn
          </Text>
        </Text>
        <Text fontSize={15} lineHeight="21px" color="color10" ta="center">
          your membership counts only the months you finish up. in a down month, you pay
          nothing.
        </Text>
      </YStack>
      <PeriodTracker
        ref={ref}
        periods={YEAR}
        unitLabel="months"
        positiveLabel={plural('profitable')}
        negativeLabel={plural('loss')}
        onComplete={() => setDone(true)}
      />
      <XStack ai="center" jc="space-between" marginTop="4">
        <Text fontSize={13} color="color10">
          {done ? 'onComplete fired' : 'revealing…'}
        </Text>
        <Button
          size="small"
          variant="secondary"
          onPress={() => {
            setDone(false);
            ref.current?.replay();
          }}
        >
          replay
        </Button>
      </XStack>
    </Frame>
  );
}

function ManualDemo() {
  const ref = useRef<PeriodTrackerHandle>(null);
  return (
    <Frame>
      <PeriodTracker
        ref={ref}
        autoPlay={false}
        interval={260}
        periods={YEAR}
        unitLabel="months"
        positiveLabel={plural('profitable')}
        negativeLabel={plural('loss')}
      />
      <XStack gap="2" jc="center" marginTop="4">
        <Button size="small" onPress={() => ref.current?.replay()}>
          play
        </Button>
        <Button size="small" variant="secondary" onPress={() => ref.current?.finish()}>
          skip
        </Button>
      </XStack>
    </Frame>
  );
}

const WEEKS: PeriodOutcome[] = [
  'positive',
  'negative',
  'empty',
  'positive',
  'positive',
  'positive',
  'negative',
  'empty',
  'positive',
  'positive',
];

function WeeksDemo() {
  const ref = useRef<PeriodTrackerHandle>(null);
  return (
    <Frame>
      <PeriodTracker
        ref={ref}
        columns={5}
        cellAspectRatio={1}
        interval={120}
        positiveColor="green9"
        header={
          <Text fontSize={15} fontWeight="600" color="color12">
            last 10 weeks
          </Text>
        }
        unitLabel="weeks"
        periods={WEEKS.map((outcome, i) => ({ label: `W${i + 1}`, outcome }))}
        positiveLabel="green weeks"
        negativeLabel="red weeks"
      />
      <XStack jc="flex-end" marginTop="4">
        <Button size="small" variant="secondary" onPress={() => ref.current?.replay()}>
          replay
        </Button>
      </XStack>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={360} alignSelf="center">
      {children}
    </View>
  );
}
