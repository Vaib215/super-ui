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

// 16 months, losses in months 2, 6, 10 and 13: twelve profitable months in all.
const SIXTEEN: PeriodOutcome[] = Array.from({ length: 16 }, (_, i) =>
  [1, 5, 9, 12].includes(i) ? 'negative' : 'positive',
);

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
            A grid of periods that reveal one after another as positive, negative or empty. Positive
            cells show a running count, negative ones a caption, and the tallies underneath count up
            as the cells land, with optional notes and a legend.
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
            title="Counting months"
            description="Plays on mount on a card that starts empty. Positive cells get a coin and a running count (1, 2, 3 … skipping losses); negative cells get negativeCaption. Bare outcomes are labelled Jan, Feb … and wrap after December. The legend sits under the grid, and the tally notes fade in once every cell has landed. Screen readers get one generated summary, announced when the reveal finishes."
            code={`const ref = useRef<PeriodTrackerHandle>(null);

<PeriodTracker
  ref={ref}
  periods={periods} // 16 outcomes: 12 'positive', 4 'negative'
  unitLabel="months"
  negativeCaption="Free"
  legend={{ positive: 'Profitable · counts', negative: 'Loss · no platform fee' }}
  positiveLabel={(n) => \`profitable month\${n === 1 ? '' : 's'}\`}
  negativeLabel={(n) => \`loss month\${n === 1 ? '' : 's'}\`}
  positiveNote="Done in 16 months"
  negativeNote="On us · free"
  positiveColor="#0164FD"
  positiveTint="#E6F0FF"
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
  negativeCaption="Free"
  positiveLabel="up months"
  negativeLabel="down months"
/>`}
          >
            <Frame>
              <PeriodTracker
                animated={false}
                periods={YEAR}
                negativeCaption="Free"
                positiveLabel="up months"
                negativeLabel="down months"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Custom labels, empty periods and colors"
            description="Any number of cells and columns. Empty periods get a dashed border, emptyCaption, and are not counted."
            code={`<PeriodTracker
  columns={5}
  interval={120}
  positiveColor="green10"
  positiveTint="green3"
  negativeCaption="red"
  emptyCaption="no data"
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

          <ComponentPreview
            title="Solid cells"
            description="variant=&quot;solid&quot; fills positive cells with a check and outlines negative ones with a cross, the month under the icon. positiveColor, negativeColor and negativeTint recolor it."
            code={`<PeriodTracker
  variant="solid"
  periods={periods}
  legend={{ positive: 'up', negative: 'down' }}
  legendPosition="top"
  positiveLabel="up months"
  negativeLabel="down months"
/>`}
          >
            <Frame>
              <PeriodTracker
                variant="solid"
                animated={false}
                periods={YEAR}
                legend={{ positive: 'up', negative: 'down' }}
                legendPosition="top"
                positiveLabel="up months"
                negativeLabel="down months"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Fonts and labels"
            description="fontFamily sets every label, count and note (a font token or a loaded family such as Figtree). monthLabels and startMonth change the generated labels; coin takes a symbol or any node, formatCount formats the count, and a period's caption replaces its bottom row."
            code={`<PeriodTracker
  fontFamily="mono"
  startMonth={3}
  monthLabels={['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']}
  coin="$"
  formatCount={(n) => \`#\${n}\`}
  negativeCaption="skipped"
  periods={periods}
  showTally={false}
/>`}
          >
            <Frame>
              <PeriodTracker
                animated={false}
                fontFamily="mono"
                startMonth={3}
                monthLabels={['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']}
                coin="$"
                formatCount={(n) => `#${n}`}
                negativeCaption="skipped"
                periods={YEAR.slice(0, 8)}
                showTally={false}
              />
            </Frame>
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
          <Text fontFamily="PT Serif Bold" fontSize={30} lineHeight="34px" color="#0164FD">
            when you earn
          </Text>
        </Text>
        <Text fontSize={15} lineHeight="21px" color="color10" ta="center">
          your membership counts only the months you make a profit. in a loss month, you pay
          no platform fee.
        </Text>
      </YStack>
      <PeriodTracker
        ref={ref}
        periods={SIXTEEN}
        unitLabel="months"
        negativeCaption="Free"
        legend={{ positive: 'Profitable · counts', negative: 'Loss · no platform fee' }}
        positiveLabel={plural('profitable')}
        negativeLabel={plural('loss')}
        positiveNote="Done in 16 months"
        negativeNote="On us · free"
        positiveColor="#0164FD"
        positiveTint="#E6F0FF"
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
        negativeCaption="Free"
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
        interval={120}
        positiveColor="green10"
        positiveTint="green3"
        negativeCaption="red"
        emptyCaption="no data"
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
