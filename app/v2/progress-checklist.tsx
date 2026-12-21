import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { ProgressChecklist } from '@/components/v2/progress-checklist';

const ANALYZING = ["when you'll need the money", 'how you handle dips', 'how well you know markets'];

const HOW_IT_WORKS = [
  { title: 'Share your invite', description: 'Send your link or code to a friend who invests.' },
  {
    title: 'They take the 12-month plan',
    description: 'Your friend signs up and starts 12 profitable months.',
  },
  { title: 'You both get rewarded', description: 'A bonus lands in both accounts once they do.' },
];

const BUILDING = [
  'reading your answers',
  'matching options to your style',
  'setting limits that fit you',
  'checking 3 years of history',
  'blending it all into one plan',
];

export default function ProgressChecklistShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Progress Checklist
          </Text>
          <Text fontSize={15} color="color10">
            A vertical list of steps that tick off one by one: done steps pop a check, the active
            step spins, pending steps wait in grey. Drive it with an index, per-step status, or
            let it advance on a timer. The stepper variant shows numbered markers joined by a line,
            with a title and description per step. Screen readers hear each row with its state, and
            step changes are announced politely.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s progress-checklist`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/progress-checklist.tsx</Text> into your
            project. Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Auto-advance"
            description="interval ticks a step off every N ms. onComplete fires once the last one is done."
            code={`<ProgressChecklist interval={1200} onComplete={() => setDone(true)}>
  <ProgressChecklist.Item>when you'll need the money</ProgressChecklist.Item>
  <ProgressChecklist.Item>how you handle dips</ProgressChecklist.Item>
  <ProgressChecklist.Item>how well you know markets</ProgressChecklist.Item>
</ProgressChecklist>`}
          >
            <AutoDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Compact"
            description="density='compact' tightens the rows for longer lists. Step through it with current."
            code={`const [current, setCurrent] = useState(1);

<ProgressChecklist density="compact" current={current}>
  {steps.map((s) => (
    <ProgressChecklist.Item key={s}>{s}</ProgressChecklist.Item>
  ))}
</ProgressChecklist>`}
          >
            <CompactDemo />
          </ComponentPreview>

          <ComponentPreview
            title="States"
            description="Steps before current are done, current is active, the rest are pending."
            code={`<ProgressChecklist current={1}>
  <ProgressChecklist.Item>done</ProgressChecklist.Item>
  <ProgressChecklist.Item>active</ProgressChecklist.Item>
  <ProgressChecklist.Item>pending</ProgressChecklist.Item>
</ProgressChecklist>`}
          >
            <Frame>
              <ProgressChecklist current={1}>
                <ProgressChecklist.Item>done</ProgressChecklist.Item>
                <ProgressChecklist.Item>active</ProgressChecklist.Item>
                <ProgressChecklist.Item>pending</ProgressChecklist.Item>
              </ProgressChecklist>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Per-step status"
            description="status on an item overrides the index, for steps that finish out of order."
            code={`<ProgressChecklist density="compact">
  <ProgressChecklist.Item status="done">uploading photos</ProgressChecklist.Item>
  <ProgressChecklist.Item status="active">scanning documents</ProgressChecklist.Item>
  <ProgressChecklist.Item status="done">checking address</ProgressChecklist.Item>
  <ProgressChecklist.Item status="pending">final review</ProgressChecklist.Item>
</ProgressChecklist>`}
          >
            <Frame>
              <ProgressChecklist density="compact">
                <ProgressChecklist.Item status="done">uploading photos</ProgressChecklist.Item>
                <ProgressChecklist.Item status="active">scanning documents</ProgressChecklist.Item>
                <ProgressChecklist.Item status="done">checking address</ProgressChecklist.Item>
                <ProgressChecklist.Item status="pending">final review</ProgressChecklist.Item>
              </ProgressChecklist>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Stepper"
            description="variant='stepper' is a static numbered stepper: done steps are filled circles with a check, other steps are white circles with a grey ring and their number, and a vertical line joins the markers (accent below done steps, grey otherwise). Each item takes a semibold title as children and a muted description. Screen readers hear 'Step 1, Share your invite, done' followed by the description."
            code={`<ProgressChecklist variant="stepper" current={1}>
  <ProgressChecklist.Item description="Send your link or code to a friend who invests.">
    Share your invite
  </ProgressChecklist.Item>
  <ProgressChecklist.Item description="Your friend signs up and starts 12 profitable months.">
    They take the 12-month plan
  </ProgressChecklist.Item>
  <ProgressChecklist.Item description="A bonus lands in both accounts once they do.">
    You both get rewarded
  </ProgressChecklist.Item>
</ProgressChecklist>`}
          >
            <StepperDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Colors"
            description="accentColor and trackColor take theme tokens or raw colors."
            code={`<ProgressChecklist current={2} accentColor="green10" trackColor="green6">
  ...
</ProgressChecklist>`}
          >
            <Frame>
              <ProgressChecklist current={2} accentColor="green10" trackColor="green6">
                <ProgressChecklist.Item>account created</ProgressChecklist.Item>
                <ProgressChecklist.Item>email verified</ProgressChecklist.Item>
                <ProgressChecklist.Item>adding a payment method</ProgressChecklist.Item>
                <ProgressChecklist.Item>first deposit</ProgressChecklist.Item>
              </ProgressChecklist>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function AutoDemo() {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  return (
    <Frame>
      <ProgressChecklist key={run} interval={1200} onComplete={() => setDone(true)}>
        {ANALYZING.map((s) => (
          <ProgressChecklist.Item key={s}>{s}</ProgressChecklist.Item>
        ))}
      </ProgressChecklist>
      <XStack ai="center" jc="space-between" marginTop="5">
        <Text fontSize={13} color="color10" marginRight="4">
          {done ? 'complete' : 'working…'}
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
      </XStack>
    </Frame>
  );
}

function StepperDemo() {
  const [current, setCurrent] = useState(1);
  return (
    <View width="100%" maxWidth={361} alignSelf="center">
      <ProgressChecklist variant="stepper" current={current}>
        {HOW_IT_WORKS.map((s) => (
          <ProgressChecklist.Item key={s.title} description={s.description}>
            {s.title}
          </ProgressChecklist.Item>
        ))}
      </ProgressChecklist>
      <XStack ai="center" jc="space-between" marginTop="5">
        <Text fontSize={13} color="color10" marginRight="4">
          {current} / {HOW_IT_WORKS.length} done
        </Text>
        <Button
          size="small"
          variant="secondary"
          onPress={() => setCurrent((c) => (c >= HOW_IT_WORKS.length ? 0 : c + 1))}
        >
          {current >= HOW_IT_WORKS.length ? 'Reset' : 'Next'}
        </Button>
      </XStack>
    </View>
  );
}

function CompactDemo() {
  const [current, setCurrent] = useState(1);
  return (
    <Frame>
      <ProgressChecklist density="compact" current={current}>
        {BUILDING.map((s) => (
          <ProgressChecklist.Item key={s}>{s}</ProgressChecklist.Item>
        ))}
      </ProgressChecklist>
      <XStack ai="center" jc="space-between" marginTop="5">
        <Button
          size="small"
          variant="secondary"
          disabled={current === 0}
          onPress={() => setCurrent((c) => Math.max(c - 1, 0))}
        >
          Back
        </Button>
        <Text fontSize={13} color="color10" marginHorizontal="4">
          {current} / {BUILDING.length} done
        </Text>
        <Button
          size="small"
          onPress={() => setCurrent((c) => (c >= BUILDING.length ? 0 : c + 1))}
        >
          {current >= BUILDING.length ? 'Reset' : 'Next'}
        </Button>
      </XStack>
    </Frame>
  );
}

/** Centres a demo and sizes it to its content (up to the preview width), so labels don't wrap early. */
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View alignSelf="center" maxWidth="100%">
      {children}
    </View>
  );
}
