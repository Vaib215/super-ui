import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { ScenarioChart } from '@/components/v2/scenario-chart';

/** ₹1,00,000 → ₹1L, ₹90,000 → ₹90K. */
const inr = (v: number) => {
  const trim = (n: number) => String(Math.round(n * 100) / 100);
  if (Math.abs(v) >= 1e5) return `₹${trim(v / 1e5)}L`;
  if (Math.abs(v) >= 1e3) return `₹${trim(v / 1e3)}K`;
  return `₹${Math.round(v)}`;
};

const usd = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;

export default function ScenarioChartShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Scenario Chart
          </Text>
          <Text fontSize={15} color="color10">
            A small "what if" card: a dashed baseline at the start value, and a line that draws in
            to the end value, coloured by direction.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s scenario-chart`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/scenario-chart.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Split around the start"
            description="colorMode=&quot;split&quot; draws one line in two colors: green while it is above the starting value, red once it falls below, so a path that rises before it drops reads both ways. area adds a gradient fill between the line and the baseline that reveals with the line. endBadge puts a tinted pill left of the end dot, endDotRing rings the dot in the card color, and endAccessory places anything just right of it (here a decorative marker)."
            code={`<ScenarioChart
  from={100000}
  points={[101032, 100431, 99227, 96518, 97422, 93210, 94113]}
  to={90000}
  format={inr}
  caption="Imagine ₹1L invested"
  startLabel="A month ago"
  endLabel="Today"
  colorMode="split"
  area
  endDotRing
  endBadge="−10% · ₹90,000"
  endAccessory={
    <View width={22} height={22} borderRadius={11} backgroundColor="#1F1F1F" ai="center" jc="center">
      <Text fontSize={13} lineHeight="16px" fontWeight="500" color="white">?</Text>
    </View>
  }
  upColor="#12B76A"
  downColor="#F04438"
  endValueColor="#B42318"
  badgeTint="#FEECEB"
  badgeTextColor="#B42318"
  valueColor="#1F1F1F"
  labelColor="#8A8A8A"
  borderColor="#E4E4E4"
/>`}
          >
            <Frame>
              <ScenarioChart
                from={100000}
                points={[101032, 100431, 99227, 96518, 97422, 93210, 94113]}
                to={90000}
                format={inr}
                caption="Imagine ₹1L invested"
                startLabel="A month ago"
                endLabel="Today"
                colorMode="split"
                area
                endDotRing
                endBadge="−10% · ₹90,000"
                endAccessory={
                  <View width={22} height={22} borderRadius={11} backgroundColor="#1F1F1F" ai="center" jc="center">
                    <Text fontSize={13} lineHeight="16px" fontWeight="500" color="white">
                      ?
                    </Text>
                  </View>
                }
                upColor="#12B76A"
                downColor="#F04438"
                endValueColor="#B42318"
                badgeTint="#FEECEB"
                badgeTextColor="#B42318"
                valueColor="#1F1F1F"
                labelColor="#8A8A8A"
                borderColor="#E4E4E4"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Split, ending up"
            description="The same props on a path that dips first and finishes above the start: the badge, dot and end value take the up tone."
            code={`<ScenarioChart
  from={100000}
  points={[98400, 97100, 99300, 102500, 101200, 105800]}
  to={108000}
  format={inr}
  caption="Imagine ₹1L invested"
  startLabel="A month ago"
  endLabel="Today"
  colorMode="split"
  area
  endDotRing
  endBadge="+8% · ₹1,08,000"
/>`}
          >
            <Frame>
              <ScenarioChart
                from={100000}
                points={[98400, 97100, 99300, 102500, 101200, 105800]}
                to={108000}
                format={inr}
                caption="Imagine ₹1L invested"
                startLabel="A month ago"
                endLabel="Today"
                colorMode="split"
                area
                endDotRing
                endBadge="+8% · ₹1,08,000"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Drop"
            description="The end label and line turn red when the value ends below where it started. Screen readers hear one summary: “imagine ₹1L invested. From ₹1L a month ago to ₹90K today, down 10%”. With reduced motion the line is drawn at once."
            code={`<ScenarioChart
  from={100000}
  to={90000}
  format={inr}
  caption="imagine ₹1L invested"
  startLabel="a month ago"
  endLabel="today"
/>`}
          >
            <Frame>
              <Text
                fontFamily="PT Serif Bold"
                fontSize={28}
                lineHeight="34px"
                color="color12"
                ta="center"
                marginBottom={20}
              >
                your money drops 10%{'\n'}in a month. you...
              </Text>
              <ScenarioChart
                from={100000}
                to={90000}
                format={inr}
                caption="imagine ₹1L invested"
                startLabel="a month ago"
                endLabel="today"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Rise"
            description="Green when the value ends above the start."
            code={`<ScenarioChart
  from={100000}
  to={115000}
  format={inr}
  caption="imagine ₹1L invested"
  startLabel="a month ago"
  endLabel="today"
/>`}
          >
            <Frame>
              <ScenarioChart
                from={100000}
                to={115000}
                format={inr}
                caption="imagine ₹1L invested"
                startLabel="a month ago"
                endLabel="today"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Pick a scenario"
            description="Change from, to or points and the line draws in again."
            code={`const [change, setChange] = useState(-0.1);

<ScenarioChart
  from={100000}
  to={100000 * (1 + change)}
  format={inr}
  caption="imagine ₹1L invested"
  startLabel="a month ago"
  endLabel="today"
/>`}
          >
            <InteractiveDemo />
          </ComponentPreview>

          <ComponentPreview
            title="With a path"
            description="points adds values between start and end, spaced evenly. smoothing sets the curve."
            code={`<ScenarioChart
  from={100000}
  points={[97000, 99000, 92000, 94000, 86000, 89000]}
  to={90000}
  format={inr}
  caption="the same drop, week by week"
  startLabel="6 weeks ago"
  endLabel="today"
  height={110}
/>`}
          >
            <Frame>
              <ScenarioChart
                from={100000}
                points={[97000, 99000, 92000, 94000, 86000, 89000]}
                to={90000}
                format={inr}
                caption="the same drop, week by week"
                startLabel="6 weeks ago"
                endLabel="today"
                height={110}
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Custom styling"
            description="Straight segments, your own colors, no end dot and a slower draw."
            code={`<ScenarioChart
  from={1000}
  points={[1040, 1010, 1090]}
  to={1120}
  format={usd}
  caption="if you had put in $1,000"
  startLabel="Jan"
  endLabel="Apr"
  smoothing={0}
  upColor="blue10"
  baselineColor="blue7"
  strokeWidth={2}
  showEndDot={false}
  duration={1600}
/>`}
          >
            <Frame>
              <ScenarioChart
                from={1000}
                points={[1040, 1010, 1090]}
                to={1120}
                format={usd}
                caption="if you had put in $1,000"
                startLabel="Jan"
                endLabel="Apr"
                smoothing={0}
                upColor="blue10"
                baselineColor="blue7"
                strokeWidth={2}
                showEndDot={false}
                duration={1600}
              />
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

const CHANGES = [-0.2, -0.1, 0, 0.1, 0.25];

function InteractiveDemo() {
  const [change, setChange] = useState(-0.1);
  const [replay, setReplay] = useState(0);
  return (
    <Frame>
      <ScenarioChart
        key={replay}
        from={100000}
        to={100000 * (1 + change)}
        format={inr}
        caption="imagine ₹1L invested"
        startLabel="a month ago"
        endLabel="today"
      />
      <XStack gap="2" jc="center" flexWrap="wrap" marginTop="3">
        {CHANGES.map((c) => (
          <Button
            key={c}
            size="small"
            variant={c === change ? undefined : 'secondary'}
            onPress={() => setChange(c)}
          >
            {`${c > 0 ? '+' : ''}${Math.round(c * 100)}%`}
          </Button>
        ))}
        <Button size="small" variant="link" onPress={() => setReplay((r) => r + 1)}>
          Replay
        </Button>
      </XStack>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={345} alignSelf="center">
      {children}
    </View>
  );
}
